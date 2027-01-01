/**
 * animations.js: Premium interaction engine for Malory's author website
 *
 * Features:
 *   1. Scroll-triggered reveal animations (staggered fade + slide)
 *   2. Reactive starfield background (stars scatter from cursor)
 *   4. Magnetic hover on CTA buttons
 *   5. Interactive book cover spotlight (light follows cursor)
 *   6. Scroll-triggered heading text reveal with brass shimmer
 *   7. Book cover image loading shimmer placeholders
 *
 * All animations respect prefers-reduced-motion.
 * Touch devices get a clean, static experience.
 *
 * Usage: <script src="animations.js" defer></script>
 */

(function () {
    'use strict';

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    let mouseX = -1000, mouseY = -1000;

    // Track mouse globally for multiple features
    if (!isTouch) {
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });
    }

    /* =========================================
       1. SCROLL-TRIGGERED REVEAL ANIMATIONS
       ========================================= */
    document.addEventListener('DOMContentLoaded', () => {
        if (motionQuery.matches) return;

        const ANIMATED_SELECTORS = [
            'main h2',
            'main h3',
            '.book-container',
            '.series-book-card',
            '.static-card',
            '.review-card',
            '.series-promo-box',
            '.continuity-box',
            '.about-container',
            '.award-callout',
            '.social-proof-subheading',
            '.guide-card',
            '.publisher-strip',
            '.review-aggregate'
        ].join(', ');

        const elements = document.querySelectorAll(ANIMATED_SELECTORS);
        if (!elements.length) return;

        elements.forEach(el => el.classList.add('reveal'));

        const observer = new IntersectionObserver((entries) => {
            const visible = entries
                .filter(e => e.isIntersecting)
                .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

            visible.forEach((entry, i) => {
                const delay = Math.min(i * 50, 200);
                setTimeout(() => entry.target.classList.add('visible'), delay);
                observer.unobserve(entry.target);
            });
        }, {
            threshold: 0.07,
            rootMargin: '0px 0px 0px 0px'
        });

        elements.forEach(el => observer.observe(el));

        motionQuery.addEventListener('change', (e) => {
            if (e.matches) {
                document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
                    el.classList.add('visible');
                    observer.unobserve(el);
                });
            }
        });
    });

    /* =========================================
       2. REACTIVE STARFIELD
       ========================================= */
    (function () {
        if (motionQuery.matches) return;

        const canvas = document.createElement('canvas');
        canvas.id = 'starfield';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.prepend(canvas);

        const ctx = canvas.getContext('2d');
        let w, h, stars, raf;
        const STAR_COUNT = 80;
        const MAX_SPEED = 0.15;
        const SCATTER_RADIUS = 120;
        const SCATTER_FORCE = 0.8;

        function resize() {
            w = canvas.width = window.innerWidth;
            h = canvas.height = window.innerHeight;
        }

        function createStars() {
            stars = [];
            for (let i = 0; i < STAR_COUNT; i++) {
                const x = Math.random() * w;
                const y = Math.random() * h;
                stars.push({
                    x, y,
                    homeX: x, homeY: y,
                    r: Math.random() * 1.2 + 0.3,
                    dx: (Math.random() - 0.5) * MAX_SPEED,
                    dy: (Math.random() - 0.5) * MAX_SPEED,
                    alpha: Math.random() * 0.6 + 0.2
                });
            }
        }

        function draw() {
            ctx.clearRect(0, 0, w, h);

            // Get cursor position in viewport (starfield is position:fixed)
            const cx = mouseX;
            const cy = mouseY;

            for (const s of stars) {
                // Normal drift
                s.homeX += s.dx;
                s.homeY += s.dy;
                if (s.homeX < 0) s.homeX = w;
                if (s.homeX > w) s.homeX = 0;
                if (s.homeY < 0) s.homeY = h;
                if (s.homeY > h) s.homeY = 0;

                // Scatter from cursor
                let targetX = s.homeX;
                let targetY = s.homeY;

                if (cx > 0 && cy > 0) {
                    const ddx = s.homeX - cx;
                    const ddy = s.homeY - cy;
                    const dist = Math.sqrt(ddx * ddx + ddy * ddy);
                    if (dist < SCATTER_RADIUS && dist > 0) {
                        const force = (1 - dist / SCATTER_RADIUS) * SCATTER_FORCE;
                        targetX = s.homeX + (ddx / dist) * force * 60;
                        targetY = s.homeY + (ddy / dist) * force * 60;
                    }
                }

                // Smooth lerp toward target
                s.x += (targetX - s.x) * 0.08;
                s.y += (targetY - s.y) * 0.08;

                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(201, 168, 90, ' + s.alpha + ')';
                ctx.fill();
            }
            if (!starfieldIdle) raf = requestAnimationFrame(draw);
            else raf = null;
        }

        // Pause starfield when tab is hidden or idle for 2s
        let starfieldIdle = false;
        let starfieldIdleTimer = null;

        resize();
        createStars();
        draw();

        function resetStarfieldIdle() {
            starfieldIdle = false;
            clearTimeout(starfieldIdleTimer);
            starfieldIdleTimer = setTimeout(() => {
                starfieldIdle = true;
            }, 2000);
            if (!raf) draw(); // Restart if paused
        }

        document.addEventListener('mousemove', resetStarfieldIdle);
        document.addEventListener('scroll', resetStarfieldIdle);
        resetStarfieldIdle();

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) { cancelAnimationFrame(raf); raf = null; }
            else if (!starfieldIdle) draw();
        });

        window.addEventListener('resize', resize);

        motionQuery.addEventListener('change', (e) => {
            if (e.matches) { cancelAnimationFrame(raf); canvas.remove(); }
        });
    })();


    /* =========================================
       4. MAGNETIC HOVER ON CTA BUTTONS
       ========================================= */
    (function () {
        if (motionQuery.matches || isTouch) return;

        document.addEventListener('DOMContentLoaded', () => {
            const magnetTargets = document.querySelectorAll('.buy-button, .guide-btn, .btn-pulse');

            magnetTargets.forEach(btn => {
                btn.addEventListener('mousemove', (e) => {
                    const rect = btn.getBoundingClientRect();
                    const bx = rect.left + rect.width / 2;
                    const by = rect.top + rect.height / 2;
                    const dx = (e.clientX - bx) * 0.2;
                    const dy = (e.clientY - by) * 0.2;
                    btn.style.transform = `translate(${dx}px, ${dy}px)`;
                });

                btn.addEventListener('mouseleave', () => {
                    btn.style.transform = '';
                    btn.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)';
                    setTimeout(() => { btn.style.transition = ''; }, 400);
                });
            });
        });
    })();

    /* =========================================
       5. INTERACTIVE BOOK COVER SPOTLIGHT
       ========================================= */
    (function () {
        if (motionQuery.matches || isTouch) return;

        // Inject spotlight CSS
        const style = document.createElement('style');
        style.textContent = `
            .series-book-card img, .book-cover, .series-book-card picture {
                position: relative;
            }
            .spotlight-wrap picture {
                display: block;
            }
            .spotlight-wrap {
                position: relative;
                display: inline-block;
                overflow: hidden;
                border-radius: 4px;
            }
            .spotlight-wrap::after {
                content: '';
                position: absolute;
                top: 0; left: 0; right: 0; bottom: 0;
                background: radial-gradient(circle 120px at var(--spot-x, 50%) var(--spot-y, 50%),
                    rgba(255, 255, 255, 0.12) 0%,
                    rgba(255, 255, 255, 0.04) 40%,
                    transparent 70%);
                pointer-events: none;
                opacity: 0;
                transition: opacity 0.3s ease;
                z-index: 2;
            }
            .spotlight-wrap:hover::after {
                opacity: 1;
            }
        `;
        document.head.appendChild(style);

        document.addEventListener('DOMContentLoaded', () => {
            // Wrap each book cover image in a spotlight container
            document.querySelectorAll('.series-book-card img, .book-cover').forEach(img => {
                // A <source> only applies to an <img> that is a DIRECT child of
                // <picture>. Slipping this div in between silently killed every
                // WebP on the site, so wrap the <picture> itself where there is one.
                const target = (img.parentElement && img.parentElement.tagName === 'PICTURE')
                    ? img.parentElement
                    : img;
                // Don't wrap if already wrapped
                if (target.parentElement && target.parentElement.classList.contains('spotlight-wrap')) return;
                const wrap = document.createElement('div');
                wrap.className = 'spotlight-wrap';
                target.parentNode.insertBefore(wrap, target);
                wrap.appendChild(target);

                wrap.addEventListener('mousemove', (e) => {
                    const rect = wrap.getBoundingClientRect();
                    const x = ((e.clientX - rect.left) / rect.width) * 100;
                    const y = ((e.clientY - rect.top) / rect.height) * 100;
                    wrap.style.setProperty('--spot-x', x + '%');
                    wrap.style.setProperty('--spot-y', y + '%');
                });
            });
        });
    })();

    /* =========================================
       6. SCROLL-TRIGGERED HEADING REVEAL
       ========================================= */
    /* Series headings get a simple, reliable fade-up: no per-character tricks. */

    /* =========================================
       7. BOOK COVER IMAGE LOADING SHIMMER
       ========================================= */
    (function () {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes shimmer-load {
                0%   { background-position: -200% 0; }
                100% { background-position: 200% 0; }
            }
            .img-shimmer {
                background: linear-gradient(90deg,
                    rgba(26, 30, 36, 1) 25%,
                    rgba(50, 54, 60, 1) 50%,
                    rgba(26, 30, 36, 1) 75%);
                background-size: 200% 100%;
                animation: shimmer-load 1.5s infinite;
                min-height: 375px;
                border-radius: 4px;
            }
            .img-shimmer.loaded {
                animation: none;
                background: none;
                min-height: auto;
            }
        `;
        document.head.appendChild(style);

        document.addEventListener('DOMContentLoaded', () => {
            document.querySelectorAll('.series-book-card img[loading="lazy"], .book-cover[loading="lazy"]').forEach(img => {
                if (img.complete) return; // Already loaded from cache
                img.classList.add('img-shimmer');
                img.addEventListener('load', () => {
                    img.classList.add('loaded');
                    setTimeout(() => img.classList.remove('img-shimmer', 'loaded'), 500);
                }, { once: true });
            });
        });
    })();

    /* =========================================
       8. COLLAPSIBLE MOBILE NAVIGATION
       ========================================= */
    (function () {
        function initMobileNav() {
            const header = document.querySelector('header');
            if (!header) return;
            const nav = header.querySelector('nav');
            if (!nav || header.querySelector('.nav-toggle')) return;

            if (!nav.id) nav.id = 'site-primary-nav';
            header.classList.add('has-mobile-nav');

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'nav-toggle';
            btn.setAttribute('aria-label', 'Open menu');
            btn.setAttribute('aria-expanded', 'false');
            btn.setAttribute('aria-controls', nav.id);
            btn.textContent = '☰';

            const logo = header.querySelector('.logo-link');
            if (logo && logo.nextSibling) {
                header.insertBefore(btn, logo.nextSibling);
            } else {
                header.appendChild(btn);
            }

            function setOpen(open) {
                header.classList.toggle('nav-open', open);
                btn.setAttribute('aria-expanded', open ? 'true' : 'false');
                btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
                btn.textContent = open ? '✕' : '☰';
            }

            btn.addEventListener('click', () => {
                setOpen(!header.classList.contains('nav-open'));
            });

            nav.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => setOpen(false));
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && header.classList.contains('nav-open')) {
                    setOpen(false);
                    btn.focus();
                }
            });

            window.addEventListener('resize', () => {
                if (window.innerWidth > 680 && header.classList.contains('nav-open')) {
                    setOpen(false);
                }
            });
        }

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initMobileNav);
        } else {
            initMobileNav();
        }
    })();

    // Clean conversion-intent event tracking (respects Consent Mode via gtag)
    document.addEventListener('click', (e) => {
        if (typeof window.gtag !== 'function') return;
        const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (!a) return;
        const rawHref = a.getAttribute('href') || '';
        const href = rawHref.toLowerCase();
        const landing = window.location.pathname;
        let eventName = null;
        if (href.endsWith('.pdf') || (landing.includes('schools') && /extract|classroom|discussion|card/.test(href))) {
            eventName = 'school_resource_download';
        } else if (href.includes('links.maloryauthor.com/crude') || href.includes('bookfunnel.com') || href.includes('#newsletter') || href.includes('mailerlite')) {
            eventName = 'newsletter_signup_start';
        } else if (href.includes('amazon.') || href.includes('audible.') || href.includes('books2read.com')) {
            eventName = 'book_retailer_click';
        } else if (/sample|first-chapter|chapter-1|read-now/.test(href)) {
            eventName = 'sample_click';
        }
        if (eventName) {
            window.gtag('event', eventName, {
                landing_page: landing,
                link_url: a.href,
                link_text: (a.textContent || '').trim().slice(0, 80)
            });
        }
    }, true);

})();
