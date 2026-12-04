'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useStudentAuth } from '@/contexts/StudentAuthContext';

export default function Header() {
    const pathname = usePathname();
    const router = useRouter();
    const { isLoggedIn, user } = useStudentAuth();

    // Don't show on admin, mentor, or full-screen course Study Mode pages
    if (
        pathname?.startsWith('/admin') ||
        pathname === '/mentor' ||
        pathname?.startsWith('/mentor/') ||
        (pathname?.startsWith('/courses/') && pathname !== '/courses')
    ) return null;


    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 h-16 2k:h-18 4k:h-20">
            <div className="max-w-7xl 2k:max-w-[2000px] 4k:max-w-[2400px] 5k:max-w-[3400px] mx-auto w-full h-full flex items-center justify-between px-4 md:px-8 2k:px-12 4k:px-16">
                {/* Brand Logo — links to landing */}
                <Link href="/" className="flex items-center gap-x-3 group">
                    {/* Zoom into symbol to crop whitespace */}
                    <div className="relative w-12 h-12 4k:w-14 4k:h-14 rounded-full overflow-hidden flex-shrink-0">
                        <Image
                            src="/images/symbol.png"
                            alt="Shailaja IAS"
                            fill
                            className="object-cover scale-[1.7] transition-transform duration-300 group-hover:scale-[1.85]"
                            priority
                        />
                    </div>
                    <Image
                        src="/images/name.png"
                        alt="Shailaja — Justice for IAS Aspirants"
                        width={90}
                        height={21}
                        className="hidden sm:block object-contain 4k:scale-125"
                        priority
                    />
                </Link>

                {/* Top Navigation Links for Desktop */}
                <nav className="hidden md:flex items-center gap-6 4k:gap-10 mx-6">
                    <Link
                        href="/courses"
                        className={`text-xs 4k:text-sm font-bold transition-colors ${
                            pathname?.startsWith('/courses') ? 'text-[#D97706]' : 'text-slate-700 hover:text-[#1E3A5F]'
                        }`}
                    >
                        🎓 Courses
                    </Link>
                    <Link
                        href="/mentorship"
                        className={`text-xs 4k:text-sm font-bold transition-colors ${
                            pathname?.startsWith('/mentorship') ? 'text-[#D97706]' : 'text-slate-700 hover:text-[#1E3A5F]'
                        }`}
                    >
                        🤝 Mentorship
                    </Link>
                    <Link
                        href="/current-affairs"
                        className={`text-xs 4k:text-sm font-bold transition-colors ${
                            pathname?.startsWith('/current-affairs') ? 'text-[#D97706]' : 'text-slate-700 hover:text-[#1E3A5F]'
                        }`}
                    >
                        📰 Current Affairs
                    </Link>
                    <Link
                        href="/tests"
                        className={`text-xs 4k:text-sm font-bold transition-colors ${
                            pathname?.startsWith('/tests') ? 'text-[#D97706]' : 'text-slate-700 hover:text-[#1E3A5F]'
                        }`}
                    >
                        ✍️ Tests
                    </Link>
                    <Link
                        href="/resources"
                        className={`text-xs 4k:text-sm font-bold transition-colors ${
                            pathname?.startsWith('/resources') ? 'text-[#D97706]' : 'text-slate-700 hover:text-[#1E3A5F]'
                        }`}
                    >
                        📚 Resources
                    </Link>
                </nav>

                <div className="flex-1" />

                {/* Actions */}
                <div className="flex items-center gap-2.5 sm:gap-3">
                    {/* Mentorship Dashboard Quick CTA */}
                    <Link
                        href="/mentorship/dashboard"
                        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-[#FFF7ED] to-[#FEF3C7] hover:from-[#FFEDD5] hover:to-[#FDE68A] text-[#B45309] border border-amber-200/80 text-xs font-bold rounded-xl transition-all shadow-2xs hover:shadow-xs active:scale-[0.98]"
                        title="Go to Mentorship Dashboard"
                    >
                        <span>🚀</span>
                        <span className="hidden md:inline">Mentorship</span>
                        <span>Dashboard</span>
                    </Link>

                    {/* Search */}
                    <button
                        onClick={() => router.push('/search')}
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 hover:bg-white hover:shadow-sm border border-transparent hover:border-gray-100 transition-all group"
                        aria-label="Search"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2.5}
                            className="w-5 h-5 stroke-gray-500 group-hover:stroke-[#D97706] transition-colors"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                            />
                        </svg>
                    </button>

                    {isLoggedIn ? (
                        <Link
                            href="/profile"
                            className="flex items-center gap-2 px-3.5 py-2 bg-[#1E3A5F] hover:bg-[#152C4A] text-white text-xs font-semibold rounded-xl transition-all shadow-sm active:scale-[0.98]"
                        >
                            <span className="text-sm">👤</span>
                            <span className="hidden sm:inline">{user?.name || 'Profile'}</span>
                        </Link>
                    ) : (
                        <Link
                            href="/login"
                            className="flex items-center gap-2 px-4 py-2 border border-[#1E3A5F] hover:bg-[#1E3A5F]/5 text-[#1E3A5F] text-xs font-bold rounded-xl transition-all active:scale-[0.98]"
                        >
                            <span>Sign In</span>
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}
