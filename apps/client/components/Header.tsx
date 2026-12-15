'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useStudentAuth } from '@/contexts/StudentAuthContext';
import MobileMenuDrawer from '@/components/ui/MobileMenuDrawer';
import { isWorkspaceChromeHidden } from '@/lib/chrome';

const DESKTOP_NAV = [
    { href: '/courses', label: 'Courses' },
    { href: '/mentorship', label: 'Mentorship' },
    { href: '/current-affairs', label: 'Current Affairs' },
    { href: '/tests', label: 'Tests' },
    { href: '/resources', label: 'Resources' },
];

export default function Header() {
    const pathname = usePathname();
    const router = useRouter();
    const { isLoggedIn, user } = useStudentAuth();
    const [menuOpen, setMenuOpen] = useState(false);

    // Don't show on admin, mentor, or full-screen course/study-book Study Mode pages
    if (isWorkspaceChromeHidden(pathname)) return null;

    return (
        <>
            <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-subtle h-[52px] md:h-16">
                <div className="max-w-[1240px] 2k:max-w-[2000px] 4k:max-w-[2400px] mx-auto w-full h-full flex items-center gap-1 md:gap-7 pl-3 pr-1 md:px-6">
                    {/* Brand Logo */}
                    <Link
                        href="/"
                        aria-label="Shailaja IAS home"
                        className="inline-flex items-center gap-2 md:gap-2.5 no-underline flex-1 md:flex-initial shrink-0"
                    >
                        <div className="relative w-[30px] h-[30px] md:w-[38px] md:h-[38px] rounded-full overflow-hidden shrink-0">
                            <Image
                                src="/images/symbol.png"
                                alt=""
                                fill
                                className="object-cover scale-[1.7]"
                                priority
                            />
                        </div>
                        <Image
                            src="/images/name.png"
                            alt="Shailaja IAS"
                            width={118}
                            height={23}
                            className="w-[96px] md:w-[118px] h-auto object-contain"
                            priority
                        />
                    </Link>

                    {/* Desktop Main Nav */}
                    <nav aria-label="Main" className="hidden md:flex items-center gap-6 flex-1">
                        {DESKTOP_NAV.map((item) => {
                            const active = pathname?.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`text-[14px] font-medium no-underline transition-colors ${
                                        active
                                            ? 'text-brand-amber font-semibold'
                                            : 'text-ink-secondary hover:text-brand-amber'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right Utility Actions */}
                    <div className="flex items-center gap-1 md:gap-3">
                        {/* Premium / Mentorship Crown Icon Pill */}
                        <Link
                            href="/mentorship"
                            aria-label="Premium mentorship"
                            title="Premium mentorship"
                            className="w-9 h-9 inline-flex items-center justify-center rounded-full border border-brand-gold-soft bg-brand-gold-bg hover:brightness-95 transition-all"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                                <path
                                    d="M11.56 3.27a.5.5 0 0 1 .88 0l2.95 5.6a1 1 0 0 0 1.52.3l4.27-3.67a.5.5 0 0 1 .8.52l-2.83 10.25a1 1 0 0 1-.96.73H5.81a1 1 0 0 1-.96-.73L2.02 6.02a.5.5 0 0 1 .8-.52l4.27 3.67a1 1 0 0 0 1.52-.3z"
                                    fill="#D29713"
                                />
                                <path d="M5 21h14" stroke="#D29713" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                        </Link>

                        {/* Search */}
                        <button
                            type="button"
                            onClick={() => router.push('/search')}
                            aria-label="Search"
                            className="w-11 h-11 md:w-10 md:h-10 rounded-[10px] bg-transparent md:bg-[#F5F5F5] hover:md:bg-surface-muted text-ink inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                <circle cx="11" cy="11" r="8" />
                                <path d="m21 21-4.3-4.3" />
                            </svg>
                        </button>

                        {/* Desktop Auth / Profile CTA */}
                        <div className="hidden md:flex items-center">
                            {isLoggedIn ? (
                                <Link
                                    href="/profile"
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-brand-navy bg-brand-navy hover:bg-brand-icon text-white text-[14px] font-semibold no-underline transition-colors"
                                >
                                    <span>{user?.name || 'Profile'}</span>
                                </Link>
                            ) : (
                                <Link
                                    href="/login"
                                    className="inline-flex items-center px-4 py-2 rounded-xl border border-brand-navy hover:bg-surface-soft text-brand-navy text-[14px] font-semibold no-underline transition-colors"
                                >
                                    Sign in
                                </Link>
                            )}
                        </div>

                        {/* Mobile Hamburger Menu Button */}
                        <button
                            type="button"
                            onClick={() => setMenuOpen(true)}
                            aria-label="Menu"
                            className="md:hidden w-11 h-11 inline-flex items-center justify-center text-ink cursor-pointer"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                <path d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                    </div>
                </div>
            </header>

            <MobileMenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
        </>
    );
}
