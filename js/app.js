/* ==========================================================================
   İNKA Danışmanlık & Medya - Central JavaScript Application
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Current Active Language (stored in localStorage)
    let currentLang = localStorage.getItem('inka_lang') || 'tr';

    // Fallback translation dictionary in case translations.js is not loaded first
    const langDict = (typeof translations !== 'undefined') ? translations : {
        tr: {
            nav_home: "Ana Sayfa",
            nav_about: "Hakkımızda",
            nav_consulting: "Danışmanlık",
            nav_media: "Medya",
            nav_construction: "İnşaat",
            nav_portfolio: "Portföy",
            nav_contact: "İletişim",
            filter_all: "Tümü",
            filter_danismanlik: "Danışmanlık",
            filter_medya: "Medya",
            toast_success_form: "Mesajınız başarıyla iletildi! En kısa sürede dönüş sağlayacağız.",
            toast_success_news: "E-bülten aboneliğiniz başarıyla tamamlandı!",
            toast_error_form: "Lütfen tüm zorunlu alanları doğru doldurun.",
            map_popup_text: "<b>İNKA Danışmanlık & Medya</b><br>Spine Tower, Maslak"
        },
        en: {
            nav_home: "Home",
            nav_about: "About Us",
            nav_consulting: "Consulting",
            nav_media: "Media",
            nav_construction: "Construction",
            nav_portfolio: "Portfolio",
            nav_contact: "Contact",
            filter_all: "All",
            filter_danismanlik: "Consulting",
            filter_medya: "Media",
            toast_success_form: "Your message has been sent successfully! We will get back to you soon.",
            toast_success_news: "Your newsletter subscription has been successfully completed!",
            toast_error_form: "Please fill all required fields correctly.",
            map_popup_text: "<b>İNKA Consulting & Media</b><br>Spine Tower, Maslak"
        }
    };

    // ==========================================================================
    // 1. Language Switcher & i18n
    // ==========================================================================
    const langBtn = document.getElementById('langBtn');

    function applyTranslations() {
        // Set document language attribute
        document.documentElement.lang = currentLang;

        // Update language button text (if currently 'tr', show 'EN' to switch to, and vice versa)
        if (langBtn) {
            langBtn.textContent = currentLang === 'tr' ? 'EN' : 'TR';
        }

        // Translate all data-i18n elements
        const dict = langDict[currentLang] || langDict.tr;
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const translationKey = element.getAttribute('data-i18n');
            const translationText = dict[translationKey];

            if (translationText) {
                if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                    element.setAttribute('placeholder', translationText);
                } else if (translationKey === 'map_popup_text') {
                    // Handled inside map setup
                } else if (element.querySelector('i')) {
                    // Preserve FontAwesome icon markup
                    const icon = element.querySelector('i').outerHTML;
                    element.innerHTML = translationText + ' ' + icon;
                } else {
                    element.textContent = translationText;
                }
            }
        });

        // Translate select dropdown default placeholder
        const selectElement = document.getElementById('interest');
        if (selectElement && dict.form_select_opt) {
            const firstOption = selectElement.options[0];
            if (firstOption && firstOption.disabled) {
                firstOption.textContent = dict.form_select_opt;
            }
        }

        // Update Leaflet map popup if open
        if (typeof mapMarker !== 'undefined' && mapMarker && mapMarker.isPopupOpen()) {
            mapMarker.setPopupContent(dict.map_popup_text || "<b>İNKA</b>");
        }
    }

    if (langBtn) {
        langBtn.addEventListener('click', () => {
            currentLang = currentLang === 'tr' ? 'en' : 'tr';
            localStorage.setItem('inka_lang', currentLang);
            applyTranslations();
        });
    }

    // Apply translations on initial load
    applyTranslations();

    // ==========================================================================
    // 2. Active Menu Determination & Header Scroll
    // ==========================================================================
    const header = document.querySelector('.main-header');
    const navLinks = document.querySelectorAll('.nav-link');

    // Automatically highlight the current page's navigation link
    function highlightActiveNav() {
        const path = window.location.pathname.toLowerCase().replace(/\\/g, '/');
        const pageAttr = document.body.getAttribute('data-page');

        navLinks.forEach(link => {
            const href = (link.getAttribute('href') || '').toLowerCase();
            let isActive = false;

            if (pageAttr) {
                if (pageAttr === 'home' && (href.endsWith('index.html') || href === '#' || href === './index.html' || href === '../index.html') && !href.includes('insaat') && !href.includes('pages/')) {
                    isActive = true;
                } else if (pageAttr === 'about' && href.includes('hakkimizda')) {
                    isActive = true;
                } else if (pageAttr === 'danismanlik' && href.includes('danismanlik')) {
                    isActive = true;
                } else if (pageAttr === 'medya' && href.includes('medya')) {
                    isActive = true;
                } else if (pageAttr === 'portfoy' && href.includes('portfoy')) {
                    isActive = true;
                } else if (pageAttr === 'iletisim' && href.includes('iletisim')) {
                    isActive = true;
                }
            } else {
                // Fallback via URL inspection
                if (path.includes('hakkimizda') && href.includes('hakkimizda')) isActive = true;
                else if (path.includes('danismanlik') && href.includes('danismanlik')) isActive = true;
                else if (path.includes('medya') && href.includes('medya')) isActive = true;
                else if (path.includes('portfoy') && href.includes('portfoy')) isActive = true;
                else if (path.includes('iletisim') && href.includes('iletisim')) isActive = true;
                else if ((path.endsWith('/') || path.endsWith('index.html')) && !path.includes('insaat') && !path.includes('pages/')) {
                    if (href === '#' || href === 'index.html' || href === './index.html' || href === '../index.html') isActive = true;
                }
            }

            if (isActive) {
                link.classList.add('active');
            } else if (pageAttr) {
                // If data-page is explicitly set, ensure other links aren't marked active by default
                link.classList.remove('active');
            }
        });
    }

    highlightActiveNav();

    // Header scroll background toggle
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 40) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
        // Check initial scroll state
        if (window.scrollY > 40) header.classList.add('scrolled');
    }

    // ==========================================================================
    // 3. Mobile Navigation Menu
    // ==========================================================================
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            menuToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu on link click
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });

        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !menuToggle.contains(e.target)) {
                menuToggle.classList.remove('active');
                navMenu.classList.remove('active');
            }
        });
    }

    // ==========================================================================
    // 4. Scroll-Reveal & Stat Counter Animations
    // ==========================================================================
    const revealElements = document.querySelectorAll('.scroll-reveal');
    if (revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -40px 0px'
        });

        revealElements.forEach(element => revealObserver.observe(element));
    }

    // Stat Counter Animation Trigger
    const counterElements = document.querySelectorAll('[data-count]');
    if (counterElements.length > 0) {
        const runCounterAnimation = (element) => {
            const target = parseInt(element.getAttribute('data-count'), 10);
            const duration = 2000;
            const stepTime = 20;
            const steps = duration / stepTime;
            const increment = target / steps;
            let current = 0;

            const counterInterval = setInterval(() => {
                current += increment;
                if (current >= target) {
                    element.textContent = target;
                    clearInterval(counterInterval);
                } else {
                    element.textContent = Math.floor(current);
                }
            }, stepTime);
        };

        const countObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    runCounterAnimation(entry.target);
                    countObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.5
        });

        counterElements.forEach(counter => countObserver.observe(counter));
    }

    // ==========================================================================
    // 5. Video Showreel Player Handlers
    // ==========================================================================
    const playBtn = document.getElementById('playBtn');
    const videoIframe = document.getElementById('videoIframe');
    const playOverlay = document.querySelector('.play-overlay');
    const videoCover = document.querySelector('.video-cover');

    if (playBtn && videoIframe) {
        playBtn.addEventListener('click', () => {
            const videoSrc = videoIframe.getAttribute('data-src');
            if (videoSrc) {
                videoIframe.setAttribute('src', videoSrc);
            }
            videoIframe.classList.add('active');
            if (playOverlay) playOverlay.classList.add('hidden');
            if (videoCover) videoCover.classList.add('hidden');
        });
    }

    // ==========================================================================
    // 6. Portfolio Filter and Modal Lightbox Handlers (Image & YouTube Video)
    // ==========================================================================
    const filterBtns = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    if (filterBtns.length > 0) {
        // Function to apply category filter
        const applyCategoryFilter = (category) => {
            filterBtns.forEach(b => {
                if (b.getAttribute('data-filter') === category) {
                    b.classList.add('active');
                } else {
                    b.classList.remove('active');
                }
            });

            portfolioItems.forEach(item => {
                const itemCat = item.getAttribute('data-category');
                if (category === 'all' || itemCat === category) {
                    item.classList.add('show');
                } else {
                    item.classList.remove('show');
                }
            });
        };

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const category = btn.getAttribute('data-filter');
                applyCategoryFilter(category);
            });
        });

        // Check URL Query Parameter (e.g. ?filter=kisa-film) to auto-activate filter
        const urlParams = new URLSearchParams(window.location.search);
        const filterParam = urlParams.get('filter');
        if (filterParam) {
            applyCategoryFilter(filterParam);
        }
    }

    // Standard Image Portfolio Modal Elements
    const portfolioModal = document.getElementById('portfolioModal');
    const modalImg = document.getElementById('modalImg');
    const modalCat = document.getElementById('modalCat');
    const modalTitle = document.getElementById('modalTitle');
    const modalDesc = document.getElementById('modalDesc');
    const modalClose = document.getElementById('modalClose');
    const modalActionBtn = document.getElementById('modalActionBtn');

    // Dedicated YouTube Video Lightbox & Film Dossier Modal Elements
    const videoLightboxModal = document.getElementById('videoLightboxModal');
    const videoLightboxIframe = document.getElementById('videoLightboxIframe');
    const videoLightboxTitle = document.getElementById('videoLightboxTitle');
    const videoLightboxSubtitle = document.getElementById('videoLightboxSubtitle');
    const videoLightboxDesc = document.getElementById('videoLightboxDesc');
    const videoLightboxCat = document.getElementById('videoLightboxCat');
    const videoLightboxDuration = document.getElementById('videoLightboxDuration');
    const videoLightboxYear = document.getElementById('videoLightboxYear');
    const videoLightboxGenre = document.getElementById('videoLightboxGenre');
    const videoLightboxClose = document.getElementById('videoLightboxClose');
    const dossierTabs = document.querySelectorAll('.dossier-tab');
    const dossierPanes = document.querySelectorAll('.dossier-pane');
    const dossierArticleContent = document.getElementById('dossierArticleContent');
    const dossierCreditsContent = document.getElementById('dossierCreditsContent');
    const dossierAwardsContent = document.getElementById('dossierAwardsContent');

    // Tab switching in film dossier modal
    if (dossierTabs.length > 0) {
        dossierTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const targetTab = tab.getAttribute('data-tab');
                dossierTabs.forEach(t => t.classList.remove('active'));
                dossierPanes.forEach(p => p.classList.remove('active'));

                tab.classList.add('active');
                const activePane = document.getElementById(`dossierPane_${targetTab}`);
                if (activePane) activePane.classList.add('active');
            });
        });
    }

    // Function to switch tab programmatically
    function setDossierActiveTab(tabName = 'article') {
        dossierTabs.forEach(t => {
            if (t.getAttribute('data-tab') === tabName) t.classList.add('active');
            else t.classList.remove('active');
        });
        dossierPanes.forEach(p => {
            if (p.id === `dossierPane_${tabName}`) p.classList.add('active');
            else p.classList.remove('active');
        });
    }

    // Function to open YouTube Video Lightbox & Film Dossier
    window.openVideoLightbox = (filmIdentifier, fallbackTitle = '', fallbackDesc = '', fallbackCat = '', initialTab = 'article') => {
        if (!videoLightboxModal) return;

        const dict = langDict[currentLang] || langDict.tr;
        const filmsDb = (typeof filmsDatabase !== 'undefined') ? filmsDatabase : (window.filmsDatabase || {});
        
        // Find film in database by ID or YouTube ID
        let filmData = filmsDb[filmIdentifier];
        if (!filmData) {
            filmData = Object.values(filmsDb).find(f => f.youtubeId === filmIdentifier || f.id === filmIdentifier);
        }

        if (filmData) {
            const ytid = filmData.youtubeId;
            if (videoLightboxIframe) {
                videoLightboxIframe.setAttribute('src', `https://www.youtube-nocookie.com/embed/${ytid}?autoplay=1&rel=0&showinfo=0`);
            }

            const titleStr = (filmData.title && (filmData.title[currentLang] || filmData.title.tr)) || fallbackTitle;
            const subStr = (filmData.subtitle && (filmData.subtitle[currentLang] || filmData.subtitle.tr)) || '';
            const descStr = (filmData.synopsis && (filmData.synopsis[currentLang] || filmData.synopsis.tr)) || fallbackDesc;
            const catStr = (filmData.typeKey && dict[filmData.typeKey]) || fallbackCat || 'Kısa Film & Belgesel';

            if (videoLightboxTitle) videoLightboxTitle.textContent = titleStr;
            if (videoLightboxSubtitle) {
                videoLightboxSubtitle.textContent = subStr;
                videoLightboxSubtitle.style.display = subStr ? 'block' : 'none';
            }
            if (videoLightboxDesc) videoLightboxDesc.textContent = descStr;
            if (videoLightboxCat) videoLightboxCat.textContent = catStr;
            if (videoLightboxDuration) videoLightboxDuration.textContent = filmData.duration || '';
            if (videoLightboxYear) videoLightboxYear.textContent = filmData.year || '';
            if (videoLightboxGenre) videoLightboxGenre.textContent = (filmData.genre && (filmData.genre[currentLang] || filmData.genre.tr)) || '';

            // Render Full Article HTML
            if (dossierArticleContent) {
                const articleHtml = (filmData.article && (filmData.article[currentLang] || filmData.article.tr)) || `<p>${descStr}</p>`;
                dossierArticleContent.innerHTML = articleHtml;
            }

            // Render Credits Table/Grid
            if (dossierCreditsContent && filmData.credits) {
                const c = filmData.credits;
                dossierCreditsContent.innerHTML = `
                    <div class="credits-grid">
                        <div class="credit-item">
                            <span class="credit-label">${dict.label_director || 'Yönetmen'}:</span>
                            <span class="credit-val">${c.director || '-'}</span>
                        </div>
                        <div class="credit-item">
                            <span class="credit-label">${dict.label_screenplay || 'Senaryo'}:</span>
                            <span class="credit-val">${c.screenplay || '-'}</span>
                        </div>
                        <div class="credit-item">
                            <span class="credit-label">${dict.label_dop || 'Görüntü Yönetmeni'}:</span>
                            <span class="credit-val">${c.dop || '-'}</span>
                        </div>
                        <div class="credit-item">
                            <span class="credit-label">${dict.label_editing || 'Kurgu & Montaj'}:</span>
                            <span class="credit-val">${c.editing || '-'}</span>
                        </div>
                        <div class="credit-item">
                            <span class="credit-label">${dict.label_music || 'Müzik & Ses'}:</span>
                            <span class="credit-val">${c.music || '-'}</span>
                        </div>
                        <div class="credit-item">
                            <span class="credit-label">${dict.label_cast || 'Oyuncular / Katılımcılar'}:</span>
                            <span class="credit-val">${c.cast || '-'}</span>
                        </div>
                        <div class="credit-item full-width">
                            <span class="credit-label">Yapım:</span>
                            <span class="credit-val">${c.production || 'İNKA Medya'}</span>
                        </div>
                    </div>
                `;
            }

            // Render Awards & Festivals List
            if (dossierAwardsContent && filmData.awards) {
                let awardsHtml = '<div class="awards-list">';
                filmData.awards.forEach(award => {
                    awardsHtml += `
                        <div class="award-card-item">
                            <div class="award-laurel-icon"><i class="fa-solid fa-trophy"></i></div>
                            <div class="award-details">
                                <h5>${award.title}</h5>
                                <p>${award.desc}</p>
                            </div>
                        </div>
                    `;
                });
                awardsHtml += '</div>';
                dossierAwardsContent.innerHTML = awardsHtml;
            }

        } else {
            // Fallback for simple video ID
            if (videoLightboxIframe) {
                videoLightboxIframe.setAttribute('src', `https://www.youtube-nocookie.com/embed/${filmIdentifier}?autoplay=1&rel=0&showinfo=0`);
            }
            if (videoLightboxTitle) videoLightboxTitle.textContent = fallbackTitle;
            if (videoLightboxDesc) videoLightboxDesc.textContent = fallbackDesc;
            if (videoLightboxCat) videoLightboxCat.textContent = fallbackCat;
            if (videoLightboxSubtitle) videoLightboxSubtitle.style.display = 'none';
            if (dossierArticleContent) dossierArticleContent.innerHTML = `<p>${fallbackDesc}</p>`;
        }

        setDossierActiveTab(initialTab);
        videoLightboxModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    // Function to close YouTube Video Lightbox
    window.closeVideoLightbox = () => {
        if (!videoLightboxModal) return;
        videoLightboxModal.classList.remove('active');
        if (videoLightboxIframe) {
            videoLightboxIframe.setAttribute('src', '');
        }
        document.body.style.overflow = 'auto';
    };

    // Close Video Modal Event Listeners
    if (videoLightboxClose) {
        videoLightboxClose.addEventListener('click', closeVideoLightbox);
    }
    if (videoLightboxModal) {
        videoLightboxModal.addEventListener('click', (e) => {
            if (e.target === videoLightboxModal || e.target.classList.contains('video-modal-backdrop')) {
                closeVideoLightbox();
            }
        });
    }

    // Generic Play Video Trigger buttons
    const playTriggers = document.querySelectorAll('.play-video-trigger');
    playTriggers.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const filmId = btn.getAttribute('data-film-id') || btn.getAttribute('data-youtube-id');
            const title = btn.getAttribute(`data-title-${currentLang}`) || btn.getAttribute('data-title-tr') || '';
            const desc = btn.getAttribute(`data-desc-${currentLang}`) || btn.getAttribute('data-desc-tr') || '';
            const cat = btn.getAttribute('data-category') || 'Kısa Film & Belgesel';
            const initialTab = btn.getAttribute('data-initial-tab') || 'article';
            if (filmId) {
                window.openVideoLightbox(filmId, title, desc, cat, initialTab);
            }
        });
    });

    // Check URL query parameters for direct film modal popup (e.g. ?film=kokler-ve-golgeler)
    const urlParamsForFilm = new URLSearchParams(window.location.search);
    const filmParam = urlParamsForFilm.get('film');
    if (filmParam) {
        setTimeout(() => {
            window.openVideoLightbox(filmParam, '', '', '', 'article');
        }, 300);
    }

    if (portfolioItems.length > 0) {
        portfolioItems.forEach(item => {
            item.addEventListener('click', () => {
                const itemType = item.getAttribute('data-type');
                const youtubeId = item.getAttribute('data-youtube-id');
                const categoryKey = item.getAttribute('data-category');
                const title = item.getAttribute(`data-title-${currentLang}`) || item.getAttribute('data-title-tr');
                const desc = item.getAttribute(`data-desc-${currentLang}`) || item.getAttribute('data-desc-tr');
                const dict = langDict[currentLang] || langDict.tr;
                const categoryLabel = (dict && dict[`filter_${categoryKey}`]) || (categoryKey === 'danismanlik' ? 'Danışmanlık' : 'Medya');

                // If this is a video item, open the Video Lightbox Modal instead
                if (itemType === 'video' || youtubeId) {
                    const filmId = item.getAttribute('data-film-id') || youtubeId;
                    window.openVideoLightbox(filmId, title, desc, categoryLabel, 'article');
                    return;
                }

                // Standard Image Modal
                if (portfolioModal) {
                    const image = item.getAttribute('data-image');
                    if (modalImg) modalImg.setAttribute('src', image);
                    if (modalCat) modalCat.textContent = categoryLabel;
                    if (modalTitle) modalTitle.textContent = title;
                    if (modalDesc) modalDesc.textContent = desc;

                    // Set destination href to iletisim.html with interest query parameter
                    if (modalActionBtn) {
                        const isRoot = window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/') || !window.location.pathname.includes('pages');
                        const targetPath = isRoot ? 'pages/iletisim.html' : 'iletisim.html';
                        modalActionBtn.setAttribute('href', `${targetPath}?interest=${encodeURIComponent(categoryKey)}`);
                    }

                    portfolioModal.classList.add('active');
                    document.body.style.overflow = 'hidden';
                }
            });
        });

        function closeModal() {
            if (portfolioModal) portfolioModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }

        if (modalClose) {
            modalClose.addEventListener('click', closeModal);
        }

        if (portfolioModal) {
            portfolioModal.addEventListener('click', (e) => {
                if (e.target === portfolioModal) {
                    closeModal();
                }
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (portfolioModal && portfolioModal.classList.contains('active')) {
                    closeModal();
                }
                if (videoLightboxModal && videoLightboxModal.classList.contains('active')) {
                    closeVideoLightbox();
                }
            }
        });
    }

    // ==========================================================================
    // 7. Contact Form Validation & Submission + Toast Notifications
    // ==========================================================================
    const contactForm = document.getElementById('contactForm');
    const formSubmitBtn = document.getElementById('formSubmitBtn');
    let toastContainer = document.getElementById('toastContainer');

    function showToast(message, type = 'success') {
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toastContainer';
            toastContainer.className = 'toast-container';
            document.body.appendChild(toastContainer);
        }

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const iconClass = type === 'success' ? 'fa-circle-check success' : 'fa-circle-exclamation error';
        toast.innerHTML = `
            <i class="fa-solid ${iconClass} toast-icon"></i>
            <span>${message}</span>
        `;

        toastContainer.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 50);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 4000);
    }

    if (contactForm) {
        // Pre-select service area if provided in URL query parameters (e.g. ?interest=danismanlik)
        const urlParams = new URLSearchParams(window.location.search);
        const interestParam = urlParams.get('interest') || urlParams.get('service');
        const interestSelect = document.getElementById('interest');
        if (interestParam && interestSelect) {
            const paramLower = interestParam.toLowerCase();
            if (paramLower.includes('danisman') || paramLower.includes('consult')) {
                interestSelect.value = 'Danışmanlık';
            } else if (paramLower.includes('medya') || paramLower.includes('media')) {
                interestSelect.value = 'Medya';
            }
        }

        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const nameInput = document.getElementById('name');
            const emailInput = document.getElementById('email');
            const interestInput = document.getElementById('interest');
            const messageInput = document.getElementById('message');

            const nameError = document.getElementById('nameError');
            const emailError = document.getElementById('emailError');
            const interestError = document.getElementById('interestError');
            const messageError = document.getElementById('messageError');

            let isValid = true;

            // Name validation
            if (!nameInput || !nameInput.value.trim()) {
                if (nameInput) nameInput.classList.add('error');
                if (nameError) nameError.style.display = 'block';
                isValid = false;
            } else {
                nameInput.classList.remove('error');
                if (nameError) nameError.style.display = 'none';
            }

            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailInput || !emailInput.value.trim() || !emailRegex.test(emailInput.value.trim())) {
                if (emailInput) emailInput.classList.add('error');
                if (emailError) emailError.style.display = 'block';
                isValid = false;
            } else {
                emailInput.classList.remove('error');
                if (emailError) emailError.style.display = 'none';
            }

            // Interest Area validation
            if (!interestInput || !interestInput.value) {
                if (interestInput) interestInput.classList.add('error');
                if (interestError) interestError.style.display = 'block';
                isValid = false;
            } else {
                interestInput.classList.remove('error');
                if (interestError) interestError.style.display = 'none';
            }

            // Message validation
            if (!messageInput || !messageInput.value.trim()) {
                if (messageInput) messageInput.classList.add('error');
                if (messageError) messageError.style.display = 'block';
                isValid = false;
            } else {
                messageInput.classList.remove('error');
                if (messageError) messageError.style.display = 'none';
            }

            const dict = langDict[currentLang] || langDict.tr;

            if (!isValid) {
                showToast(dict.toast_error_form || "Lütfen tüm zorunlu alanları doğru doldurun.", 'error');
                return;
            }

            const btnText = formSubmitBtn ? formSubmitBtn.querySelector('.btn-text') : null;
            const btnSpinner = formSubmitBtn ? formSubmitBtn.querySelector('.btn-spinner') : null;

            if (formSubmitBtn) formSubmitBtn.disabled = true;
            if (btnText) btnText.classList.add('hidden');
            if (btnSpinner) btnSpinner.classList.remove('hidden');

            setTimeout(() => {
                showToast(dict.toast_success_form || "Mesajınız başarıyla iletildi!", 'success');
                contactForm.reset();

                if (formSubmitBtn) formSubmitBtn.disabled = false;
                if (btnText) btnText.classList.remove('hidden');
                if (btnSpinner) btnSpinner.classList.add('hidden');
            }, 1200);
        });
    }

    // Newsletter subscription form handler
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const newsEmail = document.getElementById('newsEmail');
            const dict = langDict[currentLang] || langDict.tr;

            if (newsEmail && newsEmail.value.trim()) {
                showToast(dict.toast_success_news || "E-bülten aboneliğiniz başarıyla tamamlandı!", 'success');
                newsletterForm.reset();
            }
        });
    }

    // ==========================================================================
    // 8. Leaflet Interactive Map Initialization
    // ==========================================================================
    const mapElement = document.getElementById('map');
    if (mapElement && typeof L !== 'undefined') {
        const latitude = 41.1124;
        const longitude = 29.0205;

        const map = L.map('map', {
            center: [latitude, longitude],
            zoom: 15,
            scrollWheelZoom: false,
            zoomControl: true
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);

        const customIcon = L.divIcon({
            html: '<div class="map-marker-pin"><i class="fa-solid fa-location-dot"></i><div class="marker-pulse"></div></div>',
            className: 'custom-leaflet-marker',
            iconSize: [40, 40],
            iconAnchor: [20, 40]
        });

        const mapMarker = L.marker([latitude, longitude], { icon: customIcon }).addTo(map);
        const dict = langDict[currentLang] || langDict.tr;
        mapMarker.bindPopup(dict.map_popup_text || "<b>İNKA Danışmanlık & Medya</b><br>Spine Tower, Maslak");
        window.mapMarker = mapMarker;
    }
});
