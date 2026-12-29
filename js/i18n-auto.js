/* ==========================================================================
   İNKA Danışmanlık & Medya — Full-Page Automatic EN/TR Phrase Translator
   Translates every remaining visible text node, placeholder, and option
   that does not carry a data-i18n attribute, and restores exact original
   Turkish text when switching back to TR.
   ========================================================================== */
(function () {
    'use strict';

    const PHRASES_EN = {
        // Header & Brand Tagline
        "DANIŞMANLIK & MEDYA": "CONSULTING & MEDIA",

        // Hero Section
        "Yazılım • Yapay Zekâ • Medya • Danışmanlık": "Software • AI • Media • Consulting",
        "İNKA DANIŞMANLIK": "İNKA CONSULTING",
        "Yazılım mühendisliği, yapay zekâ entegrasyonu, sinematik medya prodüksiyonu ve stratejik yönetim danışmanlığında kurumunuzu geleceğe taşıyan entegre çözüm ortağı.":
            "Your integrated solution partner advancing your organization through software engineering, AI integration, cinematic media production, and strategic management consulting.",
        "Hizmet Alanlarımız": "Our Services",
        "Ücretsiz Teklif Alın": "Get a Free Quote",
        "5 TEMEL FAALİYET ALANIMIZ": "OUR 5 CORE DIVISIONS",
        "Entegre Güç": "Integrated Power",
        "Yazılım & Yapay Zekâ": "Software & AI",
        "Web portalları, mobil uygulamalar, e-ticaret ve akıllı yapay zekâ otomasyonları.":
            "Web portals, mobile apps, e-commerce, and intelligent AI automations.",
        "Medya & Video Prodüksiyon": "Media & Video Production",
        "Tanıtım filmleri, reklam, 4K drone çekimi, fotoğraf ve kurumsal kimlik tasarımı.":
            "Corporate films, commercials, 4K drone shoots, photography, and brand identity.",
        "Kurumsal Danışmanlık": "Corporate Consulting",
        "Stratejik yönetim, organizasyonel mimari, İK sistemleri ve fizibilite raporları.":
            "Strategic management, organizational architecture, HR systems, and feasibility reports.",

        // Why Inka Section
        "Danışmanlık stratejisi, mühendislik vizyonu ve kreatif medya gücünü tek bir entegre ekosistemde buluşturuyoruz.":
            "We bring consulting strategy, engineering vision, and creative media power together in one integrated ecosystem.",

        // Services Overview
        "Çözüm Alanlarımız": "Our Solutions",
        "Kurumsal Hizmetlerimiz": "Corporate Services",
        "Ölçeklenebilir Yazılım Sistemleri ve Akıllı Otomasyon": "Scalable Software Systems & Smart Automation",
        "Modern işletmelerin hız ve verimlilik ihtiyaçlarını karşılayan uçtan uca yazılım çözümleri geliştiriyoruz. Yapay zekâ destekli otomasyonlardan, yüksek trafikli web ve mobil uygulamalara kadar geleceğe hazır altyapılar inşa ediyoruz.":
            "We develop end-to-end software solutions tailored to the speed and efficiency needs of modern businesses. From AI-powered automations to high-traffic web and mobile apps, we build future-ready infrastructure.",
        "Tüm Yazılım Hizmetleri": "All Software Services",
        "Medya Ajansı & Kreatif": "Media Agency & Creative",
        "Sinematik Video Prodüksiyon ve Dijital Medya": "Cinematic Video Production & Digital Media",
        "Markanızın hikayesini büyüleyici bir görsel deneyime dönüştürüyoruz. 4K/8K sinema kameralarıyla reklam filmleri, profesyonel drone çekimleri, stüdyo fotoğrafçılığı ve sonuç odaklı sosyal medya yönetimi sunuyoruz.":
            "We transform your brand's story into a captivating visual experience. We deliver commercials with 4K/8K cinema cameras, professional drone shoots, studio photography, and results-driven social media management.",
        "Tüm Medya Hizmetleri": "All Media Services",
        "Stratejik Yönetim ve Sürdürülebilir Büyüme": "Strategic Management & Sustainable Growth",
        "Pazar analizi, operasyonel verimlilik, nakit akış planlaması ve insan sermayesi yönetiminde kurumsal firmalara veri odaklı yol haritaları çiziyor; sürdürülebilir rekabet avantajı sağlıyoruz.":
            "We chart data-driven roadmaps for enterprises in market analysis, operational efficiency, cash-flow planning, and human capital management, creating sustainable competitive advantage.",
        "Tüm Danışmanlık Hizmetleri": "All Consulting Services",

        // Portfolio / Films
        "Festival Seçkisi": "Festival Selection",
        "Filmi İzle": "Watch Film",
        "Yazıyı & Künyeyi Oku": "Read Story & Credits",
        "Yazıyı & Künyeyi Oku →": "Read Story & Credits →",
        "26 Dk • Belgesel": "26 Min • Documentary",
        "18 Dk • Belgesel": "18 Min • Documentary",
        "Tüm Yapımları & Belgeselleri Keşfedin": "Explore All Productions & Documentaries",

        // Partners & Sectors
        "Güçlü İş Birlikleri": "Strong Partnerships",
        "Referanslarımız & Çözüm Ortakları": "References & Solution Partners",
        "Finans & Bankacılık": "Finance & Banking",
        "Sanayi & Üretim": "Industry & Manufacturing",
        "Teknoloji & SaaS": "Technology & SaaS",
        "Sağlık & Medikal": "Healthcare & Medical",
        "E-Ticaret & Perakende": "E-Commerce & Retail",
        "Gayrimenkul & İnşaat": "Real Estate & Construction",

        // Testimonials
        "\"İNKA ile yürüttüğümüz kurumsal web yazılım ve marka yenileme projesinde beklentilerimizin çok ötesinde bir mühendislik ve tasarım vizyonuyla karşılaştık. Süreç boyunca şeffaf iletişimleri ve zamanında teslimatları takdire şayan.\"":
            "\"In our corporate web software and brand renewal project with İNKA, we experienced an engineering and design vision far beyond our expectations. Their transparent communication and on-time delivery were commendable.\"",
        "Genel Müdür • Sanayi Grubu": "General Manager • Industrial Group",
        "\"Video prodüksiyon ve kurumsal tanıtım filmimizdeki estetik bakış açısı, drone çekim kalitesi ve kreatif kurgu ekibi markamıza büyük bir prestij kattı. Sosyal medya etkileşimlerimiz ilk ayda %240 arttı.\"":
            "\"The aesthetic vision in our video production and corporate film, the drone quality, and the creative editing team brought immense prestige to our brand. Our social media engagement jumped 240% in the first month.\"",
        "Pazarlama Direktörü • Lojistik A.Ş.": "Marketing Director • Logistics Inc.",
        "\"Stratejik yönetim ve fizibilite raporlama süreçlerinde aldığımız analitik danışmanlık, yeni yatırım kararlarımızda risklerimizi minimize etti. Tek bir ekipten hem danışmanlık hem dijital güç almak büyük avantaj.\"":
            "\"The analytical consulting we received during strategic management and feasibility reporting minimized risks in our new investment decisions. Getting both consulting and digital strength from one team is a huge advantage.\"",
        "Yönetim Kurulu Üyesi • Yatırım Holding": "Board Member • Investment Holding",

        // FAQ
        "Sıkça Sorulan Sorular": "Frequently Asked Questions",
        "İNKA hangi alanlarda hizmet vermektedir?": "Which areas does İNKA specialize in?",
        "İNKA; Kurumsal Danışmanlık, Yazılım Geliştirme, Yapay Zekâ Çözümleri, Medya Hizmetleri ve Dijital Pazarlama alanlarında uçtan uca entegre profesyonel çözümler sunmaktadır.":
            "İNKA delivers end-to-end integrated solutions in Corporate Consulting, Software Development, AI Solutions, Media Production, Digital Marketing, and Construction.",
        "Yazılım ve yapay zekâ projelerinde hangi teknolojileri kullanıyorsunuz?": "Which technologies do you use in software and AI projects?",
        "Modern bulut mimarileri, React/Next.js, Python, güvenli mikroservisler ve kurumsal süreç otomasyonuna uygun gelişmiş yapay zekâ modelleri kullanıyoruz.":
            "We use modern cloud architectures, React/Next.js, Python, secure microservices, and advanced AI models suited for enterprise workflow automation.",
        "Video prodüksiyon ve reklam çekimi süreçleri nasıl işler?": "How do your video production and commercial shoots work?",
        "Konsept geliştirme, senaryo, profesyonel ekipmanlarla 4K/8K ve drone çekimleri, renk derecelendirme ve ses tasarımı dahil anahtar teslim olarak tamamlanmaktadır.":
            "Everything is delivered turnkey, including concept development, scripting, 4K/8K and drone cinematography, color grading, and sound design.",
        "Teklif ve keşif görüşmesi için ücret alınıyor mu?": "Is there a fee for discovery meetings and quotes?",
        "Hayır. İlk keşif ve ihtiyaç belirleme toplantımız tamamen ücretsizdir. Projenizi dinleyip size özel kapsamlı yol haritası sunuyoruz.":
            "No. Our initial discovery and needs-assessment meeting is completely free. We listen to your goals and present a tailored roadmap.",

        // Blog Preview
        "Medya": "Media",
        "Yazılım": "Software",
        "Teknoloji": "Technology",
        "5 dk okuma": "5 min read",
        "6 dk okuma": "6 min read",
        "7 dk okuma": "7 min read",
        "Sosyal Medyada Marka Büyütmenin 5 Altın Kuralı": "5 Golden Rules for Growing a Brand on Social Media",
        "Algoritmik dinamikler, dikey video trendleri ve topluluk odaklı etkileşim stratejileriyle organik büyümeyi yakalayın.":
            "Achieve organic growth with algorithmic dynamics, vertical video trends, and community-driven engagement strategies.",
        "Modern Web Teknolojileri ve Headless Mimariler": "Modern Web Technologies and Headless Architectures",
        "Kurumsal web sistemlerinde hız, SEO ve güvenlik standardı oluşturan modern frontend ve bulut altyapıları.":
            "Modern frontend and cloud infrastructures setting the benchmark for speed, SEO, and security in enterprise web systems.",
        "İş Dünyasında Yapay Zekâ ve Süreç Otomasyonu": "Artificial Intelligence and Process Automation in Business",
        "Operasyonel maliyetleri düşüren ve karar destek sistemlerini güçlendiren yapay zekâ entegrasyon yöntemleri.":
            "AI integration methods that reduce operational costs and empower decision-support systems.",
        "Devamını Oku": "Read More",
        "Tüm Blog Yazılarını İncele": "Explore All Blog Articles",

        // Contact Form & Info
        "İNKA Yazılım & Yapay Zekâ (Web, Mobil, E-Ticaret, AI)": "İNKA Software & AI (Web, Mobile, E-Commerce, AI)",
        "İNKA Medya (Video, Sosyal Medya, Drone, Tanıtım Filmi)": "İNKA Media (Video, Social Media, Drone, Corporate Film)",
        "İNKA Danışmanlık (Strateji, İK, Fizibilite Raporları)": "İNKA Consulting (Strategy, HR, Feasibility Reports)",
        "Tüm Alanlar / Entegre Kurumsal Dönüşüm": "All Areas / Integrated Corporate Transformation",
        "Mesaj ve Teklif Talebi Gönder": "Send Message & Request Quote",
        "Google Haritalar'da Aç": "Open in Google Maps",
        "Yazılım Mühendisi": "Software Engineer",

        // Footer Service Links & Legal
        "Video Prodüksiyon & Reklam": "Video Production & Commercials",
        "Sosyal Medya Yönetimi": "Social Media Management",
        "Kurumsal Strateji & İK": "Corporate Strategy & HR",
        "Fizibilite Raporları": "Feasibility Reports",
        "Gizlilik Politikası & KVKK": "Privacy Policy",
        "Gizlilik Politikası": "Privacy Policy",
        "Kullanım Koşulları": "Terms of Use",
        "Tüm Hakları Saklıdır.": "All Rights Reserved.",

        // Modals
        "Kategori": "Category",
        "Proje Başlığı": "Project Title",
        "Proje açıklaması detayları burada yer alacaktır. İşletmenizin verimliliğini artırmaya yönelik yaptığımız çalışmalar.":
            "Project description details will appear here. Our work designed to boost your business efficiency.",
        "Kısa Film": "Short Film",
        "Drama": "Drama",
        "Yapım Başlığı": "Production Title",
        "Yapım Alt Başlığı": "Production Subtitle",
        "Yapım özet bilgisi.": "Production synopsis.",
        "Film Yazısı & Hikaye": "Film Essay & Story",
        "Künye & Ekip": "Credits & Crew",
        "Festivaller & Ödüller": "Festivals & Awards",

        // Floating Contact Dock
        "WhatsApp'tan Yazın": "Chat on WhatsApp",
        "E-Posta Gönderin": "Send Email",
        "Hemen Arayın": "Call Now",
        "LinkedIn Sayfamız": "Our LinkedIn",
        "YouTube Kanalımız": "Our YouTube",

        // Placeholders
        "Adınız ve Soyadınız": "Full Name",
        "ornek@alanadi.com": "name@company.com",
        "E-posta adresiniz": "Your email address",
        "Projenizden kısaca bahsedin...": "Briefly describe your project...",
        "Mesajınız": "Your message",
        "Ad Soyad": "Full Name",
    };

    const originalTextNodes = new WeakMap();
    const originalAttrs = new WeakMap();

    function normalize(str) {
        return str.replace(/\s+/g, ' ').trim();
    }

    function applyAutoI18n(lang) {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                const parent = node.parentElement;
                if (!parent) return NodeFilter.FILTER_REJECT;
                const tag = parent.tagName;
                if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
                if (parent.closest('[data-i18n]')) return NodeFilter.FILTER_REJECT;
                if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
                return NodeFilter.FILTER_ACCEPT;
            }
        });

        let node;
        while ((node = walker.nextNode())) {
            if (!originalTextNodes.has(node)) {
                originalTextNodes.set(node, node.nodeValue);
            }
            const orig = originalTextNodes.get(node);
            if (lang === 'en') {
                const key = normalize(orig);
                const translated = PHRASES_EN[key];
                if (translated) {
                    const lead = orig.match(/^\s*/)[0];
                    const trail = orig.match(/\s*$/)[0];
                    node.nodeValue = lead + translated + trail;
                }
            } else {
                node.nodeValue = orig;
            }
        }

        // Translate placeholders & aria-labels
        document.querySelectorAll('input[placeholder], textarea[placeholder], [aria-label]').forEach((el) => {
            if (!originalAttrs.has(el)) {
                originalAttrs.set(el, {
                    placeholder: el.getAttribute('placeholder'),
                    ariaLabel: el.getAttribute('aria-label')
                });
            }
            const saved = originalAttrs.get(el);
            if (lang === 'en') {
                if (saved.placeholder && PHRASES_EN[normalize(saved.placeholder)]) {
                    el.setAttribute('placeholder', PHRASES_EN[normalize(saved.placeholder)]);
                }
                if (saved.ariaLabel && PHRASES_EN[normalize(saved.ariaLabel)]) {
                    el.setAttribute('aria-label', PHRASES_EN[normalize(saved.ariaLabel)]);
                }
            } else {
                if (saved.placeholder !== null) el.setAttribute('placeholder', saved.placeholder);
                if (saved.ariaLabel !== null) el.setAttribute('aria-label', saved.ariaLabel);
            }
        });
    }

    function syncLang() {
        const lang = localStorage.getItem('inka_lang') || 'tr';
        applyAutoI18n(lang);
    }

    document.addEventListener('DOMContentLoaded', () => {
        // Initial pass (after app.js runs)
        setTimeout(syncLang, 0);

        const langBtn = document.getElementById('langBtn');
        if (langBtn) {
            langBtn.addEventListener('click', () => {
                // Run after app.js toggles localStorage
                setTimeout(syncLang, 0);
            });
        }
    });
})();
