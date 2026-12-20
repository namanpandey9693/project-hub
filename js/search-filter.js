import { projects } from './projects-data.js';

/**
 * Parse a project's category string into normalized individual domains.
 * e.g. "Web / Portfolio" -> ["Web", "Portfolio"]
 */
export function parseCategories(categoryString = '') {
    return categoryString
        .split(/[/,|]+/)
        .map((part) => part.trim())
        .filter(Boolean);
}

/**
 * Enrich projects with their stable archive index (0-based) and parsed domains.
 */
export function getIndexedProjects() {
    return projects.map((project, idx) => ({
        ...project,
        archiveIndex: idx,
        domains: parseCategories(project.category),
        status: project.status || (project.url ? 'LIVE' : 'ARCHIVED'),
        liveEmbed: project.liveEmbed !== false
    }));
}

/**
 * Compute real archive statistics directly from js/projects-data.js.
 */
export function getArchiveStats() {
    const indexed = getIndexedProjects();
    const domainSet = new Set();
    const techSet = new Set();

    indexed.forEach((project) => {
        project.domains.forEach((d) => domainSet.add(d.toLowerCase()));
        (project.technologies || []).forEach((t) => techSet.add(t.toLowerCase()));
    });

    return {
        totalProjects: indexed.length,
        totalDomains: domainSet.size,
        totalTechnologies: techSet.size
    };
}

/**
 * Return dynamic category tabs built from actual project data with exact counts.
 */
export function getCategoryTabs() {
    const indexed = getIndexedProjects();
    const seen = new Set(['all']);
    const ordered = ['All'];

    indexed.forEach((project) => {
        project.domains.forEach((domain) => {
            const key = domain.toLowerCase();
            if (!seen.has(key)) {
                seen.add(key);
                ordered.push(domain);
            }
        });
    });

    return ordered.map((category) => {
        const count =
            category === 'All'
                ? indexed.length
                : indexed.filter((p) =>
                      p.domains.some((d) => d.toLowerCase() === category.toLowerCase())
                  ).length;

        return { label: category, count };
    });
}

/**
 * Filter and sort indexed projects across title, description, category, and tech stack.
 */
export function filterProjects(query = '', category = 'All', sortBy = 'index-asc') {
    const normalizedQuery = query.trim().toLowerCase();
    const normalizedCategory = category.toLowerCase();

    const filtered = getIndexedProjects().filter((project) => {
        const matchesCategory =
            normalizedCategory === 'all' ||
            project.domains.some((d) => d.toLowerCase() === normalizedCategory);

        if (!matchesCategory) return false;
        if (!normalizedQuery) return true;

        const searchable = [
            project.name,
            project.description,
            project.category,
            project.id,
            ...(project.technologies || [])
        ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

        return searchable.includes(normalizedQuery);
    });

    return sortProjects(filtered, sortBy);
}

export function sortProjects(list, sortBy = 'index-asc') {
    const sorted = [...list];
    switch (sortBy) {
        case 'name-asc':
            sorted.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'name-desc':
            sorted.sort((a, b) => b.name.localeCompare(a.name));
            break;
        case 'index-asc':
        default:
            sorted.sort((a, b) => a.archiveIndex - b.archiveIndex);
            break;
    }
    return sorted;
}

/**
 * Debounce helper to prevent excessive filtering while typing.
 */
export function debounce(func, wait = 160) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
