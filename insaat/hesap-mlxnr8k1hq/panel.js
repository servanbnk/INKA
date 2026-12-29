/* ==========================================================================
   İnka İnşaat — Hesaplama Paneli
   Tüm hesaplar tarayıcıda yapılır; projeler bu tarayıcının yerel deposunda saklanır.
   ========================================================================== */
(function () {
    'use strict';

    const STORE_DRAFT = 'inka_panel_draft_v1';
    const STORE_PROJECTS = 'inka_panel_projects_v1';
    const STORE_INPUTS = 'inka_panel_inputs_v1';

    /* ---------- biçimlendirme ---------- */
    const nf = (d = 2) => new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: d });
    const fmt = (n, d = 2) => (isFinite(n) ? nf(d).format(n) : '—');
    const money = (n) => (isFinite(n) ? new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 2 }).format(n) : '—');
    const num = (v) => {
        if (typeof v === 'number') return v;
        const n = parseFloat(String(v).replace(/\s/g, '').replace(',', '.'));
        return isFinite(n) ? n : 0;
    };
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const todayISO = () => new Date().toISOString().slice(0, 10);

    /* ---------- hesaplayıcı tanımları ---------- */
    const REBAR = [8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32];
    const BLOCKS = {
        tugla: { label: 'Yatay delikli tuğla 19×19 cm', w: 19, h: 19 },
        tugla_b: { label: 'Yatay delikli tuğla 29×19 cm', w: 29, h: 19 },
        gazbeton: { label: 'Gazbeton 60×25 cm', w: 60, h: 25 },
        bims: { label: 'Bims blok 39×19 cm', w: 39, h: 19 },
        briket: { label: 'Briket 40×20 cm', w: 40, h: 20 },
        ozel: { label: 'Özel ölçü (aşağıdan girin)', w: 0, h: 0 }
    };

    const CALCS = [
        {
            id: 'beton', title: 'Beton', icon: 'fa-cubes',
            desc: 'Döşeme, temel, kiriş, kolon veya perde için hazır beton miktarı.',
            fields: [
                { id: 'tip', label: 'Eleman tipi', type: 'select', options: ['Döşeme', 'Temel', 'Kiriş', 'Kolon', 'Perde', 'Diğer'], def: 'Döşeme' },
                { id: 'sinif', label: 'Beton sınıfı', type: 'select', options: ['C25', 'C30', 'C35', 'C40'], def: 'C30' },
                { id: 'L', label: 'Uzunluk', unit: 'm', def: 10 },
                { id: 'W', label: 'Genişlik', unit: 'm', def: 5 },
                { id: 'H', label: 'Yükseklik / kalınlık', unit: 'm', def: 0.15 },
                { id: 'n', label: 'Adet', unit: 'ad', def: 1 },
                { id: 'fire', label: 'Fire payı', unit: '%', def: 3 },
                { id: 'mikser', label: 'Transmikser kapasitesi', unit: 'm³', def: 9 },
                { id: 'fiyat', label: 'Birim fiyat', unit: '₺/m³', def: 0 }
            ],
            compute(v) {
                const net = v.L * v.W * v.H * v.n;
                const tot = +(net * (1 + v.fire / 100)).toFixed(2);
                return {
                    results: [
                        { label: 'Net hacim', value: fmt(net, 3), unit: 'm³' },
                        { label: 'Fireli hacim', value: fmt(tot, 2), unit: 'm³', strong: true },
                        { label: 'Transmikser', value: fmt(v.mikser > 0 ? Math.ceil(tot / v.mikser) : 0, 0), unit: 'sefer' },
                        { label: 'Tutar', value: money(tot * v.fiyat), strong: true }
                    ],
                    lines: [{ kalem: `Hazır beton ${v.sinif} (${v.tip})`, birim: 'm³', miktar: tot, fiyat: v.fiyat }]
                };
            }
        },
        {
            id: 'demir', title: 'Demir (Donatı)', icon: 'fa-grip-lines',
            desc: 'Çap ve boya göre inşaat demiri ağırlığı. Birim ağırlık = Ø² / 162 kg/m.',
            fields: [
                { id: 'cap', label: 'Çap (Ø)', type: 'select', options: REBAR.map(String), def: '12', unit: 'mm' },
                { id: 'boy', label: 'Çubuk boyu', unit: 'm', def: 12 },
                { id: 'adet', label: 'Çubuk adedi', unit: 'ad', def: 100 },
                { id: 'fire', label: 'Fire / bindirme payı', unit: '%', def: 5 },
                { id: 'fiyat', label: 'Birim fiyat', unit: '₺/ton', def: 0 }
            ],
            compute(v) {
                const d = num(v.cap);
                const kgm = (d * d) / 162;
                const len = v.boy * v.adet * (1 + v.fire / 100);
                const kg = kgm * len;
                const ton = +(kg / 1000).toFixed(3);
                return {
                    results: [
                        { label: 'Birim ağırlık', value: fmt(kgm, 3), unit: 'kg/m' },
                        { label: 'Toplam uzunluk', value: fmt(len, 1), unit: 'm' },
                        { label: 'Toplam ağırlık', value: fmt(kg, 1), unit: 'kg' },
                        { label: 'Ton', value: fmt(kg / 1000, 3), unit: 'ton', strong: true },
                        { label: '12 m çubuk eşdeğeri', value: fmt(Math.ceil(len / 12), 0), unit: 'ad' },
                        { label: 'Tutar', value: money(ton * v.fiyat), strong: true }
                    ],
                    lines: [{ kalem: `İnşaat demiri Ø${d}`, birim: 'ton', miktar: ton, fiyat: v.fiyat }]
                };
            }
        },
        {
            id: 'duvar', title: 'Duvar', icon: 'fa-border-all',
            desc: 'Duvar alanına göre tuğla / gazbeton / bims blok adedi.',
            fields: [
                { id: 'L', label: 'Duvar uzunluğu', unit: 'm', def: 10 },
                { id: 'H', label: 'Duvar yüksekliği', unit: 'm', def: 2.8 },
                { id: 'bosluk', label: 'Kapı / pencere boşlukları', unit: 'm²', def: 3 },
                { id: 'blok', label: 'Blok tipi', type: 'select', options: Object.keys(BLOCKS).map((k) => ({ value: k, label: BLOCKS[k].label })), def: 'tugla' },
                { id: 'ozelW', label: 'Özel blok eni', unit: 'cm', def: 50 },
                { id: 'ozelH', label: 'Özel blok yüksekliği', unit: 'cm', def: 20 },
                { id: 'derz', label: 'Derz kalınlığı', unit: 'cm', def: 1 },
                { id: 'fire', label: 'Fire payı', unit: '%', def: 5 },
                { id: 'fiyat', label: 'Birim fiyat', unit: '₺/adet', def: 0 }
            ],
            compute(v) {
                const b = BLOCKS[v.blok] || BLOCKS.tugla;
                const w = v.blok === 'ozel' ? v.ozelW : b.w;
                const h = v.blok === 'ozel' ? v.ozelH : b.h;
                const area = Math.max(0, v.L * v.H - v.bosluk);
                const perM2 = w > 0 && h > 0 ? 10000 / ((w + v.derz) * (h + v.derz)) : 0;
                const adet = Math.ceil(area * perM2 * (1 + v.fire / 100));
                const label = v.blok === 'ozel' ? `Özel blok ${fmt(w)}×${fmt(h)} cm` : b.label;
                return {
                    results: [
                        { label: 'Net duvar alanı', value: fmt(area, 2), unit: 'm²' },
                        { label: 'm² başına blok', value: fmt(perM2, 2), unit: 'ad/m²' },
                        { label: 'Toplam blok', value: fmt(adet, 0), unit: 'ad', strong: true },
                        { label: 'Tutar', value: money(adet * v.fiyat), strong: true }
                    ],
                    lines: [{ kalem: `Duvar bloğu — ${label}`, birim: 'adet', miktar: adet, fiyat: v.fiyat }]
                };
            }
        },
        {
            id: 'siva', title: 'Sıva', icon: 'fa-trowel',
            desc: 'Hazır sıva torba ihtiyacı. Sarfiyatı kullandığınız ürünün teknik föyünden girin.',
            fields: [
                { id: 'alan', label: 'Sıvanacak alan', unit: 'm²', def: 100 },
                { id: 'kalinlik', label: 'Sıva kalınlığı', unit: 'cm', def: 2 },
                { id: 'sarfiyat', label: 'Sarfiyat (1 cm için)', unit: 'kg/m²', def: 13 },
                { id: 'torba', label: 'Torba ağırlığı', unit: 'kg', def: 25 },
                { id: 'fire', label: 'Fire payı', unit: '%', def: 5 },
                { id: 'fiyat', label: 'Birim fiyat', unit: '₺/torba', def: 0 }
            ],
            compute(v) {
                const kg = v.alan * v.kalinlik * v.sarfiyat * (1 + v.fire / 100);
                const torba = v.torba > 0 ? Math.ceil(kg / v.torba) : 0;
                return {
                    results: [
                        { label: 'Toplam malzeme', value: fmt(kg, 0), unit: 'kg' },
                        { label: 'Torba', value: fmt(torba, 0), unit: 'ad', strong: true },
                        { label: 'Tutar', value: money(torba * v.fiyat), strong: true }
                    ],
                    lines: [{ kalem: `Hazır sıva (${fmt(v.kalinlik)} cm)`, birim: 'torba', miktar: torba, fiyat: v.fiyat }]
                };
            }
        },
        {
            id: 'boya', title: 'Boya', icon: 'fa-paint-roller',
            desc: 'Kat sayısı ve ürün sarfiyatına göre boya miktarı.',
            fields: [
                { id: 'alan', label: 'Boyanacak alan', unit: 'm²', def: 150 },
                { id: 'kat', label: 'Kat sayısı', unit: 'kat', def: 2 },
                { id: 'sarfiyat', label: 'Tek kat verim', unit: 'm²/L', def: 10 },
                { id: 'kova', label: 'Ambalaj', unit: 'L', def: 15 },
                { id: 'fire', label: 'Fire payı', unit: '%', def: 5 },
                { id: 'fiyat', label: 'Birim fiyat', unit: '₺/ambalaj', def: 0 }
            ],
            compute(v) {
                const litre = v.sarfiyat > 0 ? (v.alan * v.kat / v.sarfiyat) * (1 + v.fire / 100) : 0;
                const kova = v.kova > 0 ? Math.ceil(litre / v.kova) : 0;
                return {
                    results: [
                        { label: 'Gerekli boya', value: fmt(litre, 1), unit: 'L' },
                        { label: `${fmt(v.kova)} L ambalaj`, value: fmt(kova, 0), unit: 'ad', strong: true },
                        { label: 'Tutar', value: money(kova * v.fiyat), strong: true }
                    ],
                    lines: [{ kalem: `İç/dış cephe boyası (${fmt(v.kat, 0)} kat)`, birim: `${fmt(v.kova)} L`, miktar: kova, fiyat: v.fiyat }]
                };
            }
        },
        {
            id: 'seramik', title: 'Seramik / Fayans', icon: 'fa-table-cells',
            desc: 'Kutu adedi ve yapıştırıcı ihtiyacı.',
            fields: [
                { id: 'alan', label: 'Kaplanacak alan', unit: 'm²', def: 40 },
                { id: 'fire', label: 'Fire payı', unit: '%', def: 10 },
                { id: 'kutu', label: 'Kutu içeriği', unit: 'm²', def: 1.44 },
                { id: 'yap', label: 'Yapıştırıcı sarfiyatı', unit: 'kg/m²', def: 5 },
                { id: 'torba', label: 'Yapıştırıcı torbası', unit: 'kg', def: 25 },
                { id: 'fiyat', label: 'Seramik fiyatı', unit: '₺/m²', def: 0 },
                { id: 'yapFiyat', label: 'Yapıştırıcı fiyatı', unit: '₺/torba', def: 0 }
            ],
            compute(v) {
                const ihtiyac = v.alan * (1 + v.fire / 100);
                const kutu = v.kutu > 0 ? Math.ceil(ihtiyac / v.kutu) : 0;
                const alinan = +(kutu * v.kutu).toFixed(2);
                const torba = v.torba > 0 ? Math.ceil((v.alan * v.yap) / v.torba) : 0;
                return {
                    results: [
                        { label: 'Fireli ihtiyaç', value: fmt(ihtiyac, 2), unit: 'm²' },
                        { label: 'Kutu adedi', value: fmt(kutu, 0), unit: 'kutu', strong: true },
                        { label: 'Satın alınacak', value: fmt(alinan, 2), unit: 'm²' },
                        { label: 'Yapıştırıcı', value: fmt(torba, 0), unit: 'torba' },
                        { label: 'Tutar', value: money(alinan * v.fiyat + torba * v.yapFiyat), strong: true }
                    ],
                    lines: [
                        { kalem: 'Seramik / fayans', birim: 'm²', miktar: alinan, fiyat: v.fiyat },
                        { kalem: 'Seramik yapıştırıcısı', birim: 'torba', miktar: torba, fiyat: v.yapFiyat }
                    ]
                };
            }
        },
        {
            id: 'mantolama', title: 'Mantolama', icon: 'fa-layer-group',
            desc: 'Dış cephe ısı yalıtımı malzeme listesi.',
            fields: [
                { id: 'alan', label: 'Cephe alanı', unit: 'm²', def: 300 },
                { id: 'bosluk', label: 'Pencere / kapı boşlukları', unit: 'm²', def: 40 },
                { id: 'kalinlik', label: 'Levha kalınlığı', type: 'select', options: ['3', '4', '5', '6', '8', '10'], def: '5', unit: 'cm' },
                { id: 'levha', label: 'Levha ölçüsü', unit: 'm²', def: 0.5 },
                { id: 'yap', label: 'Yapıştırıcı sarfiyatı', unit: 'kg/m²', def: 4.5 },
                { id: 'siva', label: 'Sıva sarfiyatı', unit: 'kg/m²', def: 4 },
                { id: 'dubel', label: 'Dübel', unit: 'ad/m²', def: 6 },
                { id: 'fire', label: 'Fire payı', unit: '%', def: 5 },
                { id: 'fiyat', label: 'Sistem fiyatı (malzeme+işçilik)', unit: '₺/m²', def: 0 }
            ],
            compute(v) {
                const net = +Math.max(0, v.alan - v.bosluk).toFixed(2);
                const f = 1 + v.fire / 100;
                const levha = v.levha > 0 ? Math.ceil((net * f) / v.levha) : 0;
                return {
                    results: [
                        { label: 'Net yalıtım alanı', value: fmt(net, 2), unit: 'm²', strong: true },
                        { label: `Yalıtım levhası (${v.kalinlik} cm)`, value: fmt(levha, 0), unit: 'ad' },
                        { label: 'Yapıştırıcı (25 kg)', value: fmt(Math.ceil((net * v.yap * f) / 25), 0), unit: 'torba' },
                        { label: 'Mantolama sıvası (25 kg)', value: fmt(Math.ceil((net * v.siva * f) / 25), 0), unit: 'torba' },
                        { label: 'Dübel', value: fmt(Math.ceil(net * v.dubel * f), 0), unit: 'ad' },
                        { label: 'Sıva filesi', value: fmt(net * 1.1 * f, 1), unit: 'm²' },
                        { label: 'Tutar', value: money(net * v.fiyat), strong: true }
                    ],
                    lines: [{ kalem: `Mantolama sistemi (${v.kalinlik} cm)`, birim: 'm²', miktar: net, fiyat: v.fiyat }]
                };
            }
        },
        {
            id: 'maliyet', title: 'm² Maliyet', icon: 'fa-building',
            desc: 'İnşaat alanı × m² birim maliyet ile hızlı yaklaşık maliyet. Birim maliyeti güncel piyasaya göre girin.',
            fields: [
                { id: 'katAlan', label: 'Normal kat alanı', unit: 'm²', def: 200 },
                { id: 'kat', label: 'Kat sayısı', unit: 'kat', def: 4 },
                { id: 'ek', label: 'Bodrum / çatı / ek alanlar', unit: 'm²', def: 0 },
                { id: 'birim', label: 'Birim maliyet', unit: '₺/m²', def: 0 }
            ],
            compute(v) {
                const alan = +(v.katAlan * v.kat + v.ek).toFixed(2);
                return {
                    results: [
                        { label: 'Toplam inşaat alanı', value: fmt(alan, 2), unit: 'm²', strong: true },
                        { label: 'Tahmini maliyet', value: money(alan * v.birim), strong: true }
                    ],
                    lines: [{ kalem: 'İnşaat yapım işi (m² bazlı)', birim: 'm²', miktar: alan, fiyat: v.birim }]
                };
            }
        }
    ];

    /* ---------- durum ---------- */
    const load = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch (e) { return fb; } };
    const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* depolama dolu */ } };

    const emptyDraft = () => ({
        id: null,
        info: { proje: '', musteri: '', adres: '', tarih: todayISO(), hazirlayan: '' },
        lines: [],
        kar: 0,
        kdv: 20,
        notlar: ''
    });

    let draft = Object.assign(emptyDraft(), load(STORE_DRAFT, {}));
    let inputs = load(STORE_INPUTS, {});
    let active = (location.hash || '').slice(1) || 'beton';

    const persistDraft = () => save(STORE_DRAFT, draft);

    /* ---------- arayüz ---------- */
    const tabsEl = document.getElementById('tabs');
    const mainEl = document.getElementById('main');
    const toastEl = document.getElementById('toast');

    function toast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add('show');
        clearTimeout(toast.t);
        toast.t = setTimeout(() => toastEl.classList.remove('show'), 2400);
    }

    function renderTabs() {
        const items = CALCS.map((c) => ({ id: c.id, title: c.title, icon: c.icon }))
            .concat([{ id: 'teklif', title: 'Teklif / Keşif', icon: 'fa-file-invoice', badge: draft.lines.length }]);
        tabsEl.innerHTML = items.map((t) => `
            <button type="button" class="p-tab${t.id === active ? ' active' : ''}" data-tab="${t.id}">
                <i class="fa-solid ${t.icon}"></i><span>${esc(t.title)}</span>
                ${t.badge ? `<em class="p-badge">${t.badge}</em>` : ''}
            </button>`).join('');
    }

    function fieldValues(calc) {
        const saved = inputs[calc.id] || {};
        const v = {};
        calc.fields.forEach((f) => {
            const raw = saved[f.id] ?? f.def;
            v[f.id] = f.type === 'select' ? String(raw) : num(raw);
        });
        return v;
    }

    function renderCalc(calc) {
        const v = fieldValues(calc);
        const fieldsHtml = calc.fields.map((f) => {
            let control;
            if (f.type === 'select') {
                const opts = f.options.map((o) => (typeof o === 'object' ? o : { value: o, label: o }));
                control = `<select data-f="${f.id}">${opts.map((o) => `<option value="${esc(o.value)}"${String(o.value) === String(v[f.id]) ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
            } else {
                control = `<input type="number" inputmode="decimal" step="any" min="0" data-f="${f.id}" value="${esc(v[f.id])}">`;
            }
            return `<label class="p-field"><span>${esc(f.label)}${f.unit ? ` <small>(${esc(f.unit)})</small>` : ''}</span>${control}</label>`;
        }).join('');

        mainEl.innerHTML = `
            <div class="p-card">
                <div class="p-card-head">
                    <div><h1><i class="fa-solid ${calc.icon}"></i> ${esc(calc.title)}</h1><p>${esc(calc.desc)}</p></div>
                    <button type="button" class="btn btn-ghost" data-action="reset"><i class="fa-solid fa-rotate-left"></i> Varsayılanlar</button>
                </div>
                <div class="p-grid">
                    <form class="p-form" autocomplete="off" onsubmit="return false">${fieldsHtml}</form>
                    <aside class="p-results">
                        <h2>Sonuç</h2>
                        <div id="results"></div>
                        <button type="button" class="btn btn-primary btn-block" data-action="add"><i class="fa-solid fa-plus"></i> Teklife Ekle</button>
                        <p class="p-hint">Sonuçlar yaklaşık değerlerdir; uygulama projesi ve ürün föyleriyle kontrol edin.</p>
                    </aside>
                </div>
            </div>`;
        updateResults(calc);
    }

    function updateResults(calc) {
        const out = calc.compute(fieldValues(calc));
        document.getElementById('results').innerHTML = out.results.map((r) => `
            <div class="p-result${r.strong ? ' strong' : ''}">
                <span>${esc(r.label)}</span>
                <b>${esc(r.value)}${r.unit ? ` <small>${esc(r.unit)}</small>` : ''}</b>
            </div>`).join('');
        return out;
    }

    function totals() {
        const ara = draft.lines.reduce((s, l) => s + num(l.miktar) * num(l.fiyat), 0);
        const kar = ara * num(draft.kar) / 100;
        const haric = ara + kar;
        const kdv = haric * num(draft.kdv) / 100;
        return { ara, kar, haric, kdv, genel: haric + kdv };
    }

    function renderTeklif() {
        const i = draft.info;
        const projects = load(STORE_PROJECTS, []);
        mainEl.innerHTML = `
            <div class="p-card">
                <div class="p-card-head">
                    <div><h1><i class="fa-solid fa-file-invoice"></i> Teklif / Keşif Özeti</h1>
                    <p>Hesaplayıcılardan eklenen kalemler burada toplanır. Satırları düzenleyebilir, elle kalem ekleyebilirsiniz.</p></div>
                    <div class="p-btn-row">
                        <button type="button" class="btn btn-ghost" data-action="new"><i class="fa-solid fa-file"></i> Yeni</button>
                        <button type="button" class="btn btn-ghost" data-action="save"><i class="fa-solid fa-floppy-disk"></i> Kaydet</button>
                        <button type="button" class="btn btn-primary" data-action="print"><i class="fa-solid fa-print"></i> Yazdır / PDF</button>
                    </div>
                </div>

                <div class="p-info">
                    ${[['proje', 'Proje adı'], ['musteri', 'Müşteri'], ['adres', 'Adres / konum'], ['tarih', 'Tarih', 'date'], ['hazirlayan', 'Hazırlayan']]
                        .map(([k, l, t]) => `<label class="p-field"><span>${l}</span><input type="${t || 'text'}" data-info="${k}" value="${esc(i[k])}"></label>`).join('')}
                </div>

                <div class="p-table-wrap">
                    <table class="p-table">
                        <thead><tr><th>#</th><th>Kalem</th><th>Birim</th><th class="r">Miktar</th><th class="r">Birim fiyat (₺)</th><th class="r">Tutar</th><th></th></tr></thead>
                        <tbody id="lineBody"></tbody>
                    </table>
                </div>
                <button type="button" class="btn btn-ghost" data-action="addRow"><i class="fa-solid fa-plus"></i> Boş satır ekle</button>

                <div class="p-sum-grid">
                    <label class="p-field"><span>Notlar / şartlar</span><textarea data-k="notlar" rows="5" placeholder="Örn. Fiyatlar 15 gün geçerlidir. Nakliye dahildir.">${esc(draft.notlar)}</textarea></label>
                    <div class="p-totals">
                        <div class="p-result"><span>Ara toplam</span><b id="tAra"></b></div>
                        <div class="p-result"><span>Kâr / genel gider <input type="number" step="any" min="0" data-k="kar" value="${esc(draft.kar)}" class="p-mini"> %</span><b id="tKar"></b></div>
                        <div class="p-result"><span>KDV hariç toplam</span><b id="tHaric"></b></div>
                        <div class="p-result"><span>KDV <input type="number" step="any" min="0" data-k="kdv" value="${esc(draft.kdv)}" class="p-mini"> %</span><b id="tKdv"></b></div>
                        <div class="p-result strong total"><span>Genel toplam</span><b id="tGenel"></b></div>
                    </div>
                </div>
            </div>

            <div class="p-card">
                <div class="p-card-head">
                    <div><h2>Kayıtlı projeler</h2><p>Bu tarayıcıda saklanır. Başka bilgisayara taşımak için dışa aktarın.</p></div>
                    <div class="p-btn-row">
                        <button type="button" class="btn btn-ghost" data-action="export"><i class="fa-solid fa-download"></i> Dışa aktar</button>
                        <label class="btn btn-ghost"><i class="fa-solid fa-upload"></i> İçe aktar<input type="file" accept="application/json" data-action="import" hidden></label>
                    </div>
                </div>
                ${projects.length ? `<ul class="p-projects">${projects.map((p) => `
                    <li>
                        <div><b>${esc(p.info.proje || 'Adsız proje')}</b><small>${esc(p.info.musteri || '')} · ${esc(p.info.tarih || '')} · ${p.lines.length} kalem</small></div>
                        <div class="p-btn-row">
                            <button type="button" class="btn btn-ghost btn-sm" data-action="open" data-id="${esc(p.id)}">Aç</button>
                            <button type="button" class="btn btn-danger btn-sm" data-action="del" data-id="${esc(p.id)}" aria-label="Sil"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </li>`).join('')}</ul>` : '<p class="p-empty">Henüz kayıtlı proje yok.</p>'}
            </div>`;
        renderLines();
    }

    function renderLines() {
        const body = document.getElementById('lineBody');
        if (!body) return;
        body.innerHTML = draft.lines.length ? draft.lines.map((l, idx) => `
            <tr data-i="${idx}">
                <td class="muted">${idx + 1}</td>
                <td><input type="text" data-l="kalem" value="${esc(l.kalem)}"></td>
                <td><input type="text" data-l="birim" value="${esc(l.birim)}" class="w-sm"></td>
                <td class="r"><input type="number" step="any" min="0" data-l="miktar" value="${esc(l.miktar)}" class="r w-md"></td>
                <td class="r"><input type="number" step="any" min="0" data-l="fiyat" value="${esc(l.fiyat)}" class="r w-md"></td>
                <td class="r nowrap" data-amount>${money(num(l.miktar) * num(l.fiyat))}</td>
                <td><button type="button" class="btn btn-danger btn-sm" data-action="delRow" aria-label="Satırı sil"><i class="fa-solid fa-xmark"></i></button></td>
            </tr>`).join('') : '<tr><td colspan="7" class="p-empty">Henüz kalem yok. Bir hesaplayıcıda “Teklife Ekle”ye basın veya boş satır ekleyin.</td></tr>';
        updateTotals();
    }

    function updateTotals() {
        const t = totals();
        const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = money(v); };
        set('tAra', t.ara); set('tKar', t.kar); set('tHaric', t.haric); set('tKdv', t.kdv); set('tGenel', t.genel);
    }

    function render() {
        renderTabs();
        const calc = CALCS.find((c) => c.id === active);
        if (calc) renderCalc(calc);
        else { active = 'teklif'; renderTeklif(); }
        window.scrollTo({ top: 0 });
    }

    /* ---------- olaylar ---------- */
    tabsEl.addEventListener('click', (e) => {
        const b = e.target.closest('[data-tab]');
        if (!b) return;
        active = b.dataset.tab;
        history.replaceState(null, '', '#' + active);
        render();
    });

    mainEl.addEventListener('input', (e) => {
        const t = e.target;
        const calc = CALCS.find((c) => c.id === active);
        if (calc && t.dataset.f) {
            inputs[calc.id] = inputs[calc.id] || {};
            inputs[calc.id][t.dataset.f] = t.value;
            save(STORE_INPUTS, inputs);
            updateResults(calc);
            return;
        }
        if (t.dataset.info) { draft.info[t.dataset.info] = t.value; persistDraft(); return; }
        if (t.dataset.k) { draft[t.dataset.k] = t.dataset.k === 'notlar' ? t.value : num(t.value); persistDraft(); updateTotals(); return; }
        if (t.dataset.l) {
            const tr = t.closest('tr');
            const line = draft.lines[+tr.dataset.i];
            line[t.dataset.l] = (t.dataset.l === 'miktar' || t.dataset.l === 'fiyat') ? num(t.value) : t.value;
            tr.querySelector('[data-amount]').textContent = money(num(line.miktar) * num(line.fiyat));
            persistDraft(); updateTotals();
        }
    });

    mainEl.addEventListener('change', (e) => {
        if (e.target.dataset.action !== 'import') return;
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const data = JSON.parse(reader.result);
                const list = Array.isArray(data) ? data : [data];
                const valid = list.filter((p) => p && p.info && Array.isArray(p.lines));
                if (!valid.length) throw new Error('empty');
                const projects = load(STORE_PROJECTS, []);
                valid.forEach((p) => {
                    p.id = p.id || 'p' + Date.now() + Math.random().toString(36).slice(2, 6);
                    const at = projects.findIndex((x) => x.id === p.id);
                    if (at >= 0) projects[at] = p; else projects.push(p);
                });
                save(STORE_PROJECTS, projects);
                toast(`${valid.length} proje içe aktarıldı.`);
                renderTeklif();
            } catch (err) {
                toast('Dosya okunamadı. Panelden dışa aktarılmış bir JSON seçin.');
            }
        };
        reader.readAsText(file);
    });

    mainEl.addEventListener('click', (e) => {
        const b = e.target.closest('[data-action]');
        if (!b || b.dataset.action === 'import') return;
        const calc = CALCS.find((c) => c.id === active);
        const projects = () => load(STORE_PROJECTS, []);

        switch (b.dataset.action) {
            case 'reset':
                delete inputs[calc.id]; save(STORE_INPUTS, inputs); renderCalc(calc); break;
            case 'add': {
                const out = updateResults(calc);
                out.lines.forEach((l) => draft.lines.push(Object.assign({}, l)));
                persistDraft(); renderTabs();
                toast(`${out.lines.length} kalem teklife eklendi.`);
                break;
            }
            case 'addRow':
                draft.lines.push({ kalem: '', birim: 'adet', miktar: 1, fiyat: 0 }); persistDraft(); renderLines(); renderTabs(); break;
            case 'delRow':
                draft.lines.splice(+b.closest('tr').dataset.i, 1); persistDraft(); renderLines(); renderTabs(); break;
            case 'new':
                if (draft.lines.length && !confirm('Mevcut teklif temizlensin mi? (Kaydetmediyseniz kaybolur)')) return;
                draft = emptyDraft(); persistDraft(); render(); break;
            case 'save': {
                const list = projects();
                if (!draft.id) draft.id = 'p' + Date.now();
                draft.savedAt = new Date().toISOString();
                const at = list.findIndex((p) => p.id === draft.id);
                const copy = JSON.parse(JSON.stringify(draft));
                if (at >= 0) list[at] = copy; else list.unshift(copy);
                save(STORE_PROJECTS, list); persistDraft();
                toast('Proje kaydedildi.'); renderTeklif();
                break;
            }
            case 'open': {
                const p = projects().find((x) => x.id === b.dataset.id);
                if (p) { draft = Object.assign(emptyDraft(), JSON.parse(JSON.stringify(p))); persistDraft(); render(); toast('Proje açıldı.'); }
                break;
            }
            case 'del':
                if (!confirm('Bu proje silinsin mi? Bu işlem geri alınamaz.')) return;
                save(STORE_PROJECTS, projects().filter((x) => x.id !== b.dataset.id));
                if (draft.id === b.dataset.id) { draft.id = null; persistDraft(); }
                renderTeklif(); break;
            case 'export': {
                const blob = new Blob([JSON.stringify(projects(), null, 2)], { type: 'application/json' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = `inka-insaat-projeler-${todayISO()}.json`;
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1000);
                break;
            }
            case 'print':
                buildPrint(); window.print(); break;
        }
    });

    function buildPrint() {
        const t = totals();
        const i = draft.info;
        document.getElementById('printView').innerHTML = `
            <div class="pr-head">
                <img src="../images/inka-logo-navy-sm.webp" alt="İnka İnşaat">
                <div><h1>Fiyat Teklifi / Keşif Özeti</h1><p>${esc(i.tarih)}</p></div>
            </div>
            <table class="pr-info">
                <tr><th>Proje</th><td>${esc(i.proje)}</td><th>Müşteri</th><td>${esc(i.musteri)}</td></tr>
                <tr><th>Adres</th><td>${esc(i.adres)}</td><th>Hazırlayan</th><td>${esc(i.hazirlayan)}</td></tr>
            </table>
            <table class="pr-lines">
                <thead><tr><th>#</th><th>Kalem</th><th>Birim</th><th class="r">Miktar</th><th class="r">Birim fiyat</th><th class="r">Tutar</th></tr></thead>
                <tbody>${draft.lines.map((l, idx) => `<tr><td>${idx + 1}</td><td>${esc(l.kalem)}</td><td>${esc(l.birim)}</td><td class="r">${fmt(num(l.miktar), 3)}</td><td class="r">${money(num(l.fiyat))}</td><td class="r">${money(num(l.miktar) * num(l.fiyat))}</td></tr>`).join('')}</tbody>
            </table>
            <table class="pr-totals">
                <tr><th>Ara toplam</th><td>${money(t.ara)}</td></tr>
                ${num(draft.kar) ? `<tr><th>Kâr / genel gider (%${fmt(num(draft.kar))})</th><td>${money(t.kar)}</td></tr>` : ''}
                <tr><th>KDV hariç toplam</th><td>${money(t.haric)}</td></tr>
                <tr><th>KDV (%${fmt(num(draft.kdv))})</th><td>${money(t.kdv)}</td></tr>
                <tr class="grand"><th>Genel toplam</th><td>${money(t.genel)}</td></tr>
            </table>
            ${draft.notlar ? `<div class="pr-notes"><h3>Notlar</h3><p>${esc(draft.notlar).replace(/\n/g, '<br>')}</p></div>` : ''}
            <p class="pr-foot">İnka İnşaat · insaat.inkadanışmanlık.com</p>`;
    }

    render();
})();
