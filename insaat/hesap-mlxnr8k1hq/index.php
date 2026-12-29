<?php
/* ==========================================================================
   İnka İnşaat — Gizli Hesaplama Paneli (giriş kapısı)
   - Bu klasörün adresi sitede hiçbir yerden link verilmez.
   - İlk açılışta şifre belirleme ekranı gelir; şifre hash'lenerek data/ içine yazılır.
   - Başarılı girişten sonra _app.html (hesaplama aracı) gösterilir.
   ========================================================================== */
declare(strict_types=1);

const DATA_DIR      = __DIR__ . '/data';
const AUTH_FILE     = DATA_DIR . '/auth.php';
const ATTEMPTS_FILE = DATA_DIR . '/attempts.php';
const MAX_ATTEMPTS  = 5;          // bu kadar hatalı denemeden sonra
const LOCK_SECONDS  = 900;        // 15 dakika kilit
const SESSION_TTL   = 8 * 3600;   // oturum süresi: 8 saat
const MIN_PASSWORD  = 10;

$secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
$basePath = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/') . '/';

session_name('inka_panel');
session_set_cookie_params([
    'lifetime' => 0,
    'path'     => $basePath,
    'secure'   => $secure,
    'httponly' => true,
    'samesite' => 'Strict',
]);
session_start();

header('X-Robots-Tag: noindex, nofollow, noarchive');
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Cache-Control: no-store, no-cache, must-revalidate');

/* ---------- yardımcılar ---------- */
function ensure_data_dir(): void
{
    if (!is_dir(DATA_DIR)) {
        mkdir(DATA_DIR, 0750, true);
    }
    $ht = DATA_DIR . '/.htaccess';
    if (!file_exists($ht)) {
        file_put_contents($ht, "<IfModule mod_authz_core.c>\n    Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n    Deny from all\n</IfModule>\n");
    }
    if (!file_exists(DATA_DIR . '/index.html')) {
        file_put_contents(DATA_DIR . '/index.html', '');
    }
}

/** Veriyi PHP dosyası olarak saklar: doğrudan açılsa bile içerik görünmez. */
function save_php_array(string $file, array $data): void
{
    ensure_data_dir();
    $tmp = $file . '.tmp';
    file_put_contents($tmp, "<?php\nreturn " . var_export($data, true) . ";\n", LOCK_EX);
    rename($tmp, $file);
    if (function_exists('opcache_invalidate')) {
        opcache_invalidate($file, true);
    }
}

function load_php_array(string $file): array
{
    if (!is_file($file)) {
        return [];
    }
    $data = include $file;
    return is_array($data) ? $data : [];
}

function client_ip(): string
{
    return $_SERVER['REMOTE_ADDR'] ?? 'unknown';
}

function is_locked(): int
{
    $all = load_php_array(ATTEMPTS_FILE);
    $rec = $all[client_ip()] ?? null;
    if (!$rec) {
        return 0;
    }
    if ($rec['count'] >= MAX_ATTEMPTS && (time() - $rec['last']) < LOCK_SECONDS) {
        return LOCK_SECONDS - (time() - $rec['last']);
    }
    return 0;
}

function register_attempt(bool $success): void
{
    $all = load_php_array(ATTEMPTS_FILE);
    $ip = client_ip();
    // eski kayıtları temizle
    foreach ($all as $k => $rec) {
        if (time() - $rec['last'] > LOCK_SECONDS) {
            unset($all[$k]);
        }
    }
    if ($success) {
        unset($all[$ip]);
    } else {
        $count = ($all[$ip]['count'] ?? 0) + 1;
        $all[$ip] = ['count' => $count, 'last' => time()];
    }
    save_php_array(ATTEMPTS_FILE, $all);
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function check_csrf(): bool
{
    return isset($_POST['csrf'], $_SESSION['csrf']) && hash_equals($_SESSION['csrf'], (string) $_POST['csrf']);
}

function e(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
}

function is_logged_in(): bool
{
    if (empty($_SESSION['auth_at'])) {
        return false;
    }
    if (time() - (int) $_SESSION['auth_at'] > SESSION_TTL) {
        $_SESSION = [];
        return false;
    }
    return true;
}

function render_page(string $title, string $body): void
{
    $css = 'panel.css?v=1';
    echo '<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8">'
        . '<meta name="viewport" content="width=device-width, initial-scale=1.0">'
        . '<meta name="robots" content="noindex, nofollow, noarchive">'
        . '<title>' . e($title) . '</title>'
        . '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
        . '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@600;700;800&display=swap" rel="stylesheet">'
        . '<link rel="stylesheet" href="' . $css . '"></head><body class="auth-body"><main class="auth-card">'
        . '<img src="../images/inka-logo-navy-sm.webp" alt="İnka İnşaat" class="auth-logo">'
        . $body . '</main></body></html>';
    exit;
}

/* ---------- akış ---------- */
$auth  = load_php_array(AUTH_FILE);
$error = '';
$info  = '';

// Çıkış
if (isset($_GET['cikis'])) {
    $_SESSION = [];
    session_destroy();
    header('Location: ' . $basePath);
    exit;
}

// 1) İlk kurulum: şifre henüz belirlenmemiş
if (empty($auth['hash'])) {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $p1 = (string) ($_POST['password'] ?? '');
        $p2 = (string) ($_POST['password2'] ?? '');
        if (!check_csrf()) {
            $error = 'Oturum süresi doldu, lütfen tekrar deneyin.';
        } elseif (mb_strlen($p1) < MIN_PASSWORD) {
            $error = 'Şifre en az ' . MIN_PASSWORD . ' karakter olmalı.';
        } elseif ($p1 !== $p2) {
            $error = 'Şifreler birbiriyle eşleşmiyor.';
        } else {
            save_php_array(AUTH_FILE, ['hash' => password_hash($p1, PASSWORD_DEFAULT), 'created' => date('c')]);
            session_regenerate_id(true);
            $_SESSION['auth_at'] = time();
            header('Location: ' . $basePath);
            exit;
        }
    }
    render_page('Panel Kurulumu', '
        <h1>Panel şifresini belirleyin</h1>
        <p class="auth-sub">Bu ekran yalnızca bir kez görünür. Belirlediğiniz şifreyle panele giriş yapacaksınız.</p>
        ' . ($error ? '<div class="auth-error">' . e($error) . '</div>' : '') . '
        <form method="post" autocomplete="off">
            <input type="hidden" name="csrf" value="' . e(csrf_token()) . '">
            <label>Yeni şifre<input type="password" name="password" minlength="' . MIN_PASSWORD . '" required autofocus autocomplete="new-password"></label>
            <label>Şifre (tekrar)<input type="password" name="password2" minlength="' . MIN_PASSWORD . '" required autocomplete="new-password"></label>
            <button type="submit" class="btn btn-primary btn-block">Şifreyi Kaydet ve Giriş Yap</button>
        </form>');
}

// 2) Şifre değiştirme (giriş yapılmışken)
if (isset($_GET['sifre']) && is_logged_in()) {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $cur = (string) ($_POST['current'] ?? '');
        $p1  = (string) ($_POST['password'] ?? '');
        $p2  = (string) ($_POST['password2'] ?? '');
        if (!check_csrf()) {
            $error = 'Oturum süresi doldu, lütfen tekrar deneyin.';
        } elseif (!password_verify($cur, $auth['hash'])) {
            $error = 'Mevcut şifre hatalı.';
        } elseif (mb_strlen($p1) < MIN_PASSWORD) {
            $error = 'Yeni şifre en az ' . MIN_PASSWORD . ' karakter olmalı.';
        } elseif ($p1 !== $p2) {
            $error = 'Yeni şifreler birbiriyle eşleşmiyor.';
        } else {
            save_php_array(AUTH_FILE, ['hash' => password_hash($p1, PASSWORD_DEFAULT), 'created' => $auth['created'] ?? date('c'), 'changed' => date('c')]);
            $info = 'Şifreniz güncellendi.';
        }
    }
    render_page('Şifre Değiştir', '
        <h1>Şifre değiştir</h1>
        ' . ($error ? '<div class="auth-error">' . e($error) . '</div>' : '') . '
        ' . ($info ? '<div class="auth-info">' . e($info) . '</div>' : '') . '
        <form method="post" autocomplete="off">
            <input type="hidden" name="csrf" value="' . e(csrf_token()) . '">
            <label>Mevcut şifre<input type="password" name="current" required autocomplete="current-password"></label>
            <label>Yeni şifre<input type="password" name="password" minlength="' . MIN_PASSWORD . '" required autocomplete="new-password"></label>
            <label>Yeni şifre (tekrar)<input type="password" name="password2" minlength="' . MIN_PASSWORD . '" required autocomplete="new-password"></label>
            <button type="submit" class="btn btn-primary btn-block">Şifreyi Güncelle</button>
        </form>
        <p class="auth-foot"><a href="' . e($basePath) . '">&larr; Panele dön</a></p>');
}

// 3) Giriş yapılmışsa uygulamayı göster
if (is_logged_in()) {
    readfile(__DIR__ . '/_app.html');
    exit;
}

// 4) Giriş formu
$wait = is_locked();
if ($_SERVER['REQUEST_METHOD'] === 'POST' && !$wait) {
    $pw = (string) ($_POST['password'] ?? '');
    if (!check_csrf()) {
        $error = 'Oturum süresi doldu, lütfen tekrar deneyin.';
    } elseif (password_verify($pw, $auth['hash'])) {
        register_attempt(true);
        if (password_needs_rehash($auth['hash'], PASSWORD_DEFAULT)) {
            $auth['hash'] = password_hash($pw, PASSWORD_DEFAULT);
            save_php_array(AUTH_FILE, $auth);
        }
        session_regenerate_id(true);
        $_SESSION['auth_at'] = time();
        header('Location: ' . $basePath);
        exit;
    } else {
        register_attempt(false);
        usleep(600000); // kaba kuvvet denemelerini yavaşlat
        $wait = is_locked();
        $error = $wait ? '' : 'Şifre hatalı.';
    }
}
if ($wait) {
    $error = 'Çok fazla hatalı deneme. Lütfen ' . ceil($wait / 60) . ' dakika sonra tekrar deneyin.';
}

render_page('Panel Girişi', '
    <h1>Hesaplama Paneli</h1>
    <p class="auth-sub">Devam etmek için panel şifresini girin.</p>
    ' . ($error ? '<div class="auth-error">' . e($error) . '</div>' : '') . '
    <form method="post">
        <input type="hidden" name="csrf" value="' . e(csrf_token()) . '">
        <label>Şifre<input type="password" name="password" required autofocus autocomplete="current-password"' . ($wait ? ' disabled' : '') . '></label>
        <button type="submit" class="btn btn-primary btn-block"' . ($wait ? ' disabled' : '') . '>Giriş Yap</button>
    </form>');
