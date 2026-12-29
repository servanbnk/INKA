# İNKA Web Projeleri — Klasör Yapısı

Bu proje **iki ayrı web sitesini** tek bir düzenli çatı altında barındırır:

1. **Ana Site (`inkadanışmanlık.com`)** — Kök dizin (`/`)
2. **İnka İnşaat Subdomain (`insaat.inkadanışmanlık.com`)** — `/insaat/`

---

## 📁 Kök Dizin (Ana Site)

| Klasör / Dosya | Açıklama |
|---|---|
| `index.html` | Ana sayfa |
| `404.html` | Hata sayfası |
| `css/styles.css` | Ana sitenin tüm stil ve tema sistemi (`#132847` safir lacivert) |
| `js/app.js`, `js/translations.js` | Ana site etkileşim ve çoklu dil (TR/EN) dosyaları |
| `components/` | Ortak `header.html` ve `footer.html` şablonları |
| `pages/` | Hakkımızda, Danışmanlık, Portföy, İletişim sayfaları |
| `medya/` | Medya & Video Prodüksiyon alt sayfaları |
| `yazilim/` | Yazılım & E-Ticaret / Mobil / Web alt sayfaları |
| `blog/` | Blog ana sayfası ve makaleler |
| `images/` | Yalnızca aktif, optimize edilmiş görseller ve yeni logolar |
| `images/inkalogo/` | **Yeni kurumsal logonun orijinal kaynak dosyaları** |
| `favicon*`, `apple-touch-icon*`, `site.webmanifest` | Ana site favicon ve PWA manifest dosyaları |
| `robots.txt`, `sitemap.xml`, `.htaccess` | SEO ve sunucu ayarları |

---

## 🏗️ `insaat/` (İnka İnşaat Subdomain)

| Klasör / Dosya | Açıklama |
|---|---|
| `insaat/index.html` | İnka İnşaat ana sayfası |
| `insaat/404.html` | İnşaat 404 hata sayfası |
| `insaat/css/insaat.css` | İnşaat sitesi stilleri (beyaz & lacivert tema) |
| `insaat/js/insaat.js` | İnşaat sitesi etkileşim kodları |
| `insaat/images/` | Yalnızca aktif proje görselleri ve yeni logolar |
| `insaat/hesap-mlxnr8k1hq/` | İnşaat hesap / yönetim paneli |
| `insaat/favicon*`, `insaat/site.webmanifest` | İnşaat favicon ve manifest dosyaları |

---

## 📦 `dist/` ve `_arsiv/`

| Klasör | Açıklama |
|---|---|
| `dist/yayin/` | Sunucuya yüklemeye hazır güncel yayın paketi |
| `_arsiv/eski-gorseller/` | Kullanılmayan eski büyük PNG/JPG görseller ve `test_tower.jpg` |
| `_arsiv/yedek-faviconlar/` | `images/` içindeki kopya favicon dosyaları |
| `_arsiv/dokumanlar/` | `inka.docx` proje dokümanı |
| `_arsiv/notlar/` | `a.txt` çalışma notları |
| `_arsiv/eski-yayin/` | Eski `inka-yayin.zip` yayın yedeği |

> Hiçbir dosya kalıcı olarak silinmedi; gereksiz/kopya tüm dosyalar güvenle `_arsiv/` altına taşındı.
