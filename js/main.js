import { getIndexedProjects } from './search-filter.js';
import {
    renderHeroIndexStrip,
    renderFooterProjectLinks,
    renderShowcase,
    renderDrawerContent
} from './render.js';
import {
    initHeroEntrance,
    initScrollReveals,
    observeScrollReveals,
    initScrollEffects,
    initLiveClock,
    initPointerSystems
} from './motion.js';

document.addEventListener('DOMContentLoaded', () => {
    let lastFocusedBeforeDrawer = null;

    // DOM Elements
    const heroIndexStrip = document.getElementById('hero-index-strip');
    const footerProjectLinks = document.getElementById('footer-project-links');
    const showcaseList = document.getElementById('showcase-list');
    const showcaseCount = document.getElementById('showcase-count');
    const currentYearEl = document.getElementById('current-year');
    const mobileYearEl = document.getElementById('mobile-year');
    const heroRevYearEl = document.getElementById('hero-rev-year');
    const blueprintNodeCount = document.getElementById('blueprint-node-count');

    // Drawer elements
    const drawerBackdrop = document.getElementById('project-drawer-backdrop');
    const drawerClose = document.getElementById('drawer-close');
    const drawerBody = document.getElementById('drawer-body');
    const drawerIndex = document.getElementById('drawer-index');

    // Theme & navigation elements
    const themeToggle = document.getElementById('theme-toggle');
    const themeLabel = document.getElementById('theme-label');
    const themeColorMeta = document.getElementById('theme-color-meta');
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const copyLinkBtn = document.getElementById('copy-link-btn');
    const copyLinkText = document.getElementById('copy-link-text');
    const toastEl = document.getElementById('toast');

    const allProjects = getIndexedProjects();

    // Year & dynamic project count
    const year = new Date().getFullYear();
    if (currentYearEl) currentYearEl.textContent = year;
    if (mobileYearEl) mobileYearEl.textContent = year;
    if (heroRevYearEl) heroRevYearEl.textContent = year;
    if (showcaseCount) showcaseCount.textContent = String(allProjects.length).padStart(2, '0');
    if (blueprintNodeCount) {
        blueprintNodeCount.textContent = `${String(allProjects.length).padStart(2, '0')} NODES`;
    }

    // Dynamic Hero Jump Strip & Footer Live Archive Links
    renderHeroIndexStrip(allProjects, heroIndexStrip);
    renderFooterProjectLinks(allProjects, footerProjectLinks);

    // Theme toggle persistence
    const syncThemeUI = () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        if (themeLabel) themeLabel.textContent = currentTheme.toUpperCase();
        if (themeColorMeta) {
            themeColorMeta.setAttribute('content', currentTheme === 'light' ? '#F3F1EC' : '#080808');
        }
    };
    syncThemeUI();

    themeToggle?.addEventListener('click', () => {
        const nextTheme =
            document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', nextTheme);
        try {
            localStorage.setItem('ph-theme', nextTheme);
        } catch {
            // Ignore storage errors
        }
        syncThemeUI();
    });

    // Toast notification
    let toastTimer = null;
    const showToast = (message) => {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.hidden = false;
        requestAnimationFrame(() => {
            toastEl.classList.add('is-visible');
        });
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.remove('is-visible');
            setTimeout(() => {
                toastEl.hidden = true;
            }, 260);
        }, 2200);
    };

    // Clipboard copy helper
    const copyToClipboard = async (text, toastMsg = 'COPIED TO CLIPBOARD') => {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
            } else {
                const temp = document.createElement('textarea');
                temp.value = text;
                temp.style.position = 'fixed';
                temp.style.opacity = '0';
                document.body.appendChild(temp);
                temp.select();
                document.execCommand('copy');
                document.body.removeChild(temp);
            }
            showToast(toastMsg);
            return true;
        } catch {
            showToast('UNABLE TO COPY');
            return false;
        }
    };

    // Project Details slide-over drawer
    const openDrawer = (project, triggerEl) => {
        if (!drawerBackdrop) return;
        lastFocusedBeforeDrawer = triggerEl || document.activeElement;
        renderDrawerContent(project, drawerBody, drawerIndex, copyToClipboard);
        drawerBackdrop.hidden = false;
        document.body.classList.add('drawer-open');
        requestAnimationFrame(() => {
            drawerBackdrop.classList.add('is-open');
            drawerClose?.focus();
        });
    };

    const closeDrawer = () => {
        if (!drawerBackdrop || drawerBackdrop.hidden) return;
        drawerBackdrop.classList.remove('is-open');
        document.body.classList.remove('drawer-open');
        setTimeout(() => {
            drawerBackdrop.hidden = true;
            drawerBody.innerHTML = '';
            if (lastFocusedBeforeDrawer && typeof lastFocusedBeforeDrawer.focus === 'function') {
                lastFocusedBeforeDrawer.focus();
            }
        }, 320);
    };

    drawerClose?.addEventListener('click', closeDrawer);
    drawerBackdrop?.addEventListener('click', (e) => {
        if (e.target === drawerBackdrop) closeDrawer();
    });

    // Render Alternating Editorial Showcase
    renderShowcase(allProjects, showcaseList, {
        onInspect: openDrawer,
        onAfterRender: observeScrollReveals
    });

    // Mobile drawer menu
    const setMobileMenuOpen = (isOpen) => {
        if (!mobileMenuToggle || !mobileDrawer) return;
        mobileMenuToggle.setAttribute('aria-expanded', String(isOpen));
        mobileMenuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
        mobileDrawer.classList.toggle('is-open', isOpen);
        mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
        document.body.classList.toggle('menu-open', isOpen);
    };

    mobileMenuToggle?.addEventListener('click', () => {
        const expanded = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
        setMobileMenuOpen(!expanded);
    });

    mobileDrawer?.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setMobileMenuOpen(false));
    });

    // Active section navigation spy
    const navLinks = document.querySelectorAll('.site-nav .nav-link');
    const sections = document.querySelectorAll('main > section[id]');
    if ('IntersectionObserver' in window && sections.length && navLinks.length) {
        const spy = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = entry.target.id;
                        navLinks.forEach((link) => {
                            link.classList.toggle('active', link.dataset.section === id);
                        });
                    }
                });
            },
            { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
        );
        sections.forEach((section) => spy.observe(section));
    }

    // Capabilities accordion
    const capabilityRows = document.querySelectorAll('.capability-row');
    capabilityRows.forEach((row) => {
        const trigger = row.querySelector('.capability-trigger');
        trigger?.addEventListener('click', () => {
            const isExpanded = row.dataset.expanded === 'true';
            capabilityRows.forEach((other) => {
                other.dataset.expanded = 'false';
                other.querySelector('.capability-trigger')?.setAttribute('aria-expanded', 'false');
            });
            if (!isExpanded) {
                row.dataset.expanded = 'true';
                trigger.setAttribute('aria-expanded', 'true');
            }
        });
    });

    // Copy Archive URL
    copyLinkBtn?.addEventListener('click', async () => {
        const url = copyLinkBtn.dataset.url || window.location.origin;
        const ok = await copyToClipboard(url, 'ARCHIVE URL COPIED');
        if (ok && copyLinkText) {
            const prev = copyLinkText.textContent;
            copyLinkText.textContent = 'URL COPIED ✓';
            setTimeout(() => {
                copyLinkText.textContent = prev;
            }, 2000);
        }
    });

    // Escape key closes drawer or mobile menu
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (drawerBackdrop && !drawerBackdrop.hidden) {
                closeDrawer();
            } else if (mobileDrawer?.classList.contains('is-open')) {
                setMobileMenuOpen(false);
            }
        }
    });

    // Start animations & telemetry
    initPointerSystems();
    initHeroEntrance();
    initScrollReveals();
    initScrollEffects();
    initLiveClock();
});
