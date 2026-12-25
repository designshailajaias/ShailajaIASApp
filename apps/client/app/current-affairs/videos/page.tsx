'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import CaSubNav from '@/components/ca/CaSubNav';
import UniformIcon from '@/components/icons/UniformIcon';
import Footer from '@/components/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface StudyCaBook {
    bookId: string;
    bookType: 'textbook' | 'ca_prelims' | 'ca_mains';
    title: string;
    subtitle?: string;
    category?: string;
    gsPaper?: string;
    subject?: string;
    iconKey?: string;
    chapterCount?: number;
    totalDurationSeconds?: number;
    publishedAt?: string;
    createdAt?: string;
}

const STRIPE_COLORS = ['#163C68', '#0F766E', '#D29713', '#B45309'];

export default function CaVideosPage() {
    const [exam, setExam] = useState<'prelims' | 'mains'>('prelims');
    const [cadence, setCadence] = useState<'monthly' | 'yearly'>('monthly');
    const [books, setBooks] = useState<StudyCaBook[]>([]);
    const [loading, setLoading] = useState(true);
    const [collapsedYears, setCollapsedYears] = useState<Record<string, boolean>>({});

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        fetch(`${API_URL}/api/study-books?moduleType=ca_magazine`)
            .then((r) => r.json())
            .then((d) => {
                if (!cancelled && d.success && Array.isArray(d.data)) {
                    setBooks(d.data);
                }
            })
            .catch(() => {})
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const filteredBooks = useMemo(() => {
        return books.filter((b) => {
            const cat = `${b.category || ''} ${b.bookType} ${b.title}`.toLowerCase();
            if (exam === 'prelims' && b.bookType === 'ca_mains') return false;
            if (exam === 'mains' && b.bookType === 'ca_prelims') return false;
            const isYearly = cat.includes('year') || cat.includes('compil') || cat.includes('subject');
            if (cadence === 'yearly' && !isYearly) return false;
            if (cadence === 'monthly' && isYearly) return false;
            return true;
        });
    }, [books, exam, cadence]);

    const groupedByYear = useMemo(() => {
        const map = new Map<string, StudyCaBook[]>();
        filteredBooks.forEach((b) => {
            const matchYear = b.title.match(/\b(20\d{2})\b/);
            const yr = matchYear
                ? matchYear[1]
                : b.publishedAt
                ? String(new Date(b.publishedAt).getFullYear())
                : String(new Date().getFullYear());
            const arr = map.get(yr) || [];
            arr.push(b);
            map.set(yr, arr);
        });
        return Array.from(map.entries()).sort((a, b) => Number(b[0]) - Number(a[0]));
    }, [filteredBooks]);

    const examLabel = exam === 'prelims' ? 'Prelims' : 'Mains';

    return (
        <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1E3A5F]">
            {/* Sticky CA Videos Top Nav */}
            <div className="sticky top-0 z-20 bg-white border-b border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                <div className="max-w-[1240px] mx-auto px-4 md:px-6 h-[52px] flex items-stretch">
                    <nav aria-label="CA Videos sections" className="flex items-center gap-2.5 self-stretch min-w-0">
                        <Link href="/current-affairs" className="text-[#64748B] hover:text-[#B45309] no-underline text-[13px] font-medium whitespace-nowrap">
                            Current Affairs
                        </Link>
                        <span aria-hidden="true" className="inline-flex">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.25" strokeLinecap="round">
                                <path d="m9 18 6-6-6-6" />
                            </svg>
                        </span>
                        <span className="text-[#64748B] text-[13px] font-medium whitespace-nowrap">CA Videos</span>
                        <span aria-hidden="true" className="inline-flex">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.25" strokeLinecap="round">
                                <path d="m9 18 6-6-6-6" />
                            </svg>
                        </span>
                        <span className="flex self-stretch gap-6 ml-0.5">
                            {(['prelims', 'mains'] as const).map((e) => (
                                <button
                                    key={e}
                                    type="button"
                                    onClick={() => setExam(e)}
                                    className={`inline-flex items-center self-stretch pt-[3px] border-0 bg-transparent border-b-[3.5px] text-[14px] cursor-pointer ${
                                        exam === e
                                            ? 'border-[#D97706] text-[#1E3A5F] font-bold'
                                            : 'border-transparent text-[#475569] font-medium'
                                    }`}
                                >
                                    {e === 'prelims' ? 'Prelims' : 'Mains'}
                                </button>
                            ))}
                        </span>
                    </nav>
                </div>

                {/* Secondary Monthly | Yearly Strip */}
                <div className="border-t border-[#F1F5F9]">
                    <div className="max-w-[1240px] mx-auto px-4 md:px-6 h-[44px] flex items-stretch gap-7">
                        {(['monthly', 'yearly'] as const).map((c) => (
                            <button
                                key={c}
                                type="button"
                                onClick={() => setCadence(c)}
                                className={`inline-flex items-center self-stretch pt-[3px] border-0 bg-transparent border-b-[3px] text-[13px] cursor-pointer ${
                                    cadence === c
                                        ? 'border-[#D97706] text-[#1E3A5F] font-bold'
                                        : 'border-transparent text-[#475569] font-medium'
                                }`}
                            >
                                {c === 'monthly' ? 'Monthly' : 'Yearly'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <main className="max-w-[1240px] w-full mx-auto px-4 md:px-6 py-7 pb-16 flex flex-col gap-5 flex-1">
                {cadence === 'monthly' ? (
                    <>
                        <div className="flex flex-col gap-1">
                            <h1 className="m-0 font-serif text-[24px] md:text-[28px] font-bold text-[#1E3A5F]">
                                {examLabel} monthly classes
                            </h1>
                            <p className="m-0 text-[14px] text-[#64748B]">
                                Each month&apos;s magazine paired with its synchronized class in Study Mode, newest first.
                            </p>
                        </div>

                        {loading ? (
                            <div className="py-12 flex justify-center">
                                <div className="w-8 h-8 rounded-full border-2 border-[#163C68] border-t-transparent animate-spin" />
                            </div>
                        ) : groupedByYear.length === 0 ? (
                            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center">
                                <p className="text-[14px] text-[#64748B] m-0">
                                    No {examLabel} Monthly CA video courses published yet. Switch to Yearly or check Current Affairs Magazines.
                                </p>
                            </div>
                        ) : (
                            groupedByYear.map(([yr, list]) => {
                                const isOpen = !collapsedYears[yr];
                                return (
                                    <section key={yr} className="flex flex-col gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setCollapsedYears((p) => ({ ...p, [yr]: !p[yr] }))}
                                            className="flex items-center gap-3 min-h-[44px] border-0 bg-transparent text-left text-[#1E3A5F] cursor-pointer"
                                        >
                                            <span className="font-serif text-[22px] font-bold">{yr}</span>
                                            <span className="text-[13px] text-[#64748B]">{list.length} issues</span>
                                            <span className="flex-1 h-px bg-[#E5E7EB]" />
                                            <span className="text-[#64748B] text-sm">{isOpen ? '▴' : '▾'}</span>
                                        </button>
                                        {isOpen && (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {list.map((b, i) => (
                                                    <Link
                                                        key={b.bookId}
                                                        href={`/study/${encodeURIComponent(b.bookId)}`}
                                                        className="ds-card flex items-center gap-3 px-4 py-3.5 min-h-[64px] bg-white border border-[#E5E7EB] rounded-xl no-underline"
                                                        style={{ borderLeftWidth: 6, borderLeftColor: STRIPE_COLORS[i % STRIPE_COLORS.length] }}
                                                    >
                                                        <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                                                            <span className="text-[16px] font-semibold text-[#1E3A5F] truncate">
                                                                {b.title}
                                                            </span>
                                                            <span className="text-[12px] font-semibold text-[#0F766E]">
                                                                {b.chapterCount || 0} chapters · Watch &amp; annotate
                                                            </span>
                                                        </span>
                                                        <span className="go text-[#94A3B8]">›</span>
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                    </section>
                                );
                            })
                        )}
                    </>
                ) : (
                    <>
                        <div className="flex flex-col gap-1">
                            <h1 className="m-0 font-serif text-[24px] md:text-[28px] font-bold text-[#1E3A5F]">
                                {examLabel} subject-wise videos
                            </h1>
                            <p className="m-0 text-[14px] text-[#64748B]">
                                Yearly compilations arranged subject-wise inside Study Mode.
                            </p>
                        </div>

                        {loading ? (
                            <div className="py-12 flex justify-center">
                                <div className="w-8 h-8 rounded-full border-2 border-[#163C68] border-t-transparent animate-spin" />
                            </div>
                        ) : filteredBooks.length === 0 ? (
                            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center">
                                <p className="text-[14px] text-[#64748B] m-0">
                                    No {examLabel} Yearly subject video compilations published yet.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {filteredBooks.map((b) => (
                                    <Link
                                        key={b.bookId}
                                        href={`/study/${encodeURIComponent(b.bookId)}`}
                                        className="ds-card flex items-center gap-3.5 p-4 bg-white border border-[#E5E7EB] rounded-[14px] no-underline"
                                    >
                                        <UniformIcon iconKey={b.iconKey || 'ca-videos'} size={44} />
                                        <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                                            <span className="text-[16px] font-semibold text-[#1E3A5F] truncate">
                                                {b.title}
                                            </span>
                                            <span className="text-[12px] font-semibold text-[#0F766E]">
                                                {b.gsPaper || b.subject || 'Yearly'} · Study Mode
                                            </span>
                                        </span>
                                        <span className="go text-[#94A3B8]">›</span>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </>
                )}

                <div className="pt-4">
                    <Link href="/current-affairs" className="text-[13px] font-semibold text-[#B45309] no-underline hover:underline">
                        ← Back to Current Affairs Hub
                    </Link>
                </div>
            </main>

            <Footer minimal />
        </div>
    );
}
