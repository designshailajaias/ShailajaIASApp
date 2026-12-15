'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import UniformIcon from '@/components/icons/UniformIcon';
import Footer from '@/components/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface PublishedBookSummary {
    bookId: string;
    title: string;
    subtitle?: string;
    category?: string;
    gsPaper?: string;
    chapterCount?: number;
    iconKey?: string;
}

interface CourseNode {
    _id: string;
    title: string;
    description?: string;
    isPublished: boolean;
    iconKey?: string;
}

const TRACK_CARDS = [
    {
        key: 'foundation',
        href: '/courses/foundation',
        title: 'Foundation Course',
        desc: 'Full syllabus from the basics',
        audience: 'For absolute freshers',
        iconKey: 'res-books',
        badgeText: 'FREE',
        badgeColor: '#0F766E',
        overlay: 'play' as const,
    },
    {
        key: 'revision',
        href: '/courses/revision',
        title: 'Advanced Revision',
        desc: 'Quick revision with answer writing',
        audience: "For those who've done Foundation",
        iconKey: 'tests',
        badgeText: 'FREE',
        badgeColor: '#0F766E',
        overlay: 'play' as const,
    },
    {
        key: 'prelims-marathon',
        href: '/courses/prelims-marathon',
        title: '50-Day Prelims Marathon',
        desc: 'Daily notes, class and test',
        audience: "For this year's Prelims attempt",
        iconKey: 'mcq-sheet',
        badgeText: 'MARATHON',
        badgeColor: '#B45309',
        overlay: 'flag' as const,
    },
    {
        key: 'mains-marathon',
        href: '/courses/mains-marathon',
        title: '50-Day Mains Marathon',
        desc: 'Daily test and value-addition class',
        audience: "For those who've cleared Prelims",
        iconKey: 'ethics-case-studies',
        badgeText: 'MARATHON',
        badgeColor: '#B45309',
        overlay: 'flag' as const,
    },
    {
        key: 'essay',
        href: '/courses/essay',
        title: 'Essay Course',
        desc: 'Themes, structure and model essays',
        audience: 'Mains & Interview value-add',
        iconKey: 'essay',
        badgeText: 'FREE',
        badgeColor: '#0F766E',
        overlay: 'play' as const,
    },
    {
        key: 'ca-videos',
        href: '/current-affairs?tab=ca-videos',
        title: 'Current Affairs',
        desc: "Each month's magazine, by subject",
        audience: 'For every aspirant, all year round',
        iconKey: 'ca-videos',
        badgeText: 'FREE',
        badgeColor: '#0F766E',
        overlay: 'external' as const,
    },
];

export default function StudentCoursesPage() {
    const [studyBooks, setStudyBooks] = useState<PublishedBookSummary[]>([]);
    const [legacyCourses, setLegacyCourses] = useState<CourseNode[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        Promise.all([
            fetch(`${API_URL}/api/study-books?moduleType=course`)
                .then((r) => r.json())
                .catch(() => ({ success: false, data: [] })),
            fetch(`${API_URL}/api/courses`)
                .then((r) => r.json())
                .catch(() => ({ success: false, data: [] })),
        ])
            .then(([sbData, cnData]) => {
                if (cancelled) return;
                if (sbData?.success && Array.isArray(sbData.data)) {
                    setStudyBooks(sbData.data);
                }
                if (cnData?.success && Array.isArray(cnData.data)) {
                    setLegacyCourses((cnData.data as CourseNode[]).filter((c) => c.isPublished));
                }
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    // If only 1 StudyBook exists directly for prelims-marathon / mains-marathon / essay, link directly to /study/[bookId] matching VC-Landing-D
    const resolveTrackHref = (key: string, defaultHref: string): string => {
        if (key === 'prelims-marathon' || key === 'mains-marathon' || key === 'essay') {
            const matched = studyBooks.filter((b) =>
                String(b.category || '').toLowerCase().includes(key.replace('-marathon', ''))
            );
            if (matched.length === 1) {
                return `/study/${encodeURIComponent(matched[0].bookId)}`;
            }
        }
        return defaultHref;
    };

    return (
        <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1E3A5F]">
            {/* Sticky Section Bar (matches VC-Landing-D) */}
            <div className="hidden md:block sticky top-0 z-20 bg-white border-b border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                <div className="max-w-[1240px] mx-auto px-6 h-[52px] flex items-stretch">
                    <nav aria-label="Courses sections" className="flex items-stretch">
                        <span className="inline-flex items-center pt-[3px] border-b-[3.5px] border-[#D97706] text-[#1E3A5F] font-bold text-[14px]">
                            Video Courses
                        </span>
                    </nav>
                </div>
            </div>

            <main className="max-w-[1240px] w-full mx-auto px-3.5 md:px-6 pt-3.5 md:pt-6 pb-10 md:pb-16 flex flex-col gap-6 flex-1">
                <h1 className="sr-only">Video Courses</h1>

                {/* 6 Core Video Course Track Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-4">
                    {TRACK_CARDS.map((card) => {
                        const targetHref = resolveTrackHref(card.key, card.href);
                        return (
                            <Link
                                key={card.key}
                                href={targetHref}
                                className="ds-card relative overflow-hidden flex items-center gap-3 md:gap-4 px-4 md:pl-[22px] md:pr-[18px] py-4 md:py-5 min-h-[80px] md:min-h-[100px] rounded-[14px] md:rounded-2xl bg-white border border-[#E5E7EB] no-underline"
                            >
                                {/* Uniform Icon + Play / Flag Micro-Badge */}
                                <span className="relative shrink-0 inline-flex">
                                    <UniformIcon iconKey={card.iconKey} size={40} className="w-[34px] h-[34px] md:w-[44px] md:h-[44px]" />
                                    {card.overlay === 'play' && (
                                        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" className="absolute -top-1 -right-1.5 w-[18px] h-[18px] md:w-[22px] md:h-[22px]">
                                            <circle cx="12" cy="12" r="9.6" fill="#FFFFFF" stroke="#163C68" strokeWidth="2.4" />
                                            <path d="M10 8.3v7.4l5.8-3.7Z" fill="#D29713" stroke="#D29713" strokeWidth="1.6" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                    {card.overlay === 'flag' && (
                                        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" className="absolute -top-1 -right-1.5 w-[18px] h-[18px] md:w-[22px] md:h-[22px]">
                                            <circle cx="12" cy="12" r="9.6" fill="#FFFFFF" stroke="#163C68" strokeWidth="2.4" />
                                            <path d="M9 17.5V6.5" stroke="#163C68" strokeWidth="2.2" strokeLinecap="round" />
                                            <path d="M9 7.2h7l-1.7 2.4 1.7 2.4H9Z" fill="#D29713" stroke="#D29713" strokeWidth="1.4" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                </span>

                                <span className="flex-1 min-w-0 flex flex-col gap-0.5 md:gap-[3px]">
                                    <span className="text-[15px] md:text-[17px] font-semibold text-[#1E3A5F] pr-14">
                                        {card.title}
                                    </span>
                                    <span className="text-[13px] md:text-[14px] text-[#475569]">{card.desc}</span>
                                    <span className="text-[12px] md:text-[13px] text-[#5B7290]">{card.audience}</span>
                                </span>

                                <span className="go text-[#94A3B8] inline-flex shrink-0">
                                    {card.overlay === 'external' ? (
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M7 17 17 7" />
                                            <path d="M8 7h9v9" />
                                        </svg>
                                    ) : (
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="m9 18 6-6-6-6" />
                                        </svg>
                                    )}
                                </span>

                                <span
                                    className="absolute top-2 md:top-2.5 right-3 md:right-4 text-[10px] md:text-[11px] font-bold tracking-[0.8px]"
                                    style={{ color: card.badgeColor }}
                                >
                                    {card.badgeText}
                                </span>
                            </Link>
                        );
                    })}
                </div>

                {/* Published Course Modules Ready in Study Mode */}
                {!isLoading && (studyBooks.length > 0 || legacyCourses.length > 0) && (
                    <section className="flex flex-col gap-3 pt-2">
                        <h2 className="m-0 font-serif text-[20px] md:text-[24px] font-bold text-[#1E3A5F]">
                            Published Video Course Modules
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                            {studyBooks.map((b) => (
                                <Link
                                    key={b.bookId}
                                    href={`/study/${encodeURIComponent(b.bookId)}`}
                                    className="ds-card flex items-center gap-3.5 p-4 rounded-[14px] bg-white border border-[#E5E7EB] no-underline"
                                >
                                    <UniformIcon iconKey={b.iconKey || 'video-courses'} size={36} />
                                    <div className="flex-1 min-w-0">
                                        <div className="text-[11.5px] font-medium text-[#64748B]">
                                            {b.gsPaper || b.category || 'Study Mode'}
                                        </div>
                                        <div className="text-[15.5px] font-semibold text-[#1E3A5F] truncate">
                                            {b.title}
                                        </div>
                                        <div className="text-[11.5px] text-[#5B7290]">
                                            {b.chapterCount ?? 0} chapters · Study Mode
                                        </div>
                                    </div>
                                    <span className="go text-[#94A3B8]">›</span>
                                </Link>
                            ))}

                            {legacyCourses.map((c) => (
                                <Link
                                    key={c._id}
                                    href={`/courses/${c._id}`}
                                    className="ds-card flex items-center gap-3.5 p-4 rounded-[14px] bg-white border border-[#E5E7EB] no-underline"
                                >
                                    <UniformIcon iconKey={c.iconKey || 'video-courses'} size={36} />
                                    <div className="flex-1 min-w-0">
                                        <div className="text-[11.5px] font-medium text-[#64748B]">Course Series</div>
                                        <div className="text-[15.5px] font-semibold text-[#1E3A5F] truncate">
                                            {c.title}
                                        </div>
                                        <div className="text-[11.5px] text-[#5B7290] truncate">
                                            {c.description || 'Open video & notes'}
                                        </div>
                                    </div>
                                    <span className="go text-[#94A3B8]">›</span>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </main>

            <Footer />
        </div>
    );
}
