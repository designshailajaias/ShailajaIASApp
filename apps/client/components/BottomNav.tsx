'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isWorkspaceChromeHidden } from '@/lib/chrome';

const NAV_ITEMS = [
    {
        href: '/courses',
        label: 'Courses',
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
        ),
    },
    {
        href: '/mentorship',
        label: 'Mentorship',
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
        ),
    },
    {
        href: '/current-affairs',
        label: 'CA',
        matchPaths: ['/current-affairs', '/daily-prelims', '/daily-mains', '/daily-quiz', '/magazines', '/burning-issues', '/topics'],
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
                <path d="M18 14h-8M15 18h-5" />
            </svg>
        ),
    },
    {
        href: '/tests',
        label: 'Tests',
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
        ),
    },
    {
        href: '/resources',
        label: 'Resources',
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
            </svg>
        ),
    },
];

export default function BottomNav() {
    const pathname = usePathname();

    // Don't show on admin, mentor, or full-screen course/study-book Study Mode pages
    if (isWorkspaceChromeHidden(pathname)) return null;

    return (
        <nav
            aria-label="Bottom"
            className="fixed bottom-0 left-0 right-0 bg-white border-t border-subtle md:hidden z-50 safe-area-bottom"
        >
            <div className="grid grid-cols-5 h-16">
                {NAV_ITEMS.map((item) => {
                    const isActive =
                        pathname === item.href ||
                        pathname?.startsWith(item.href + '/') ||
                        item.matchPaths?.some((p) => pathname === p || pathname?.startsWith(p + '/'));

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium no-underline transition-colors ${
                                isActive ? 'text-brand-amber font-semibold' : 'text-ink-muted hover:text-brand-navy'
                            }`}
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
