/* ==========================================================================
   İNKA Danışmanlık & Medya — WebMCP Tool Registration
   Exposes structured read/action tools to in-browser AI agents via
   navigator.modelContext.registerTool()
   ========================================================================== */
(function () {
    'use strict';

    const INKA_SITE_URL = 'https://xn--inkadanmanlk-74be99d.com';
    const INKA_MAPS_URL = 'https://www.google.com/maps/place/%C4%B0NKA+DANI%C5%9EMANLIK+%26+MEDYA+%26+%C4%B0N%C5%9EAAT/@39.0941736,31.2546923,7z/data=!4m10!1m2!2m1!1zacyHbmthIGRhbsSxxZ9tYW5sxLFr!3m6!1s0x15347143289e14b1:0xde77b9532eaead68!8m2!3d37.1776581!4d38.7992231!15sChVpzIdua2EgZGFuxLHFn21hbmzEsWuSARBjb3Jwb3JhdGVfb2ZmaWNl4AEA!16s%2Fg%2F11p1xlv977?hl=tr';

    const INKA_SERVICES = [
        {
            id: 'yazilim',
            name: 'Yazılım & Yapay Zekâ',
            summary: 'Web portalları, kurumsal web yazılım, mobil uygulamalar, e-ticaret ve yapay zekâ otomasyonları.',
            url: `${INKA_SITE_URL}/yazilim/`
        },
        {
            id: 'medya',
            name: 'Medya & Video Prodüksiyon',
            summary: 'Tanıtım filmleri, reklam çekimleri, 4K drone çekimi, fotoğraf ve sosyal medya yönetimi.',
            url: `${INKA_SITE_URL}/medya/`
        },
        {
            id: 'danismanlik',
            name: 'Kurumsal Danışmanlık',
            summary: 'Stratejik yönetim, organizasyonel mimari, İK sistemleri ve fizibilite raporları.',
            url: `${INKA_SITE_URL}/pages/danismanlik.html`
        },
        {
            id: 'insaat',
            name: 'İnka İnşaat',
            summary: 'Konut ve villa inşaatı, ticari ve endüstriyel yapılar, iç mimari, restorasyon ve yalıtım.',
            url: 'https://insaat.xn--inkadanmanlk-74be99d.com/'
        }
    ];

    function registerInkaWebMCPTools() {
        const ctx = navigator.modelContext;
        if (!ctx || typeof ctx.registerTool !== 'function') {
            return;
        }

        const tools = [
            {
                name: 'get_inka_services',
                description: 'İNKA Danışmanlık, Yazılım, Medya ve İnşaat hizmet alanlarını ve ilgili sayfa bağlantılarını döndürür.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        category: {
                            type: 'string',
                            enum: ['all', 'yazilim', 'medya', 'danismanlik', 'insaat'],
                            description: 'Filtrelenecek hizmet kategorisi (varsayılan: all).'
                        }
                    },
                    additionalProperties: false
                },
                execute: async (input = {}) => {
                    const cat = input.category && input.category !== 'all' ? input.category : null;
                    const items = cat ? INKA_SERVICES.filter((s) => s.id === cat) : INKA_SERVICES;
                    return {
                        content: [
                            {
                                type: 'text',
                                text: JSON.stringify({ organization: 'İNKA Danışmanlık & Medya', services: items }, null, 2)
                            }
                        ]
                    };
                }
            },
            {
                name: 'get_inka_contact',
                description: 'İNKA ofis adresi, Google Maps konumu, koordinatları, telefon numaraları, e-posta ve çalışma saatlerini döndürür.',
                inputSchema: {
                    type: 'object',
                    properties: {},
                    additionalProperties: false
                },
                execute: async () => {
                    const info = {
                        name: 'İNKA Danışmanlık & Medya',
                        address: 'Refahiye, Necmettin Cevheri Bulvarı 26, Haliliye / Şanlıurfa, 63300, Türkiye',
                        geo: { latitude: 37.1776581, longitude: 38.7992231 },
                        googleMapsUrl: INKA_MAPS_URL,
                        email: 'servan.benek123@gmail.com',
                        phones: {
                            consulting: { name: 'Sidar Benek', number: '+90 551 242 21 48' },
                            software: { name: 'Muhammet Servan Benek', number: '+90 546 782 92 55' },
                            construction: { name: 'Serhat Benek', number: '+90 553 617 25 73' }
                        },
                        openingHours: 'Pazartesi - Cumartesi, 09:00 - 18:00 (Europe/Istanbul)'
                    };
                    return {
                        content: [{ type: 'text', text: JSON.stringify(info, null, 2) }]
                    };
                }
            },
            {
                name: 'request_inka_quote',
                description: 'İNKA ana sayfasındaki teklif/iletişim formunu doldurur ve WhatsApp iletişim bağlantısı hazırlar.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        name: { type: 'string', description: 'Ad Soyad' },
                        email: { type: 'string', description: 'E-posta adresi' },
                        phone: { type: 'string', description: 'Telefon numarası (opsiyonel)' },
                        interest: {
                            type: 'string',
                            enum: ['Yazılım ve Yapay Zekâ', 'Medya', 'Danışmanlık', 'Ortak Proje'],
                            description: 'İlgilenilen hizmet alanı'
                        },
                        message: { type: 'string', description: 'Proje özeti ve talep detayları' }
                    },
                    required: ['name', 'email', 'interest', 'message'],
                    additionalProperties: false
                },
                execute: async (input) => {
                    const nameEl = document.getElementById('name');
                    const emailEl = document.getElementById('email');
                    const phoneEl = document.getElementById('phone');
                    const interestEl = document.getElementById('interest');
                    const messageEl = document.getElementById('message');

                    if (nameEl) nameEl.value = input.name || '';
                    if (emailEl) emailEl.value = input.email || '';
                    if (phoneEl && input.phone) phoneEl.value = input.phone;
                    if (interestEl && input.interest) interestEl.value = input.interest;
                    if (messageEl) messageEl.value = input.message || '';

                    const form = document.getElementById('contactForm');
                    if (form && typeof form.scrollIntoView === 'function') {
                        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }

                    const waText = encodeURIComponent(
                        `Merhaba İNKA, ${input.interest} hakkında teklif almak istiyorum. Ad: ${input.name}, E-posta: ${input.email}, Detay: ${input.message}`
                    );
                    return {
                        content: [
                            {
                                type: 'text',
                                text: JSON.stringify({
                                    status: form ? 'form_prefilled' : 'prepared',
                                    note: 'Form dolduruldu. Göndermeden önce kullanıcının onaylaması önerilir.',
                                    whatsappUrl: `https://wa.me/905512422148?text=${waText}`
                                }, null, 2)
                            }
                        ]
                    };
                }
            }
        ];

        for (const tool of tools) {
            try {
                ctx.registerTool(tool);
            } catch (err) {
                console.warn('WebMCP tool registration skipped:', tool.name, err);
            }
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', registerInkaWebMCPTools);
    } else {
        registerInkaWebMCPTools();
    }
})();
