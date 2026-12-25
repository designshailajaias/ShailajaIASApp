'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import CaSubNav from '@/components/ca/CaSubNav';
import UniformIcon from '@/components/icons/UniformIcon';
import Footer from '@/components/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface ArticleRow {
    _id: string;
    title: string;
    articleType?: 'prelims' | 'mains';
    tags?: string[];
    date?: string;
}

interface BurningIssueRow {
    _id: string;
    topic?: string;
    title?: string;
    gsPaper?: string;
    date?: string;
    createdAt?: string;
    articles?: unknown[];
}

interface StudyBookRow {
    bookId: string;
    title: string;
    subtitle?: string;
}

const GRADIENT_THEMES = [
    'from-[#1E3A5F] to-[#0F172A]',
    'from-[#0D9488] to-[#134E4A]',
    'from-[#4338CA] to-[#312E81]',
    'from-[#D97706] to-[#92400E]',
];

export default function CurrentAffairsHubPage() {
    const [prelimsArticles, setPrelimsArticles] = useState<ArticleRow[]>([]);
    const [mainsArticles, setMainsArticles] = useState<ArticleRow[]>([]);
    const [quizQCount, setQuizQCount] = useState<number>(10);
    const [burningIssues, setBurningIssues] = useState<BurningIssueRow[]>([]);
    const [latestMagazine, setLatestMagazine] = useState<StudyBookRow | null>(null);
    const [gsChip, setGsChip] = useState<string>('all');
    const [showAllBurning, setShowAllBurning] = useState(false);
    const [pIdx, setPIdx] = useState(0);
    const [mIdx, setMIdx] = useState(0);

    useEffect(() => {
        let cancelled = false;

        fetch(`${API_URL}/api/articles?articleType=prelims&limit=8`)
            .then((r) => r.json())
            .then((d) => {
                if (!cancelled && d.success && Array.isArray(d.data)) setPrelimsArticles(d.data);
            })
            .catch(() => {});

        fetch(`${API_URL}/api/articles?articleType=mains&limit=6`)
            .then((r) => r.json())
            .then((d) => {
                if (!cancelled && d.success && Array.isArray(d.data)) setMainsArticles(d.data);
            })
            .catch(() => {});

        fetch(`${API_URL}/api/quizzes?limit=1`)
            .then((r) => r.json())
            .then((d) => {
                if (!cancelled && d.success && Array.isArray(d.data) && d.data[0]?.questions) {
                    setQuizQCount(d.data[0].questions.length);
                }
            })
            .catch(() => {});

        fetch(`${API_URL}/api/burning-issues?limit=24`)
            .then((r) => r.json())
            .then((d) => {
                if (!cancelled && d.success && Array.isArray(d.data)) setBurningIssues(d.data);
            })
            .catch(() => {});

        fetch(`${API_URL}/api/study-books?moduleType=ca_magazine`)
            .then((r) => r.json())
            .then((d) => {
                if (!cancelled && d.success && Array.isArray(d.data) && d.data[0]) {
                    setLatestMagazine(d.data[0]);
                }
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, []);

    // Subtle rotation across fetched live headlines
    useEffect(() => {
        if (prelimsArticles.length <= 1 && mainsArticles.length <= 1) return;
        const timer = setInterval(() => {
            if (prelimsArticles.length > 1) setPIdx((i) => (i + 1) % prelimsArticles.length);
            if (mainsArticles.length > 1) setMIdx((i) => (i + 1) % mainsArticles.length);
        }, 4000);
        return () => clearInterval(timer);
    }, [prelimsArticles.length, mainsArticles.length]);

    const curPrelims = prelimsArticles[pIdx];
    const curMains = mainsArticles[mIdx];

    const gsChips = useMemo(() => {
        const counts: Record<string, number> = { all: burningIssues.length };
        burningIssues.forEach((b) => {
            const g = String(b.gsPaper || 'GS2').toUpperCase().replace(/[^A-Z0-9]/g, '');
            const key = g.startsWith('GS1') ? 'GS1' : g.startsWith('GS3') ? 'GS3' : g.startsWith('GS4') ? 'GS4' : 'GS2';
            counts[key] = (counts[key] || 0) + 1;
        });
        return [
            { key: 'all', label: 'All papers', count: counts.all || 0 },
            { key: 'GS1', label: 'GS1', count: counts.GS1 || 0 },
            { key: 'GS2', label: 'GS2', count: counts.GS2 || 0 },
            { key: 'GS3', label: 'GS3', count: counts.GS3 || 0 },
            { key: 'GS4', label: 'GS4', count: counts.GS4 || 0 },
        ];
    }, [burningIssues]);

    const filteredBurning = useMemo(() => {
        if (gsChip === 'all') return burningIssues;
        return burningIssues.filter((b) => {
            const g = String(b.gsPaper || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
            return g.startsWith(gsChip);
        });
    }, [burningIssues, gsChip]);

    return (
        <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1E3A5F]">
            <CaSubNav active="hub" />

            <main className="max-w-[1240px] w-full mx-auto px-4 md:px-6 py-6 md:py-7 pb-14 flex flex-col gap-7 flex-1">
                {/* ─── DAILY UPDATES ─── */}
                <section aria-labelledby="ca-daily" className="flex flex-col gap-3">
                    <h2
                        id="ca-daily"
                        className="m-0 font-serif text-[13px] font-bold tracking-[2px] uppercase text-[#64748B]"
                    >
                        Daily updates
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Daily Prelims */}
                        <article className="ds-card flex flex-col bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
                            <Link href="/daily-prelims" className="flex items-center gap-4 p-4 md:px-[18px] no-underline">
                                <div className="w-[56px] h-[56px] rounded-[14px] bg-[#FFFBEB] border border-[#F3D9A4] flex items-center justify-center shrink-0">
                                    <UniformIcon iconKey="ca-daily-prelims" size={34} />
                                </div>
                                <span className="flex-1 flex flex-col gap-0.5 min-w-0">
                                    <span className="font-serif text-[21px] leading-[26px] font-bold text-[#1E3A5F]">
                                        Daily Prelims
                                    </span>
                                    <span className="text-[13px] text-[#64748B]">
                                        {prelimsArticles.length > 0
                                            ? `${prelimsArticles.length} recent topics`
                                            : 'Today’s Prelims briefs & PYQ links'}
                                    </span>
                                </span>
                                <span className="w-9 h-9 rounded-full bg-[#FEF3C7] text-[#B45309] inline-flex items-center justify-center shrink-0">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="m9 18 6-6-6-6" />
                                    </svg>
                                </span>
                            </Link>
                            <Link
                                href="/daily-prelims"
                                className="flex items-center gap-2.5 border-t border-[#F1F5F9] px-4 py-1.5 min-h-[52px] bg-[#FFFDF7] no-underline"
                            >
                                {curPrelims ? (
                                    <>
                                        <span className="shrink-0 text-[10px] font-bold tracking-[0.6px] uppercase text-[#64748B]">
                                            {curPrelims.tags?.[0] || 'Prelims'}
                                        </span>
                                        <span className="text-[14px] font-medium text-[#1E3A5F] truncate flex-1">
                                            {curPrelims.title}
                                        </span>
                                        <span className="shrink-0 text-[12px] text-[#64748B]">
                                            {pIdx + 1}/{prelimsArticles.length}
                                        </span>
                                    </>
                                ) : (
                                    <span className="text-[13px] text-[#64748B]">Open today&apos;s Prelims current affairs →</span>
                                )}
                            </Link>
                        </article>

                        {/* Daily Mains */}
                        <article className="ds-card flex flex-col bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
                            <Link href="/daily-mains" className="flex items-center gap-4 p-4 md:px-[18px] no-underline">
                                <div className="w-[56px] h-[56px] rounded-[14px] bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center shrink-0">
                                    <UniformIcon iconKey="ca-daily-mains" size={34} />
                                </div>
                                <span className="flex-1 flex flex-col gap-0.5 min-w-0">
                                    <span className="font-serif text-[21px] leading-[26px] font-bold text-[#1E3A5F]">
                                        Daily Mains
                                    </span>
                                    <span className="text-[13px] text-[#64748B]">
                                        {mainsArticles.length > 0
                                            ? `${mainsArticles.length} recent issues`
                                            : 'Issues, questions & value additions'}
                                    </span>
                                </span>
                                <span className="w-9 h-9 rounded-full bg-[#FEF3C7] text-[#B45309] inline-flex items-center justify-center shrink-0">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="m9 18 6-6-6-6" />
                                    </svg>
                                </span>
                            </Link>
                            <Link
                                href="/daily-mains"
                                className="flex items-center gap-2.5 border-t border-[#F1F5F9] px-4 py-1.5 min-h-[52px] bg-[#FFFDF7] no-underline"
                            >
                                {curMains ? (
                                    <>
                                        <span className="shrink-0 text-[10px] font-bold tracking-[0.6px] uppercase text-[#64748B]">
                                            {curMains.tags?.[0] || 'Mains'}
                                        </span>
                                        <span className="text-[14px] font-medium text-[#1E3A5F] truncate flex-1">
                                            {curMains.title}
                                        </span>
                                        <span className="shrink-0 text-[12px] text-[#64748B]">
                                            {mIdx + 1}/{mainsArticles.length}
                                        </span>
                                    </>
                                ) : (
                                    <span className="text-[13px] text-[#64748B]">Open today&apos;s Mains issues →</span>
                                )}
                            </Link>
                        </article>

                        {/* Daily Quiz */}
                        <article className="ds-card flex flex-col bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
                            <Link href="/daily-quiz" className="flex items-center gap-4 p-4 md:px-[18px] no-underline">
                                <div className="w-[56px] h-[56px] rounded-[14px] bg-[#EFF6FF] border border-[#DBEAFE] flex items-center justify-center shrink-0">
                                    <UniformIcon iconKey="ca-daily-quiz" size={34} />
                                </div>
                                <span className="flex-1 flex flex-col gap-0.5 min-w-0">
                                    <span className="font-serif text-[21px] leading-[26px] font-bold text-[#1E3A5F]">
                                        Daily Quiz
                                    </span>
                                    <span className="text-[13px] text-[#64748B]">On today’s Prelims topics</span>
                                </span>
                                <span className="w-9 h-9 rounded-full bg-[#FEF3C7] text-[#B45309] inline-flex items-center justify-center shrink-0">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="m9 18 6-6-6-6" />
                                    </svg>
                                </span>
                            </Link>
                            <div className="flex items-center justify-between gap-2.5 border-t border-[#F1F5F9] px-4 py-1.5 min-h-[52px] bg-[#FFFDF7]">
                                <span className="text-[14px] font-medium text-[#1E3A5F]">
                                    {quizQCount} MCQs · ~{Math.max(5, Math.round(quizQCount * 0.8))} min
                                </span>
                                <Link
                                    href="/daily-quiz"
                                    className="inline-flex items-center h-9 px-4 rounded-full border border-[#D97706] text-[#B45309] text-[13px] font-bold no-underline hover:bg-[#FEF3C7]/40"
                                >
                                    Start quiz
                                </Link>
                            </div>
                        </article>
                    </div>
                </section>

                {/* ─── RESOURCES (MAGAZINES · CA VIDEOS · BROWSE TOPIC) ─── */}
                <section aria-labelledby="ca-res" className="flex flex-col gap-3">
                    <h2
                        id="ca-res"
                        className="m-0 font-serif text-[13px] font-bold tracking-[2px] uppercase text-[#64748B]"
                    >
                        Resources
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Link
                            href="/magazines"
                            className="ds-card flex items-center gap-3.5 bg-white border border-[#E5E7EB] rounded-[14px] px-4 py-3 min-h-[76px] no-underline"
                        >
                            <UniformIcon iconKey="ca-magazines" size={42} />
                            <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                                <span className="text-[16px] font-semibold text-[#1E3A5F]">Magazines</span>
                                <span className="text-[12px] text-[#64748B] truncate">
                                    {latestMagazine ? (
                                        <span className="text-[#0F766E] font-semibold">{latestMagazine.title}</span>
                                    ) : (
                                        'Monthly & Yearly compilations in Study Mode'
                                    )}
                                </span>
                            </span>
                            <span aria-hidden="true" className="relative shrink-0 w-9 h-12 rounded bg-[#163C68] overflow-hidden shadow-sm">
                                <span className="absolute inset-x-0 bottom-0 h-[30%] bg-[#FCF4E2]" />
                                <span className="absolute left-1.5 top-1.5 w-5 h-0.5 rounded bg-[#D29713]" />
                                <span className="absolute left-1.5 top-3 w-6 h-1 rounded bg-white" />
                            </span>
                            <span className="go text-[#94A3B8]">›</span>
                        </Link>

                        <Link
                            href="/current-affairs/videos"
                            className="ds-card flex items-center gap-3.5 bg-white border border-[#E5E7EB] rounded-[14px] px-4 py-3 min-h-[76px] no-underline"
                        >
                            <UniformIcon iconKey="ca-videos" size={42} />
                            <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                                <span className="text-[16px] font-semibold text-[#1E3A5F]">CA Videos</span>
                                <span className="text-[12px] text-[#64748B]">Monthly &amp; subject-wise classes in Study Mode</span>
                            </span>
                            <span className="go text-[#94A3B8]">›</span>
                        </Link>

                        <Link
                            href="/current-affairs/browse"
                            className="ds-card flex items-center gap-3.5 bg-white border border-[#E5E7EB] rounded-[14px] px-4 py-3 min-h-[76px] no-underline"
                        >
                            <UniformIcon iconKey="ca-browse-topic" size={42} />
                            <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                                <span className="text-[16px] font-semibold text-[#1E3A5F]">Browse Topic</span>
                                <span className="text-[12px] text-[#64748B]">Every topic, filed by subject &amp; PYQ rating</span>
                            </span>
                            <span className="go text-[#94A3B8]">›</span>
                        </Link>
                    </div>
                </section>

                {/* ─── BURNING ISSUES ─── */}
                <section aria-labelledby="ca-burning" className="flex flex-col gap-3.5 pt-2">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2
                            id="ca-burning"
                            className="m-0 font-serif text-[13px] font-bold tracking-[2px] uppercase text-[#64748B]"
                        >
                            Burning issues
                        </h2>
                        <div role="group" aria-label="Filter by GS paper" className="flex flex-wrap gap-2">
                            {gsChips.map((c) => {
                                const on = gsChip === c.key;
                                return (
                                    <button
                                        key={c.key}
                                        type="button"
                                        aria-pressed={on}
                                        onClick={() => setGsChip(c.key)}
                                        className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-[13px] cursor-pointer transition ${
                                            on
                                                ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white font-semibold'
                                                : 'border-[#E5E7EB] bg-white text-[#1E3A5F] font-medium hover:border-[#1E3A5F]'
                                        }`}
                                    >
                                        <span>{c.label}</span>
                                        <span className={`text-[11px] ${on ? 'text-[#CBD5E1]' : 'text-[#64748B]'}`}>
                                            {c.count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {filteredBurning.length === 0 ? (
                        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 text-center">
                            <p className="text-[14px] text-[#64748B] m-0">
                                {burningIssues.length === 0
                                    ? 'No burning issue compilations published yet. Check back or browse Daily Mains issues.'
                                    : `No burning issues matching ${gsChip}.`}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {(showAllBurning ? filteredBurning : filteredBurning.slice(0, 8)).map((b, i) => {
                                    const grad = GRADIENT_THEMES[i % GRADIENT_THEMES.length];
                                    const label = b.topic || b.title || 'Burning Issue';
                                    const count = Array.isArray(b.articles) ? b.articles.length : 1;
                                    const dateStr = b.date || b.createdAt;
                                    const fmt = dateStr
                                        ? new Date(dateStr).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
                                        : '';
                                    return (
                                        <Link
                                            key={b._id}
                                            href={`/burning-issues?id=${encodeURIComponent(b._id)}`}
                                            className={`relative h-[280px] md:h-[310px] rounded-2xl overflow-hidden bg-gradient-to-br ${grad} text-white no-underline block group`}
                                        >
                                            <span className="absolute top-2.5 left-2.5 h-[22px] px-2 inline-flex items-center rounded-md bg-white/15 text-[11px] font-bold tracking-wide">
                                                {b.gsPaper || 'GS'}
                                            </span>
                                            <span className="absolute top-2.5 right-2.5 h-[22px] px-2 inline-flex items-center gap-1 rounded-md bg-slate-900/55 text-[11px] font-semibold">
                                                {count} articles
                                            </span>
                                            <span className="absolute inset-x-0 bottom-0 pt-9 px-3.5 pb-3.5 bg-gradient-to-t from-slate-950/90 via-slate-900/60 to-transparent flex flex-col gap-1.5">
                                                <span className="w-6 h-[3px] rounded bg-[#D97706]" />
                                                <span className="font-serif text-[20px] leading-snug font-bold group-hover:underline">
                                                    {label}
                                                </span>
                                                {fmt && <span className="text-[12px] text-slate-200">{fmt}</span>}
                                            </span>
                                        </Link>
                                    );
                                })}
                            </div>
                            {filteredBurning.length > 8 && (
                                <div className="flex flex-col items-center gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowAllBurning((v) => !v)}
                                        className="h-11 px-7 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#FAFAF8] text-[#1E3A5F] text-[14px] font-semibold cursor-pointer"
                                    >
                                        {showAllBurning ? 'Show fewer issues' : 'Load more issues'}
                                    </button>
                                    <p className="m-0 text-[13px] text-[#64748B]">
                                        Showing {showAllBurning ? filteredBurning.length : 8} of {filteredBurning.length} burning issues
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </section>
            </main>

            <Footer minimal />
        </div>
    );
}
