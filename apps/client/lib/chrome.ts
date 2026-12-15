export const COURSE_BROWSE_PATHS = new Set([
    '/courses',
    '/courses/foundation',
    '/courses/revision',
    '/courses/prelims-marathon',
    '/courses/mains-marathon',
    '/courses/essay',
]);

/**
 * Returns true on full-screen distraction-free workspaces (Admin, Mentor Portal,
 * Unified /study/[bookId] reader, and individual legacy /courses/[id] players).
 */
export function isWorkspaceChromeHidden(pathname: string | null | undefined): boolean {
    if (!pathname) return false;
    if (
        pathname.startsWith('/admin') ||
        pathname === '/mentor' ||
        pathname.startsWith('/mentor/') ||
        pathname.startsWith('/study/')
    ) {
        return true;
    }
    if (pathname.startsWith('/courses/') && !COURSE_BROWSE_PATHS.has(pathname)) {
        return true;
    }
    return false;
}
