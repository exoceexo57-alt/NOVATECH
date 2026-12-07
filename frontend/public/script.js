/* =========================================================
   NOVATECH BUSINESS — Site JavaScript
   ========================================================= */

(function () {
    'use strict';

    // ---------- Current year ----------
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // ---------- Header scroll effect ----------
    const header = document.getElementById('header');
    const backToTop = document.getElementById('backToTop');

    function onScroll() {
        const y = window.scrollY;
        if (header) header.classList.toggle('scrolled', y > 10);
        if (backToTop) backToTop.classList.toggle('visible', y > 400);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ---------- Mobile menu ----------
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');

    function toggleMenu(force) {
        const willOpen = typeof force === 'boolean' ? force : !mobileMenu.classList.contains('open');
        mobileMenu.classList.toggle('open', willOpen);
        mobileMenu.setAttribute('aria-hidden', String(!willOpen));
        menuToggle.setAttribute('aria-expanded', String(willOpen));
        const icon = menuToggle.querySelector('.material-symbols-rounded');
        if (icon) icon.textContent = willOpen ? 'close' : 'menu';
    }

    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener('click', () => toggleMenu());
        // Close menu when a link is clicked
        mobileMenu.querySelectorAll('a').forEach((a) => {
            a.addEventListener('click', () => toggleMenu(false));
        });
        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!mobileMenu.classList.contains('open')) return;
            if (!mobileMenu.contains(e.target) && !menuToggle.contains(e.target)) {
                toggleMenu(false);
            }
        });
        // Close on Esc
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileMenu.classList.contains('open')) toggleMenu(false);
        });
    }

    // ---------- Smooth scroll for in-page anchors (header-offset aware) ----------
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            const top = target.getBoundingClientRect().top + window.scrollY - 80;
            window.scrollTo({ top, behavior: 'smooth' });
        });
    });

    // ---------- Fiction banner close ----------
    window.closeBanner = function () {
        const banner = document.getElementById('fictionBanner');
        if (banner) {
            banner.style.transition = 'opacity 0.3s ease, max-height 0.4s ease, padding 0.4s ease';
            banner.style.opacity = '0';
            banner.style.maxHeight = '0';
            banner.style.padding = '0';
            banner.style.overflow = 'hidden';
            setTimeout(() => { banner.style.display = 'none'; }, 400);
        }
    };

    // ---------- Reveal on scroll (IntersectionObserver) ----------
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && reveals.length) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach((el) => observer.observe(el));
    } else {
        reveals.forEach((el) => el.classList.add('visible'));
    }

    // ---------- Count-up for hero stats ----------
    const counters = document.querySelectorAll('.stat-num[data-count]');
    let countersAnimated = false;
    function runCounters() {
        if (countersAnimated) return;
        countersAnimated = true;
        counters.forEach((counter) => {
            const target = parseInt(counter.getAttribute('data-count'), 10) || 0;
            const duration = 1600;
            const start = performance.now();
            function tick(now) {
                const t = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - t, 3);
                counter.textContent = Math.round(eased * target);
                if (t < 1) requestAnimationFrame(tick);
                else counter.textContent = String(target);
            }
            requestAnimationFrame(tick);
        });
    }
    if ('IntersectionObserver' in window && counters.length) {
        const statObs = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    runCounters();
                    statObs.disconnect();
                }
            });
        }, { threshold: 0.4 });
        statObs.observe(counters[0]);
    } else {
        runCounters();
    }

    // ---------- Contact form validation ----------
    const form = document.getElementById('contactForm');
    const successMsg = document.getElementById('formSuccess');
    const submitBtn = document.getElementById('submitBtn');

    function showError(field, message) {
        const input = form.querySelector('[name="' + field + '"]');
        const err = form.querySelector('.form-error[data-for="' + field + '"]');
        if (input) input.classList.add('error');
        if (err) err.textContent = message;
    }
    function clearError(field) {
        const input = form.querySelector('[name="' + field + '"]');
        const err = form.querySelector('.form-error[data-for="' + field + '"]');
        if (input) input.classList.remove('error');
        if (err) err.textContent = '';
    }
    function clearAllErrors() {
        form.querySelectorAll('.form-error').forEach((el) => (el.textContent = ''));
        form.querySelectorAll('.error').forEach((el) => el.classList.remove('error'));
    }

    function validateEmail(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    }
    function validatePhone(value) {
        if (!value) return true;
        const digits = value.replace(/[^\d]/g, '');
        return digits.length >= 8 && digits.length <= 15;
    }

    if (form) {
        // Live clearing on input
        form.querySelectorAll('input, textarea, select').forEach((el) => {
            el.addEventListener('input', () => clearError(el.name));
            el.addEventListener('change', () => clearError(el.name));
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            clearAllErrors();
            if (successMsg) successMsg.hidden = true;

            const data = {
                name: form.name.value.trim(),
                email: form.email.value.trim(),
                company: form.company.value.trim(),
                phone: form.phone.value.trim(),
                subject: form.subject.value,
                message: form.message.value.trim(),
                consent: form.consent.checked
            };

            let hasError = false;

            if (!data.name || data.name.length < 2) {
                showError('name', 'Veuillez renseigner votre nom complet.');
                hasError = true;
            }
            if (!data.email) {
                showError('email', 'Veuillez renseigner votre adresse email.');
                hasError = true;
            } else if (!validateEmail(data.email)) {
                showError('email', 'Format d\u2019email invalide.');
                hasError = true;
            }
            if (!validatePhone(data.phone)) {
                showError('phone', 'Num\u00e9ro de t\u00e9l\u00e9phone invalide.');
                hasError = true;
            }
            if (!data.subject) {
                showError('subject', 'Veuillez s\u00e9lectionner un sujet.');
                hasError = true;
            }
            if (!data.message || data.message.length < 10) {
                showError('message', 'Votre message doit contenir au moins 10 caract\u00e8res.');
                hasError = true;
            }
            if (!data.consent) {
                showError('consent', 'Vous devez accepter la politique pour continuer.');
                hasError = true;
            }

            if (hasError) {
                // Focus first error
                const firstErr = form.querySelector('.error');
                if (firstErr && typeof firstErr.focus === 'function') {
                    firstErr.focus();
                    firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                return;
            }

            // Simulate async send (no backend by design)
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span class="material-symbols-rounded">progress_activity</span> Envoi en cours...';
            }

            setTimeout(() => {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<span class="material-symbols-rounded">send</span> Envoyer le message';
                }
                if (successMsg) {
                    successMsg.hidden = false;
                    successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                form.reset();

                // Auto-hide success after a while
                setTimeout(() => {
                    if (successMsg) successMsg.hidden = true;
                }, 8000);
            }, 900);
        });
    }

    // ---------- Keep active nav link highlighted on scroll ----------
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav a[href^="#"]');
    if ('IntersectionObserver' in window && sections.length && navLinks.length) {
        const map = new Map();
        navLinks.forEach((a) => map.set(a.getAttribute('href').slice(1), a));

        const secObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const id = entry.target.getAttribute('id');
                const link = map.get(id);
                if (!link) return;
                if (entry.isIntersecting) {
                    navLinks.forEach((l) => l.classList.remove('active'));
                    link.classList.add('active');
                }
            });
        }, { threshold: 0.3, rootMargin: '-80px 0px -50% 0px' });
        sections.forEach((s) => secObserver.observe(s));
    }
})();
