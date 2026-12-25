'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import UniformIcon from '@/components/icons/UniformIcon';
import Footer from '@/components/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface HeadlineArticle {
    _id: string;
    title: string;
    articleType?: 'prelims' | 'mains';
    date?: string;
}

interface StartingSoonBook {
    bookId: string;
    title: string;
    subtitle?: string;
    category?: string;
    chapterCount?: number;
    iconKey?: string;
}

const SIX_PILLARS = [
    {
        href: '/courses',
        title: 'Video Courses',
        desc: 'Six courses, from Foundation to 50-day marathons',
        iconKey: 'video-courses',
        badge: 'FREE' as const,
    },
    {
        href: '/tests',
        title: 'Tests',
        desc: 'Prelims and Mains test series, plus practice',
        iconKey: 'tests',
        badge: 'FREE' as const,
    },
    {
        href: '/current-affairs',
        title: 'Current Affairs',
        desc: 'Daily updates, monthly magazines and videos',
        iconKey: 'current-affairs',
        badge: 'FREE' as const,
    },
    {
        href: '/resources',
        title: 'Resources',
        desc: "Books, notes, solved PYQs and toppers' copies",
        iconKey: 'resources',
        badge: 'FREE' as const,
    },
    {
        href: '/mentorship',
        title: 'Mentorship',
        desc: 'A personal mentor and a daily plan',
        iconKey: 'mentorship',
        badge: 'CROWN' as const,
    },
    {
        href: '/mentorship?plan=self-study',
        title: 'Self-Study',
        desc: 'Your own study plan, at your own pace',
        iconKey: 'self-study',
        badge: 'CROWN' as const,
    },
];

export default function HomePage() {
    const [headlines, setHeadlines] = useState<HeadlineArticle[]>([]);
    const [quizCount, setQuizCount] = useState<number | null>(null);
    const [featuredBooks, setFeaturedBooks] = useState<StartingSoonBook[]>([]);

    const todayLabel = new Intl.DateTimeFormat('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
    }).format(new Date());

    useEffect(() => {
        let cancelled = false;

        // Fetch latest published articles for TODAY ticker
        fetch(`${API_URL}/api/articles?limit=8`)
            .then((r) => r.json())
            .then((data) => {
                if (!cancelled && data.success && Array.isArray(data.data)) {
                    setHeadlines(data.data);
                }
            })
            .catch(() => {});

        // Fetch latest daily quiz question count
        fetch(`${API_URL}/api/quizzes?limit=1`)
            .then((r) => r.json())
            .then((data) => {
                if (!cancelled && data.success && Array.isArray(data.data) && data.data[0]?.questions) {
                    setQuizCount(data.data[0].questions.length);
                }
            })
            .catch(() => {});

        // Fetch live published study books (course batches / marathons) for "Starting soon"
        fetch(`${API_URL}/api/study-books?moduleType=course`)
            .then((r) => r.json())
            .then((data) => {
                if (!cancelled && data.success && Array.isArray(data.data)) {
                    setFeaturedBooks(data.data.slice(0, 4));
                }
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, []);

    const tickerText = headlines
        .slice(0, 6)
        .map((a) => `${a.articleType === 'mains' ? 'Mains issue' : 'Prelims'} · ${a.title}`)
        .join('   •   ');

    return (
        <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1E3A5F]">
            {/* ─── NAVY HERO BAND ─── */}
            <section className="bg-[#1E3A5F]">
                <div className="max-w-[1240px] mx-auto px-4 md:px-6 py-6 md:py-12 flex flex-col lg:flex-row gap-6 lg:gap-10 items-stretch">
                    {/* Left Value Proposition */}
                    <div className="flex-1 min-w-0 flex flex-col gap-4 md:gap-6">
                        <h1 className="m-0 font-serif text-[26px] md:text-[46px] leading-[1.12] font-bold text-white">
                            Built for serious aspirants
                        </h1>

                        {/* Value Pillars: 4-col grid on md+, 4 stacked rows on mobile matching Home-Mobile.dc.html */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 md:gap-7 md:pt-5 border-t border-white/15 md:border-t md:border-white/15 divide-y md:divide-y-0 divide-white/15">
                            <div className="flex flex-row md:flex-col items-center md:items-start gap-3.5 md:gap-2.5 py-2.5 md:py-0">
                                <span className="w-9 md:w-auto h-9 flex items-center justify-center md:justify-start shrink-0">
                                    <span
                                        aria-label="Zero rupees"
                                        className="font-serif text-[26px] md:text-[34px] leading-none font-bold text-[#E9C46A] whitespace-nowrap"
                                    >
                                        <span className="text-[0.6em] align-[0.35em]">₹</span>0
                                    </span>
                                </span>
                                <div className="flex flex-col gap-0.5 md:gap-1.5">
                                    <span className="text-[14.5px] md:text-[17px] font-medium text-white leading-snug">
                                        You pay nothing
                                    </span>
                                    <span className="text-[13px] md:text-[15px] text-[#CBD5E1] leading-snug">
                                        Elsewhere{' '}
                                        <span className="font-bold text-white line-through decoration-2 decoration-[#E9C46A]">
                                            ₹1,25,000
                                        </span>
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-row md:flex-col items-center md:items-start gap-3.5 md:gap-2.5 py-2.5 md:py-0">
                                <span className="w-9 md:w-auto h-9 flex items-center justify-center md:justify-start shrink-0">
                                    <svg
                                        className="w-6 h-6 md:w-[30px] md:h-[30px]"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="#E9C46A"
                                        strokeWidth="1.6"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
                                        <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
                                        <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
                                        <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
                                    </svg>
                                </span>
                                <div className="flex flex-col gap-0.5 md:gap-1.5">
                                    <span className="text-[14.5px] md:text-[17px] font-medium text-white leading-snug">
                                        All in one place
                                    </span>
                                    <span className="text-[13px] md:text-[15px] text-[#CBD5E1] leading-snug">
                                        Notes, classes, tests, current affairs
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-row md:flex-col items-center md:items-start gap-3.5 md:gap-2.5 py-2.5 md:py-0">
                                <span className="w-9 md:w-auto h-9 flex items-center justify-center md:justify-start shrink-0">
                                    <svg
                                        className="w-6 h-6 md:w-[30px] md:h-[30px]"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="#E9C46A"
                                        strokeWidth="1.6"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <rect x="4" y="11" width="16" height="10" rx="2" />
                                        <path d="M8 11V7a4 4 0 0 1 7.8-1.2" />
                                    </svg>
                                </span>
                                <div className="flex flex-col gap-0.5 md:gap-1.5">
                                    <span className="text-[14.5px] md:text-[17px] font-medium text-white leading-snug">
                                        Open content
                                    </span>
                                    <span className="text-[13px] md:text-[15px] text-[#CBD5E1] leading-snug">
                                        No noise. No hype.
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-row md:flex-col items-center md:items-start gap-3.5 md:gap-2.5 py-2.5 md:py-0">
                                <span className="w-9 md:w-auto h-9 flex items-center justify-center md:justify-start shrink-0">
                                    <svg
                                        className="w-6 h-6 md:w-[30px] md:h-[30px]"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="#E9C46A"
                                        strokeWidth="1.6"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <circle cx="8" cy="7" r="3" />
                                        <path d="M3 20v-1.5a5 5 0 0 1 10 0V20" />
                                        <circle cx="17" cy="9" r="2.4" />
                                        <path d="M14.5 20v-1a4 4 0 0 1 6.5-3.1" />
                                    </svg>
                                </span>
                                <div className="flex flex-col gap-0.5 md:gap-1.5">
                                    <span className="text-[14.5px] md:text-[17px] font-medium text-white leading-snug">
                                        A mentor if you need one
                                    </span>
                                    <span className="text-[13px] md:text-[15px] text-[#CBD5E1] leading-snug">
                                        Affordable
                                    </span>
                                </div>
                            </div>
                        </div>

                        <Link
                            href="/start-free"
                            className="md:self-start mt-1 md:mt-auto inline-flex items-center justify-center h-[46px] md:h-[48px] px-9 rounded-[12px] border-[1.5px] border-[#E9C46A] text-[#E9C46A] text-[15px] font-semibold no-underline hover:bg-[#E9C46A]/10 transition-colors"
                        >
                            Start free
                        </Link>
                    </div>

                    {/* Desktop "Today" Floating Card */}
                    <div className="hidden lg:flex w-[360px] shrink-0 bg-white rounded-2xl py-2 flex-col shadow-[0_10px_25px_rgba(0,0,0,0.18)]">
                        <p className="m-0 px-5 pt-3.5 pb-2.5 text-[13px] font-semibold text-[#64748B]">
                            Today · {todayLabel}
                        </p>
                        <Link
                            href="/daily-prelims"
                            className="ds-row flex-1 flex items-center gap-3.5 px-5 py-3.5 no-underline border-t border-[#F1F5F9]"
                        >
                            <UniformIcon iconKey="ca-daily-prelims" size={32} />
                            <span className="flex-1 flex flex-col gap-0.5">
                                <span className="text-[16px] font-semibold text-[#1E3A5F]">Daily Prelims</span>
                                <span className="text-[13px] text-[#64748B]">Today&apos;s topics with PYQ links</span>
                            </span>
                            <span className="go text-[#94A3B8] inline-flex">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </span>
                        </Link>
                        <Link
                            href="/daily-mains"
                            className="ds-row flex-1 flex items-center gap-3.5 px-5 py-3.5 no-underline border-t border-[#F1F5F9]"
                        >
                            <UniformIcon iconKey="ca-daily-mains" size={32} />
                            <span className="flex-1 flex flex-col gap-0.5">
                                <span className="text-[16px] font-semibold text-[#1E3A5F]">Daily Mains</span>
                                <span className="text-[13px] text-[#64748B]">Issues, questions and value additions</span>
                            </span>
                            <span className="go text-[#94A3B8] inline-flex">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </span>
                        </Link>
                        <Link
                            href="/daily-quiz"
                            className="ds-row flex-1 flex items-center gap-3.5 px-5 py-3.5 no-underline border-t border-[#F1F5F9]"
                        >
                            <UniformIcon iconKey="ca-daily-quiz" size={32} />
                            <span className="flex-1 flex flex-col gap-0.5">
                                <span className="text-[16px] font-semibold text-[#1E3A5F]">Daily Quiz</span>
                                <span className="text-[13px] text-[#64748B]">
                                    {quizCount ? `${quizCount} questions from today's news` : "Questions from today's news"}
                                </span>
                            </span>
                            <span className="go text-[#94A3B8] inline-flex">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </span>
                        </Link>
                        <Link
                            href="/daily-prelims"
                            className="mx-5 mt-1.5 mb-2 px-3 py-2.5 rounded-[10px] bg-[#F8FAFC] flex items-center gap-2.5 overflow-hidden no-underline"
                        >
                            <span className="shrink-0 text-[11px] font-bold tracking-[1px] text-[#B45309]">TODAY</span>
                            <span className="flex-1 min-w-0 overflow-hidden whitespace-nowrap">
                                {tickerText ? (
                                    <span className="ds-tick inline-block pl-full text-[13px] text-[#334155]">
                                        {tickerText}
                                    </span>
                                ) : (
                                    <span className="text-[13px] text-[#475569]">
                                        Open Daily Prelims &amp; Daily Mains updates →
                                    </span>
                                )}
                            </span>
                        </Link>
                    </div>
                </div>
            </section>

            {/* ─── MAIN CONTENT ─── */}
            <main className="max-w-[1240px] w-full mx-auto px-3.5 md:px-6 pt-5 md:pt-14 pb-10 md:pb-16 flex flex-col gap-7 md:gap-16 flex-1">
                {/* Mobile 3x2 Study Areas Card (Home-Mobile.dc.html) */}
                <section className="md:hidden bg-white border border-[#E5E7EB] rounded-2xl p-1.5">
                    <h2 className="sr-only">Study areas</h2>
                    <div className="grid grid-cols-3 gap-0.5">
                        {SIX_PILLARS.map((item) => (
                            <Link
                                key={item.title}
                                href={item.href}
                                className="relative flex flex-col items-center gap-2 pt-3.5 pb-3 px-1 rounded-[14px] no-underline hover:bg-[#F8FAFC]"
                            >
                                {item.badge === 'FREE' ? (
                                    <span className="absolute top-1.5 right-2 text-[9px] font-bold tracking-[0.8px] text-[#0F766E]">
                                        FREE
                                    </span>
                                ) : (
                                    <svg
                                        className="absolute top-1.5 right-2.5"
                                        width="14"
                                        height="14"
                                        viewBox="0 0 24 24"
                                        role="img"
                                        aria-label="Premium"
                                    >
                                        <path
                                            d="M11.56 3.27a.5.5 0 0 1 .88 0l2.95 5.6a1 1 0 0 0 1.52.3l4.27-3.67a.5.5 0 0 1 .8.52l-2.83 10.25a1 1 0 0 1-.96.73H5.81a1 1 0 0 1-.96-.73L2.02 6.02a.5.5 0 0 1 .8-.52l4.27 3.67a1 1 0 0 0 1.52-.3z"
                                            fill="#D29713"
                                        />
                                    </svg>
                                )}
                                <span className="w-[52px] h-[52px] rounded-2xl bg-[#F1F5F9] inline-flex items-center justify-center">
                                    <UniformIcon iconKey={item.iconKey} size={30} />
                                </span>
                                <span className="text-[12.5px] font-semibold text-[#1E3A5F] text-center leading-tight">
                                    {item.title}
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Mobile Daily 3-Tile Strip (Home-Mobile.dc.html) */}
                <section className="lg:hidden bg-white border border-[#E5E7EB] rounded-2xl p-3 flex flex-col gap-2.5">
                    <h2 className="m-0 text-[13px] font-semibold text-[#64748B]">Daily · {todayLabel}</h2>
                    <div className="grid grid-cols-3 gap-2">
                        <Link
                            href="/daily-prelims"
                            className="flex flex-col items-center gap-1.5 py-3 px-1 rounded-xl bg-[#FAFAF8] no-underline"
                        >
                            <UniformIcon iconKey="ca-daily-prelims" size={28} />
                            <span className="text-[12.5px] font-semibold text-[#1E3A5F]">Daily Prelims</span>
                        </Link>
                        <Link
                            href="/daily-mains"
                            className="flex flex-col items-center gap-1.5 py-3 px-1 rounded-xl bg-[#FAFAF8] no-underline"
                        >
                            <UniformIcon iconKey="ca-daily-mains" size={28} />
                            <span className="text-[12.5px] font-semibold text-[#1E3A5F]">Daily Mains</span>
                        </Link>
                        <Link
                            href="/daily-quiz"
                            className="flex flex-col items-center gap-1.5 py-3 px-1 rounded-xl bg-[#FAFAF8] no-underline"
                        >
                            <UniformIcon iconKey="ca-daily-quiz" size={28} />
                            <span className="text-[12.5px] font-semibold text-[#1E3A5F]">Daily Quiz</span>
                        </Link>
                    </div>
                    <Link
                        href="/daily-prelims"
                        className="flex items-center gap-2 px-2.5 py-2 rounded-[10px] bg-[#FFF7ED] no-underline overflow-hidden"
                    >
                        <span className="shrink-0 text-[10px] font-bold tracking-[1px] text-[#B45309]">TODAY</span>
                        <span className="flex-1 min-w-0 overflow-hidden whitespace-nowrap">
                            {tickerText ? (
                                <span className="ds-tick inline-block pl-full text-[13px] text-[#334155]">
                                    {tickerText}
                                </span>
                            ) : (
                                <span className="text-[13px] text-[#334155]">
                                    Read today&apos;s Prelims &amp; Mains updates →
                                </span>
                            )}
                        </span>
                    </Link>
                </section>

                {/* Desktop Section 1: "Everything you need, in six places" */}
                <section className="hidden md:flex flex-col gap-5">
                    <h2 className="m-0 font-serif text-[30px] font-bold text-[#1E3A5F]">
                        Everything you need, in six places
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
                        {SIX_PILLARS.map((item) => (
                            <Link
                                key={item.title}
                                href={item.href}
                                className="ds-card relative flex flex-col gap-3 p-5 rounded-2xl bg-white border border-[#E5E7EB] no-underline"
                            >
                                {item.badge === 'FREE' ? (
                                    <span className="absolute top-3.5 right-4 text-[11px] font-bold tracking-[1px] text-[#0F766E]">
                                        FREE
                                    </span>
                                ) : (
                                    <svg
                                        className="absolute top-3 right-3.5"
                                        width="18"
                                        height="18"
                                        viewBox="0 0 24 24"
                                        role="img"
                                        aria-label="Premium"
                                    >
                                        <path
                                            d="M11.56 3.27a.5.5 0 0 1 .88 0l2.95 5.6a1 1 0 0 0 1.52.3l4.27-3.67a.5.5 0 0 1 .8.52l-2.83 10.25a1 1 0 0 1-.96.73H5.81a1 1 0 0 1-.96-.73L2.02 6.02a.5.5 0 0 1 .8-.52l4.27 3.67a1 1 0 0 0 1.52-.3z"
                                            fill="#D29713"
                                        />
                                    </svg>
                                )}
                                <UniformIcon iconKey={item.iconKey} size={44} />
                                <span className="text-[17px] font-semibold text-[#1E3A5F]">{item.title}</span>
                                <span className="text-[14px] leading-[1.45] text-[#475569]">{item.desc}</span>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Section 2: Featured Courses / Starting soon */}
                <section className="flex flex-col gap-3 md:gap-5">
                    <div className="flex items-baseline justify-between">
                        <h2 className="m-0 font-serif text-[21px] md:text-[30px] font-bold text-[#1E3A5F]">
                            Starting soon
                        </h2>
                        <Link href="/courses" className="text-[13px] font-semibold text-[#B45309] no-underline hover:underline">
                            Explore all courses →
                        </Link>
                    </div>

                    {featuredBooks.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                            {featuredBooks.map((bk) => (
                                <Link
                                    key={bk.bookId}
                                    href={`/study/${encodeURIComponent(bk.bookId)}`}
                                    className="ds-card flex items-center gap-3.5 md:gap-4 p-4 md:p-5 rounded-2xl bg-white border border-[#E5E7EB] no-underline"
                                >
                                    <UniformIcon iconKey={bk.iconKey || 'marathon-flag'} size={36} />
                                    <span className="flex-1 flex flex-col gap-0.5 min-w-0">
                                        <span className="text-[15px] md:text-[17px] font-semibold text-[#1E3A5F] truncate">
                                            {bk.title}
                                        </span>
                                        {bk.subtitle && (
                                            <span className="text-[13px] md:text-[14px] text-[#475569] truncate">
                                                {bk.subtitle}
                                            </span>
                                        )}
                                        <span className="text-[12.5px] md:text-[13px] text-[#5B7290]">
                                            {bk.chapterCount || 0} chapters · Study Mode Ready
                                        </span>
                                    </span>
                                    <span className="go text-[#94A3B8] inline-flex">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                            <path d="M7 17 17 7" />
                                            <path d="M8 7h9v9" />
                                        </svg>
                                    </span>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <Link
                            href="/courses"
                            className="ds-card flex items-center gap-4 p-4 md:p-5 rounded-2xl bg-white border border-[#E5E7EB] no-underline"
                        >
                            <UniformIcon iconKey="marathon-flag" size={38} />
                            <span className="flex-1 flex flex-col gap-0.5">
                                <span className="text-[15.5px] md:text-[17px] font-semibold text-[#1E3A5F]">
                                    Foundation, Revision &amp; Marathon Video Courses
                                </span>
                                <span className="text-[13px] md:text-[14px] text-[#475569]">
                                    Open interactive Study Mode notes, lecture timestamps and PYQ practice across all GS papers.
                                </span>
                            </span>
                            <span className="go text-[#94A3B8] inline-flex">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                    <path d="M7 17 17 7" />
                                    <path d="M8 7h9v9" />
                                </svg>
                            </span>
                        </Link>
                    )}
                </section>

                {/* Section 3: Our success stories / Reviews Bar */}
                <section className="flex flex-col gap-3 md:gap-4">
                    <div>
                        <h2 className="m-0 font-serif text-[21px] md:text-[30px] font-bold text-[#1E3A5F]">
                            Our success stories
                        </h2>
                        <p className="m-0 mt-1 text-[14px] md:text-[16px] text-[#475569]">
                            Honest guidance from faculty and verified student experiences.
                        </p>
                    </div>
                    <Link
                        href="/mentorship"
                        className="ds-card flex items-center gap-3.5 md:gap-4 px-4 md:px-5 py-3.5 md:py-4 rounded-2xl bg-white border border-[#E5E7EB] no-underline"
                    >
                        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                            <path
                                d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z"
                                fill="#D29713"
                            />
                        </svg>
                        <span className="flex-1 text-[14px] md:text-[15px] text-[#1E3A5F]">
                            <strong className="font-semibold">Student Mentorship &amp; Track Record</strong>
                            <span className="text-[#475569]"> · Explore 1-on-1 Mains &amp; Prelims guidance</span>
                        </span>
                        <span className="text-[13px] md:text-[14px] font-semibold text-[#B45309] shrink-0">
                            Explore →
                        </span>
                    </Link>
                </section>
            </main>

            <Footer />
        </div>
    );
}
