'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import UniformIcon from '@/components/icons/UniformIcon';
import Footer from '@/components/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export type VcTrackKey = 'foundation' | 'revision' | 'prelims-marathon' | 'mains-marathon' | 'essay';

interface TrackMeta {
    key: VcTrackKey;
    title: string;
    subtitle: string;
    audience: string;
    papersLabel: string;
    badge: string;
}

export const VC_TRACK_META: Record<VcTrackKey, TrackMeta> = {
    foundation: {
        key: 'foundation',
        title: 'Foundation Course',
        subtitle: 'Full syllabus from the basics',
        audience: 'For absolute freshers',
        papersLabel: 'GS1–GS4 and Essay',
        badge: 'FREE',
    },
    revision: {
        key: 'revision',
        title: 'Advanced Revision',
        subtitle: 'Quick revision with answer writing',
        audience: "For those who've done Foundation",
        papersLabel: 'GS1–GS4 and Essay',
        badge: 'FREE',
    },
    'prelims-marathon': {
        key: 'prelims-marathon',
        title: '50-Day Prelims Marathon',
        subtitle: 'Daily notes, class and test',
        audience: "For this year's Prelims attempt",
        papersLabel: 'Prelims GS & CSAT',
        badge: 'FREE',
    },
    'mains-marathon': {
        key: 'mains-marathon',
        title: '50-Day Mains Marathon',
        subtitle: 'Daily test and value-addition class',
        audience: "For those who've cleared Prelims",
        papersLabel: 'GS1–GS4 & Essay',
        badge: 'FREE',
    },
    essay: {
        key: 'essay',
        title: 'Essay Course',
        subtitle: 'Themes, structure and model essays',
        audience: 'For Mains & Interview aspirants',
        papersLabel: 'UPSC Essay Paper',
        badge: 'FREE',
    },
};

interface NormalizedSubjectCard {
    id: string;
    title: string;
    paper: string;
    iconKey: string;
    href: string;
    chapterCount: number;
    durationHours: number;
    subtitle?: string;
    source: 'study-book' | 'course-node';
}

interface RawStudyBook {
    bookId: string;
    title: string;
    subtitle?: string;
    category?: string;
    gsPaper?: string;
    subject?: string;
    iconKey?: string;
    chapterCount?: number;
    totalDurationSeconds?: number;
}

interface RawCourseNode {
    _id: string;
    title: string;
    description?: string;
    category?: string;
    gsPaper?: string;
    iconKey?: string;
    isPublished?: boolean;
}

function normalizePaper(raw?: string): string {
    const u = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (u.includes('GS1') || u === 'GSI') return 'GS1';
    if (u.includes('GS2') || u === 'GSII') return 'GS2';
    if (u.includes('GS3') || u === 'GSIII') return 'GS3';
    if (u.includes('GS4') || u === 'GSIV') return 'GS4';
    if (u.includes('ESSAY')) return 'Essay';
    if (u.includes('PRELIMS') || u.includes('CSAT')) return 'Prelims';
    return raw?.trim() || 'General';
}

function inferSubjectIcon(subject?: string, title?: string): string {
    const s = `${subject || ''} ${title || ''}`.toLowerCase();
    if (s.includes('polity')) return 'polity';
    if (s.includes('govern')) return 'governance';
    if (s.includes('econom')) return 'economy';
    if (s.includes('agri')) return 'agriculture';
    if (s.includes('internat') || s.includes('ir')) return 'ir';
    if (s.includes('geog')) return 'geography';
    if (s.includes('environ') || s.includes('ecolog')) return 'environment';
    if (s.includes('sci')) return 'scitech';
    if (s.includes('art') || s.includes('ancient')) return 'amac';
    if (s.includes('modern')) return 'modern';
    if (s.includes('post')) return 'post-independence';
    if (s.includes('world')) return 'world-history';
    if (s.includes('society')) return 'society';
    if (s.includes('secur')) return 'security';
    if (s.includes('disast')) return 'disaster';
    if (s.includes('case')) return 'ethics-case-studies';
    if (s.includes('ethic')) return 'ethics';
    if (s.includes('essay')) return 'essay';
    if (s.includes('csat')) return 'csat';
    return 'video-courses';
}

function matchesTrack(categoryRaw: string | undefined, titleRaw: string | undefined, track: VcTrackKey): boolean {
    const cat = String(categoryRaw || '').toLowerCase().trim();
    const title = String(titleRaw || '').toLowerCase();

    if (cat === track) return true;
    if (track === 'foundation') {
        // Default course category if unspecified on workbook or clearly labelled foundation
        return cat === '' || cat === 'foundation' || cat === 'gs' || title.includes('foundation');
    }
    if (track === 'revision') {
        return cat.includes('revision') || title.includes('revision');
    }
    if (track === 'prelims-marathon') {
        return cat.includes('prelims') || cat.includes('marathon-p') || (title.includes('prelims') && title.includes('marathon'));
    }
    if (track === 'mains-marathon') {
        return cat.includes('mains') || cat.includes('marathon-m') || (title.includes('mains') && title.includes('marathon'));
    }
    if (track === 'essay') {
        return cat.includes('essay') || title.includes('essay');
    }
    return false;
}

export default function VcTrackView({ track }: { track: VcTrackKey }) {
    const meta = VC_TRACK_META[track];
    const [items, setItems] = useState<NormalizedSubjectCard[]>([]);
    const [loading, setLoading] = useState(true);
    const [paperFilter, setPaperFilter] = useState('all');
    const [introModalOpen, setIntroModalOpen] = useState(false);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);

        Promise.all([
            fetch(`${API_URL}/api/study-books?moduleType=course`)
                .then((r) => r.json())
                .catch(() => ({ success: false, data: [] })),
            fetch(`${API_URL}/api/courses`)
                .then((r) => r.json())
                .catch(() => ({ success: false, data: [] })),
        ])
            .then(([booksRes, coursesRes]) => {
                if (cancelled) return;
                const list: NormalizedSubjectCard[] = [];

                if (booksRes?.success && Array.isArray(booksRes.data)) {
                    for (const b of booksRes.data as RawStudyBook[]) {
                        if (!matchesTrack(b.category, b.title, track)) continue;
                        const hrs = b.totalDurationSeconds ? Math.round((b.totalDurationSeconds / 3600) * 10) / 10 : 0;
                        list.push({
                            id: `sb:${b.bookId}`,
                            title: b.title,
                            paper: normalizePaper(b.gsPaper),
                            iconKey: b.iconKey || inferSubjectIcon(b.subject, b.title),
                            href: `/study/${encodeURIComponent(b.bookId)}`,
                            chapterCount: b.chapterCount || 0,
                            durationHours: hrs,
                            subtitle: b.subtitle,
                            source: 'study-book',
                        });
                    }
                }

                if (coursesRes?.success && Array.isArray(coursesRes.data)) {
                    for (const c of coursesRes.data as RawCourseNode[]) {
                        if (!c.isPublished) continue;
                        if (!matchesTrack(c.category, c.title, track)) continue;
                        list.push({
                            id: `cn:${c._id}`,
                            title: c.title,
                            paper: normalizePaper(c.gsPaper),
                            iconKey: c.iconKey || inferSubjectIcon(c.title, c.title),
                            href: `/courses/${c._id}`,
                            chapterCount: 0,
                            durationHours: 0,
                            subtitle: c.description,
                            source: 'course-node',
                        });
                    }
                }

                setItems(list);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [track]);

    const availablePapers = useMemo(() => {
        const set = new Set<string>(['all']);
        items.forEach((it) => {
            if (it.paper) set.add(it.paper);
        });
        const preferred = ['all', 'GS1', 'GS2', 'GS3', 'GS4', 'Essay', 'Prelims'];
        const sorted = preferred.filter((p) => set.has(p));
        set.forEach((p) => {
            if (!sorted.includes(p)) sorted.push(p);
        });
        return sorted;
    }, [items]);

    const filteredItems = useMemo(
        () => items.filter((it) => paperFilter === 'all' || it.paper === paperFilter),
        [items, paperFilter]
    );

    const totalChapters = useMemo(
        () => items.reduce((sum, it) => sum + (it.chapterCount || 0), 0),
        [items]
    );

    const totalHours = useMemo(
        () => Math.round(items.reduce((sum, it) => sum + (it.durationHours || 0), 0) * 10) / 10,
        [items]
    );

    return (
        <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1E3A5F]">
            {/* Sticky Breadcrumb / Section Bar */}
            <div className="sticky top-0 z-20 bg-white border-b border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                <div className="max-w-[1240px] mx-auto px-4 md:px-6 h-[52px] flex items-center gap-2.5">
                    <Link
                        href="/courses"
                        className="text-[#64748B] hover:text-[#B45309] no-underline text-[13px] font-medium"
                    >
                        Video Courses
                    </Link>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m9 18 6-6-6-6" />
                    </svg>
                    <span aria-current="page" className="text-[#1E3A5F] text-[14px] font-bold truncate">
                        {meta.title}
                    </span>
                </div>
            </div>

            <main className="max-w-[1240px] w-full mx-auto px-4 md:px-6 py-5 md:py-6 flex flex-col gap-4 flex-1">
                {/* Track Header Banner + Intro Video Tile */}
                <div className="flex flex-col md:flex-row gap-4 md:gap-6 md:items-center">
                    <button
                        type="button"
                        onClick={() => setIntroModalOpen(true)}
                        aria-label={`Play intro video for ${meta.title}`}
                        className="relative shrink-0 w-full md:w-[320px] aspect-video rounded-xl bg-[#163C68] flex items-center justify-center p-0 border-0 cursor-pointer group overflow-hidden"
                    >
                        <span className="w-[52px] h-[52px] rounded-full bg-white inline-flex items-center justify-center pl-[3px] shadow-lg group-hover:scale-105 transition-transform">
                            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M7 4.5v15l12-7.5z" fill="#163C68" />
                            </svg>
                        </span>
                        <span className="absolute left-3 bottom-2.5 flex flex-col gap-0.5 text-left">
                            <span className="text-[10px] font-bold tracking-[1px] text-[#E9C46A]">INTRO VIDEO</span>
                            <span className="text-[13px] font-semibold text-white">How {meta.title} works</span>
                        </span>
                    </button>

                    <div className="flex-1 min-w-0 flex flex-col gap-3">
                        <div className="flex flex-col gap-1.5">
                            <span className="text-[11px] font-bold tracking-[1px] text-[#0F766E]">
                                {meta.badge}
                            </span>
                            <h1 className="m-0 font-serif text-[24px] md:text-[28px] leading-[1.2] font-bold text-[#1E3A5F]">
                                {meta.title}
                            </h1>
                            <p className="m-0 text-[15px] text-[#475569]">
                                {meta.subtitle} · <span className="text-[#5B7290]">{meta.audience}</span>
                            </p>
                            <p className="m-0 text-[13px] text-[#64748B]">
                                {items.length} {items.length === 1 ? 'subject' : 'subjects'}
                                {totalChapters > 0 ? ` · ${totalChapters} chapters` : ''}
                                {totalHours > 0 ? ` · ${totalHours} hrs` : ''}
                                {` · ${meta.papersLabel}`}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                href="/resources?tab=books"
                                className="inline-flex items-center gap-2.5 h-11 px-3.5 rounded-[10px] border border-[#E5E7EB] bg-white text-[#1E3A5F] text-[14px] font-semibold no-underline hover:border-[#D29713] transition-colors"
                            >
                                <UniformIcon iconKey="pdf-doc" size={22} />
                                <span>Syllabus &amp; Reference Materials</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Sticky Paper Filter Toolbar */}
                <div className="sticky top-[52px] z-10 bg-[#FAFAF8] py-2.5 flex items-center gap-4 border-b border-[#E5E7EB]">
                    <div className="w-[175px]">
                        <label className="sr-only" htmlFor="vc-paper-filter">Filter by Paper</label>
                        <select
                            id="vc-paper-filter"
                            value={paperFilter}
                            onChange={(e) => setPaperFilter(e.target.value)}
                            className="h-10 w-full rounded-[10px] border border-[#E5E7EB] bg-white text-[#1E3A5F] text-[14px] font-medium px-2.5 outline-none focus:border-[#163C68]"
                        >
                            {availablePapers.map((p) => (
                                <option key={p} value={p}>
                                    {p === 'all' ? 'All papers' : p}
                                </option>
                            ))}
                        </select>
                    </div>
                    <span className="text-[13px] text-[#64748B]">
                        {filteredItems.length} {filteredItems.length === 1 ? 'subject' : 'subjects'}
                    </span>
                </div>

                {/* Subject Grid */}
                {loading ? (
                    <div className="py-12 flex justify-center">
                        <div className="w-9 h-9 rounded-full border-2 border-[#163C68] border-t-transparent animate-spin" />
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 md:p-12 text-center space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-[#F1F5F9] inline-flex items-center justify-center mx-auto">
                            <UniformIcon iconKey="video-courses" size={28} />
                        </div>
                        <h3 className="text-[17px] font-bold text-[#1E3A5F] m-0">
                            No subjects published in {meta.title} yet
                        </h3>
                        <p className="text-[14px] text-[#64748B] max-w-md mx-auto m-0">
                            Once faculty upload and publish a Study Mode workbook or course module for this track, every chapter and video will appear right here.
                        </p>
                        <div className="pt-2">
                            <Link
                                href="/courses"
                                className="inline-flex items-center justify-center h-10 px-5 rounded-xl bg-[#163C68] text-white text-[13px] font-semibold no-underline"
                            >
                                ← Back to All Video Courses
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 items-start">
                        {filteredItems.map((it) => (
                            <article
                                key={it.id}
                                className="ds-card bg-white border border-[#E5E7EB] rounded-[14px] flex items-center overflow-hidden"
                            >
                                <Link
                                    href={it.href}
                                    className="flex items-center gap-3.5 px-4 py-4 flex-1 min-w-0 no-underline"
                                >
                                    <span className="relative shrink-0 inline-flex">
                                        <UniformIcon iconKey={it.iconKey} size={38} />
                                        {track === 'revision' && (
                                            <span
                                                title="Revision track"
                                                className="absolute -top-1 -right-1.5 w-5 h-5 rounded-full bg-white border border-[#163C68] inline-flex items-center justify-center"
                                            >
                                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#D29713" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                                                    <path d="M3 3v5h5" />
                                                </svg>
                                            </span>
                                        )}
                                    </span>
                                    <span className="flex-1 min-w-0 flex flex-col gap-0.5 text-left">
                                        <span className="text-[12px] font-medium text-[#64748B]">{it.paper}</span>
                                        <span className="text-[16px] font-semibold leading-[1.3] text-[#1E3A5F] truncate">
                                            {it.title}
                                        </span>
                                        <span className="text-[11.5px] font-medium text-[#64748B]">
                                            {it.chapterCount > 0
                                                ? `${it.chapterCount} ${it.chapterCount === 1 ? 'chapter' : 'chapters'}${
                                                      it.durationHours > 0 ? ` · ${it.durationHours} hrs` : ''
                                                  }`
                                                : 'Interactive Study Mode'}
                                        </span>
                                    </span>
                                    <span className="go shrink-0 text-[#94A3B8] inline-flex">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="m9 18 6-6-6-6" />
                                        </svg>
                                    </span>
                                </Link>
                            </article>
                        ))}
                    </div>
                )}
            </main>

            {/* Simple Intro Video Info Modal */}
            {introModalOpen && (
                <div
                    className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
                    onClick={() => setIntroModalOpen(false)}
                >
                    <div
                        className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                                {meta.title} Overview
                            </span>
                            <button
                                type="button"
                                onClick={() => setIntroModalOpen(false)}
                                className="w-8 h-8 rounded-lg bg-[#F1F5F9] text-[#1E3A5F] cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>
                        <h2 className="m-0 font-serif text-[20px] font-bold text-[#1E3A5F]">
                            How {meta.title} Works in Study Mode
                        </h2>
                        <p className="m-0 text-[14px] leading-relaxed text-[#475569]">
                            Every subject opens with synchronized lecture timestamps, structured Study Mode notes you can highlight and annotate with a pen, and chapter-level Prelims MCQs, Mains prompts, and UPSC PYQs.
                        </p>
                        <div className="flex justify-end pt-2">
                            <button
                                type="button"
                                onClick={() => setIntroModalOpen(false)}
                                className="px-4 py-2 rounded-xl bg-[#163C68] text-white text-sm font-semibold cursor-pointer"
                            >
                                Got it
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
}
