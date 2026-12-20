/**
 * Motion, GPU scroll progress, subtle hero & showcase parallax,
 * live system telemetry, and desktop-only architectural cursor reticle.
 * Respects prefers-reduced-motion and degrades gracefully without JS.
 */

const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isFinePointer = () =>
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export function initHeroEntrance() {
    const hero = document.querySelector('.hero');
    const blueprint = document.getElementById('hero-blueprint');

    if (prefersReducedMotion()) {
        hero?.classList.add('is-ready');
        blueprint?.classList.add('is-visible');
        return;
    }

    requestAnimationFrame(() => {
        hero?.classList.add('is-ready');
        setTimeout(() => {
            blueprint?.classList.add('is-visible');
        }, 180);
    });
}

let sharedRevealObserver = null;

export function observeScrollReveals(nodeList) {
    const targets = Array.from(nodeList || []);
    if (!targets.length) return;

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
        targets.forEach((el) => el.classList.add('is-visible'));
        return;
    }

    if (!sharedRevealObserver) {
        sharedRevealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        sharedRevealObserver.unobserve(entry.target);
                    }
                });
            },
            { rootMargin: '0px 0px -48px 0px', threshold: 0.08 }
        );
    }

    targets.forEach((el) => {
        if (!el.classList.contains('is-visible')) {
            sharedRevealObserver.observe(el);
        }
    });
}

export function initScrollReveals() {
    observeScrollReveals(document.querySelectorAll('.reveal-on-scroll'));
}

export function initScrollEffects() {
    const header = document.getElementById('site-header');
    const progressBar = document.getElementById('scroll-progress');
    const heroGrid = document.getElementById('hero-grid-bg');
    const reduced = prefersReducedMotion();

    let ticking = false;

    const update = () => {
        const scrollY = window.scrollY || window.pageYOffset;
        const vh = window.innerHeight || 1;

        if (header) {
            header.classList.toggle('scrolled', scrollY > 24);
        }

        if (progressBar) {
            const docHeight = document.documentElement.scrollHeight - vh;
            const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
            progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
        }

        if (heroGrid && !reduced && scrollY < vh * 1.2) {
            heroGrid.style.transform = `translate3d(0, ${(scrollY * 0.14).toFixed(1)}px, 0)`;
        }

        // Subtle vertical parallax on showcase project imagery
        if (!reduced) {
            const parallaxImgs = document.querySelectorAll('[data-parallax]');
            parallaxImgs.forEach((img) => {
                const frame = img.parentElement;
                if (!frame) return;
                const rect = frame.getBoundingClientRect();
                if (rect.bottom < -120 || rect.top > vh + 120) return;
                const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
                const shift = Math.max(-20, Math.min(20, progress * -26));
                img.style.setProperty('--parallax-y', `${shift.toFixed(1)}px`);
            });
        }

        ticking = false;
    };

    window.addEventListener(
        'scroll',
        () => {
            if (!ticking) {
                requestAnimationFrame(update);
                ticking = true;
            }
        },
        { passive: true }
    );

    window.addEventListener('resize', update, { passive: true });
    update();
}

export function initLiveClock() {
    const clockEl = document.getElementById('live-clock');
    const mobileClockEl = document.getElementById('mobile-clock');
    if (!clockEl && !mobileClockEl) return;

    const updateClock = () => {
        const formatted = new Date().toLocaleTimeString('en-GB', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        if (clockEl) clockEl.textContent = formatted;
        if (mobileClockEl) mobileClockEl.textContent = formatted;
    };

    updateClock();
    setInterval(updateClock, 1000);
}

export function initPointerSystems() {
    if (!isFinePointer()) return;

    const reticle = document.getElementById('cursor-reticle');
    const labelEl = document.getElementById('cursor-label');
    const coordsEl = document.getElementById('cursor-coords');
    const reduced = prefersReducedMotion();

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let hasMoved = false;
    let rafId = null;

    const tick = () => {
        curX += (mouseX - curX) * 0.18;
        curY += (mouseY - curY) * 0.18;

        if (reticle && !reduced) {
            reticle.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
        }

        rafId = requestAnimationFrame(tick);
    };

    document.addEventListener(
        'pointermove',
        (e) => {
            if (e.pointerType !== 'mouse') return;
            mouseX = e.clientX;
            mouseY = e.clientY;

            if (!hasMoved) {
                hasMoved = true;
                curX = mouseX;
                curY = mouseY;
                if (reticle && !reduced) reticle.classList.add('is-active');
                if (!rafId) rafId = requestAnimationFrame(tick);
            }

            if (coordsEl) {
                const x = String(Math.round(e.clientX)).padStart(4, '0');
                const y = String(Math.round(e.clientY)).padStart(4, '0');
                coordsEl.textContent = `XY / ${x} : ${y}`;
            }

            if (reticle && !reduced) {
                const target = e.target;
                if (target.closest('input, textarea, select, iframe')) {
                    reticle.classList.add('is-hidden');
                    return;
                }
                reticle.classList.remove('is-hidden');

                const labeled = target.closest('[data-cursor]');
                const interactive = target.closest('a, button');

                if (labeled) {
                    if (labelEl) labelEl.textContent = labeled.dataset.cursor;
                    reticle.classList.add('is-labeled');
                    reticle.classList.remove('is-hover');
                } else if (interactive) {
                    reticle.classList.add('is-hover');
                    reticle.classList.remove('is-labeled');
                } else {
                    reticle.classList.remove('is-hover', 'is-labeled');
                }
            }
        },
        { passive: true }
    );

    document.addEventListener('pointerleave', () => {
        reticle?.classList.remove('is-active');
    });
}
