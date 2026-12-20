const IMG_FALLBACK_SVG =
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
            <rect width="800" height="800" fill="#101010"/>
            <rect x="24" y="24" width="752" height="752" fill="none" stroke="#292929"/>
            <text x="50%" y="50%" font-family="monospace" font-size="16" fill="#858585" text-anchor="middle" dominant-baseline="middle" letter-spacing="3">PREVIEW UNAVAILABLE</text>
        </svg>`
    );

function escapeHtml(value = '') {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function formatIndex(idx, digits = 3) {
    return String(idx + 1).padStart(digits, '0');
}

function safeUrl(url = '') {
    try {
        const parsed = new URL(url, window.location.origin);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            return parsed.href;
        }
    } catch {
        // Invalid URL ignored
    }
    return '#';
}

function getDisplayHost(url = '') {
    try {
        return new URL(url).host;
    } catch {
        return url;
    }
}

/**
 * Populate hero quick-jump index strip from real project data.
 */
export function renderHeroIndexStrip(projects, container) {
    if (!container) return;
    container.innerHTML = '';

    const fragment = document.createDocumentFragment();
    projects.forEach((project) => {
        const idxStr = formatIndex(project.archiveIndex, 3);
        const link = document.createElement('a');
        link.href = `#project-${project.id}`;
        link.className = 'hero-index-link';
        link.dataset.cursor = 'JUMP';
        link.innerHTML = `
            <span class="hero-idx-num">${idxStr}</span>
            <span class="hero-idx-sep">/</span>
            <span class="hero-idx-name">${escapeHtml(project.name.toUpperCase())}</span>
        `;
        fragment.appendChild(link);
    });

    container.appendChild(fragment);
}

/**
 * Populate footer live archive links from real project data.
 */
export function renderFooterProjectLinks(projects, container) {
    if (!container) return;
    container.innerHTML = '';

    const fragment = document.createDocumentFragment();
    projects.forEach((project) => {
        const idxStr = formatIndex(project.archiveIndex, 3);
        const li = document.createElement('li');
        li.innerHTML = `
            <a href="${escapeHtml(safeUrl(project.url))}" target="_blank" rel="noopener noreferrer">
                <span class="footer-proj-idx mono">${idxStr}</span>
                <span>${escapeHtml(project.name)}</span>
                <span aria-hidden="true">↗</span>
            </a>
        `;
        fragment.appendChild(li);
    });

    container.appendChild(fragment);
}

/**
 * Render alternating editorial Selected Projects showcase.
 * Project 001: Image left, info right
 * Project 002: Info left, image right
 * Project 003: Image left, info right
 */
export function renderShowcase(projects, container, { onInspect, onAfterRender } = {}) {
    if (!container) return;
    container.innerHTML = '';

    const fragment = document.createDocumentFragment();

    projects.forEach((project, idx) => {
        const isReversed = idx % 2 === 1;
        const idxStr = formatIndex(project.archiveIndex, 3);
        const liveUrl = escapeHtml(safeUrl(project.url));
        const host = escapeHtml(getDisplayHost(project.url));
        const techHtml = (project.technologies || [])
            .map((tech) => `<span class="tech-chip">${escapeHtml(tech)}</span>`)
            .join('');

        const article = document.createElement('article');
        article.className = `showcase-item reveal-on-scroll${isReversed ? ' is-reversed' : ''}`;
        article.id = `project-${project.id}`;
        article.dataset.id = project.id;

        article.innerHTML = `
            <div class="showcase-connector mono" aria-hidden="true">
                <span class="connector-num">${idxStr}</span>
                <span class="connector-line"></span>
                <span class="connector-status">
                    <span class="status-dot"></span>
                    <span>${escapeHtml(project.status.toUpperCase())}</span>
                </span>
            </div>

            <div class="showcase-grid">
                <a
                    href="${liveUrl}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="showcase-visual"
                    aria-label="Open ${escapeHtml(project.name)} live website"
                    data-cursor="OPEN"
                >
                    <span class="corner-tick tl"></span>
                    <span class="corner-tick tr"></span>
                    <span class="corner-tick bl"></span>
                    <span class="corner-tick br"></span>
                    <div class="showcase-visual-frame">
                        <img
                            src="${escapeHtml(project.image)}"
                            alt="${escapeHtml(project.name)} visual preview"
                            class="showcase-image"
                            data-parallax
                            loading="${idx === 0 ? 'eager' : 'lazy'}"
                        >
                    </div>
                    <div class="showcase-visual-bar mono">
                        <span>${idxStr} / ${host}</span>
                        <span class="visual-bar-arrow" aria-hidden="true">↗</span>
                    </div>
                </a>

                <div class="showcase-info">
                    <div class="showcase-index-row mono stagger-1">
                        <span class="showcase-number">${idxStr}</span>
                        <span class="showcase-cat">${escapeHtml(project.category.toUpperCase())}</span>
                    </div>

                    <h3 class="showcase-title stagger-2">
                        <a href="${liveUrl}" target="_blank" rel="noopener noreferrer" class="title-underline-link" data-cursor="OPEN">
                            ${escapeHtml(project.name)}
                        </a>
                    </h3>

                    <p class="showcase-description stagger-3">${escapeHtml(project.description)}</p>

                    <div class="tech-stack-row showcase-tags stagger-3">${techHtml}</div>

                    <div class="showcase-actions stagger-4">
                        <a
                            href="${liveUrl}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="btn-brutal btn-brutal-accent showcase-cta"
                            data-cursor="LAUNCH"
                        >
                            <span>VIEW LIVE PROJECT</span>
                            <svg class="cta-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">
                                <line x1="7" y1="17" x2="17" y2="7"></line>
                                <polyline points="7 7 17 7 17 17"></polyline>
                            </svg>
                        </a>
                        <button
                            type="button"
                            class="link-action js-inspect-btn"
                            data-id="${escapeHtml(project.id)}"
                            data-cursor="DETAILS"
                        >
                            <span>PROJECT DETAILS</span>
                            <span aria-hidden="true">+</span>
                        </button>
                    </div>
                </div>
            </div>
        `;

        const img = article.querySelector('.showcase-image');
        if (img) {
            img.addEventListener(
                'error',
                () => {
                    img.src = IMG_FALLBACK_SVG;
                },
                { once: true }
            );
        }

        const inspectBtn = article.querySelector('.js-inspect-btn');
        if (inspectBtn && onInspect) {
            inspectBtn.addEventListener('click', () => onInspect(project, inspectBtn));
        }

        fragment.appendChild(article);
    });

    container.appendChild(fragment);

    if (typeof onAfterRender === 'function') {
        onAfterRender(container.querySelectorAll('.reveal-on-scroll'));
    }
}

/**
 * Populate Project Details slide-over drawer with verified metadata
 * and an optional live iframe preview with graceful fallback.
 */
export function renderDrawerContent(project, bodyEl, indexEl, onCopyUrl) {
    if (!bodyEl || !indexEl) return;

    const idxStr = formatIndex(project.archiveIndex, 3);
    const liveUrl = escapeHtml(safeUrl(project.url));
    const displayHost = getDisplayHost(project.url);

    indexEl.textContent = `PROJECT DETAILS / ${idxStr}`;

    const techHtml = (project.technologies || [])
        .map((tech) => `<span class="tech-chip">${escapeHtml(tech)}</span>`)
        .join('');

    bodyEl.innerHTML = `
        <div class="drawer-media-wrap">
            <a href="${liveUrl}" target="_blank" rel="noopener noreferrer" class="drawer-media" data-cursor="OPEN" aria-label="Open ${escapeHtml(project.name)} live">
                <img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.name)} visual preview">
                <span class="drawer-media-tag mono">PREVIEW // ${idxStr}</span>
            </a>
            <div class="drawer-live-wrap" id="drawer-live-wrap" hidden>
                <iframe
                    class="drawer-live-iframe"
                    title="Live preview of ${escapeHtml(project.name)}"
                    loading="lazy"
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                    referrerpolicy="no-referrer-when-downgrade"
                ></iframe>
                <p class="drawer-live-fallback mono" id="drawer-live-fallback" hidden>
                    Live embed unavailable or blocked — open the site directly below.
                </p>
            </div>
        </div>

        <h3 class="drawer-title" id="drawer-title">
            <a href="${liveUrl}" target="_blank" rel="noopener noreferrer" class="title-underline-link" data-cursor="OPEN">${escapeHtml(project.name)}</a>
        </h3>
        <p class="drawer-desc">${escapeHtml(project.description)}</p>

        <dl class="drawer-meta-table">
            <div class="drawer-meta-row">
                <dt>PROJECT NUMBER</dt>
                <dd>${idxStr}</dd>
            </div>
            <div class="drawer-meta-row">
                <dt>CATEGORY</dt>
                <dd>${escapeHtml(project.category.toUpperCase())}</dd>
            </div>
            <div class="drawer-meta-row">
                <dt>STATUS</dt>
                <dd class="is-live">● ${escapeHtml(project.status.toUpperCase())}</dd>
            </div>
            <div class="drawer-meta-row">
                <dt>DEPLOYMENT</dt>
                <dd>${escapeHtml(displayHost)}</dd>
            </div>
        </dl>

        <div>
            <span class="footer-label mono">TECHNOLOGIES</span>
            <div class="tech-stack-row" style="margin-bottom:0">${techHtml}</div>
        </div>

        <div class="drawer-actions">
            <a href="${liveUrl}" target="_blank" rel="noopener noreferrer" class="btn-brutal btn-brutal-accent" data-cursor="OPEN">
                <span>VIEW LIVE PROJECT</span>
                <span aria-hidden="true">↗</span>
            </a>
            <button type="button" class="btn-brutal btn-brutal-outline js-drawer-preview-toggle" data-cursor="PREVIEW">
                <span>TRY LIVE PREVIEW</span>
            </button>
            <button type="button" class="btn-brutal btn-brutal-outline js-drawer-copy" data-cursor="COPY">
                <span>COPY URL</span>
            </button>
        </div>
    `;

    const img = bodyEl.querySelector('.drawer-media img');
    if (img) {
        img.addEventListener(
            'error',
            () => {
                img.src = IMG_FALLBACK_SVG;
            },
            { once: true }
        );
    }

    // Optional live preview inside drawer with graceful fallback
    const toggleBtn = bodyEl.querySelector('.js-drawer-preview-toggle');
    const mediaLink = bodyEl.querySelector('.drawer-media');
    const liveWrap = bodyEl.querySelector('#drawer-live-wrap');
    const iframe = bodyEl.querySelector('.drawer-live-iframe');
    const fallbackNote = bodyEl.querySelector('#drawer-live-fallback');

    let showingLive = false;
    let loadTimer = null;
    toggleBtn?.addEventListener('click', () => {
        if (!liveWrap || !iframe || !mediaLink) return;
        showingLive = !showingLive;
        if (showingLive) {
            mediaLink.hidden = true;
            liveWrap.hidden = false;
            if (fallbackNote) fallbackNote.hidden = true;
            toggleBtn.querySelector('span').textContent = 'SHOW THUMBNAIL';
            if (!iframe.getAttribute('src')) {
                let loaded = false;
                iframe.addEventListener(
                    'load',
                    () => {
                        loaded = true;
                        clearTimeout(loadTimer);
                    },
                    { once: true }
                );
                loadTimer = setTimeout(() => {
                    if (!loaded && fallbackNote) fallbackNote.hidden = false;
                }, 8000);
                iframe.src = safeUrl(project.url);
            }
        } else {
            clearTimeout(loadTimer);
            liveWrap.hidden = true;
            mediaLink.hidden = false;
            toggleBtn.querySelector('span').textContent = 'TRY LIVE PREVIEW';
        }
    });

    const copyBtn = bodyEl.querySelector('.js-drawer-copy');
    if (copyBtn && onCopyUrl) {
        copyBtn.addEventListener('click', () => onCopyUrl(project.url, `${project.name} URL copied`));
    }
}
