        /* ============================================================
           İnka İnşaat Subdomain JS
           ============================================================ */

        // --- Header scroll effect ---
        const header = document.getElementById('consHeader');
        window.addEventListener('scroll', () => {
            if (window.scrollY > 60) header.classList.add('scrolled');
            else header.classList.remove('scrolled');
        }, { passive: true });

        // --- Mobile nav toggle ---
        const menuToggle = document.getElementById('consMenuToggle');
        const mobileNav = document.getElementById('consMobileNav');
        let navOpen = false;

        menuToggle.addEventListener('click', () => {
            navOpen = !navOpen;
            mobileNav.classList.toggle('open', navOpen);
            const spans = menuToggle.querySelectorAll('span');
            if (navOpen) {
                spans[0].style.transform = 'translateY(7px) rotate(45deg)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
            } else {
                spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
            }
        });

        // Close mobile nav on link click
        mobileNav.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => {
                navOpen = false;
                mobileNav.classList.remove('open');
                menuToggle.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
            });
        });

        // --- Scroll reveal (fade-up) ---
        const fadeEls = document.querySelectorAll('.fade-up');
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        fadeEls.forEach(el => revealObserver.observe(el));

        // --- Counter Animation ---
        function animateCounter(el, target, duration = 1800) {
            let start = 0;
            const step = Math.ceil(duration / target);
            const timer = setInterval(() => {
                start += Math.ceil(target / (duration / 16));
                if (start >= target) { el.textContent = target; clearInterval(timer); }
                else el.textContent = start;
            }, 16);
        }

        const statNums = document.querySelectorAll('.cons-stat-num, .hero-stat-num');
        const countObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const text = el.textContent;
                    const num = parseInt(text.replace(/\D/g, ''));
                    const suffix = text.replace(/[\d]/g, '');
                    if (num > 0) {
                        animateCounter({ textContent: '' }, num, 1800);
                        // Actually animate
                        let current = 0;
                        const timer = setInterval(() => {
                            current += Math.max(1, Math.floor(num / 80));
                            if (current >= num) { el.textContent = num + suffix.replace(num.toString(), ''); clearInterval(timer); }
                            else el.textContent = current + suffix.replace(/\d+/, '');
                        }, 20);
                    }
                    countObserver.unobserve(el);
                }
            });
        }, { threshold: 0.7 });
        statNums.forEach(el => countObserver.observe(el));

        // --- Toast notifications ---
        function showToast(message, type = 'success') {
            const container = document.getElementById('consToastContainer');
            const toast = document.createElement('div');
            toast.style.cssText = `
            background:${type === 'success' ? '#25d366' : '#ef4444'};
            color:#fff;
            padding:14px 20px;
            border-radius:12px;
            font-family:'Outfit',sans-serif;
            font-weight:600;
            font-size:0.95rem;
            box-shadow:0 8px 25px rgba(0,0,0,0.3);
            display:flex;
            align-items:center;
            gap:10px;
            max-width:320px;
            opacity:0;
            transform:translateX(-20px);
            transition:all 0.4s ease;
        `;
            toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}"></i> ${message}`;
            container.appendChild(toast);
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    toast.style.opacity = '1';
                    toast.style.transform = 'translateX(0)';
                });
            });
            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateX(-20px)';
                setTimeout(() => toast.remove(), 400);
            }, 4000);
        }

        // --- Contact form ---
        document.getElementById('consContactForm').addEventListener('submit', function (e) {
            e.preventDefault();
            const name = document.getElementById('cons_name').value.trim();
            const phone = document.getElementById('cons_phone').value.trim();
            const service = document.getElementById('cons_service').value;
            const message = document.getElementById('cons_message').value.trim();

            if (!name || !phone || !service || !message) {
                showToast('Lütfen zorunlu alanları doldurun.', 'error');
                return;
            }

            const btn = document.getElementById('consSubmitBtn');
            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Gönderiliyor...';

            const email = (document.getElementById('cons_email') || {}).value || '';
            const text = [
                'Merhaba İnka İnşaat, web sitenizden teklif talebi:',
                'Ad Soyad: ' + name,
                'Telefon: ' + phone,
                email.trim() ? 'E-posta: ' + email.trim() : '',
                'Hizmet: ' + (document.getElementById('cons_service').selectedOptions[0] || {}).text,
                'Mesaj: ' + message
            ].filter(Boolean).join('\n');
            window.open('https://wa.me/905536172573?text=' + encodeURIComponent(text), '_blank', 'noopener');
            showToast('Talebiniz WhatsApp üzerinden iletilmek üzere hazırlandı. Lütfen açılan pencerede gönderin.', 'success');
            this.reset();
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Teklif Talebi Gönder';
        });

        // --- Smooth scroll for anchor links ---
        document.querySelectorAll('a[href^="#"]').forEach(a => {
            a.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (href === '#') return;
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
