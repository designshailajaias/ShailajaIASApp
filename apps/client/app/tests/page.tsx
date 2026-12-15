'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import TestsSubNav from '@/components/tests/TestsSubNav';
import UniformIcon from '@/components/icons/UniformIcon';
import Footer from '@/components/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function TestsPage() {
    const [ptsCount, setPtsCount] = useState<number | null>(null);
    const [mtsCount, setMtsCount] = useState<number | null>(null);
    const [mpCount, setMpCount] = useState<number | null>(null);

    useEffect(() => {
        let cancelled = false;
        fetch(`${API_URL}/api/test-series`)
            .then((r) => r.json())
            .then((d) => {
                if (!cancelled && d.success && Array.isArray(d.data)) setPtsCount(d.data.length);
            })
            .catch(() => {});
        fetch(`${API_URL}/api/mains-test-series`)
            .then((r) => r.json())
            .then((d) => {
                if (!cancelled && d.success && Array.isArray(d.data)) setMtsCount(d.data.length);
            })
            .catch(() => {});
        fetch(`${API_URL}/api/mains-practice-tests`)
            .then((r) => r.json())
            .then((d) => {
                if (!cancelled && d.success && Array.isArray(d.data)) setMpCount(d.data.length);
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1E3A5F]">
            <TestsSubNav active="hub" />

            <main className="max-w-[1240px] w-full mx-auto px-4 md:px-6 py-6 md:py-8 pb-16 flex flex-col gap-6 flex-1">
                <h1 className="sr-only">Tests</h1>

                {/* Two-Column Grouped Prelims & Mains Grid (T-Landing-D / T-Landing-M) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                    {/* PRELIMS GROUP */}
                    <div className="flex flex-col bg-[#FFFBF0] border border-[#F1E2BE] rounded-2xl overflow-hidden">
                        <h2 className="m-0 px-5 md:px-[22px] pt-4 pb-3 font-serif text-[20px] font-bold text-[#1E3A5F]">
                            Prelims
                        </h2>

                        <Link
                            href="/tests/prelims-test-series"
                            className="ds-row flex items-center gap-4 px-5 md:px-[22px] py-4.5 min-h-[84px] border-t border-[#F4E9CF] no-underline"
                        >
                            <UniformIcon iconKey="test-series-clock" size={44} />
                            <span className="flex-1 min-w-0 flex flex-col gap-1">
                                <span className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[17px] font-semibold text-[#1E3A5F]">
                                        Prelims Test Series
                                    </span>
                                    <span className="text-[10px] font-bold tracking-[1px] text-[#0F766E] bg-[#E6F4F1] rounded-full px-2 py-0.5 leading-none">
                                        FREE
                                    </span>
                                </span>
                                <span className="text-[14px] text-[#64748B]">
                                    Scheduled sectional, revision &amp; full-length tests
                                    {ptsCount !== null ? ` · ${ptsCount} series` : ''}
                                </span>
                            </span>
                            <span className="go w-9 h-9 rounded-full bg-white border border-[#FDE7C2] text-[#B45309] inline-flex items-center justify-center shrink-0">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </span>
                        </Link>

                        <Link
                            href="/tests/prelims-practice-test"
                            className="ds-row flex items-center gap-4 px-5 md:px-[22px] py-4.5 min-h-[84px] border-t border-[#F4E9CF] no-underline"
                        >
                            <UniformIcon iconKey="tests" size={44} />
                            <span className="flex-1 min-w-0 flex flex-col gap-1">
                                <span className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[17px] font-semibold text-[#1E3A5F]">
                                        Prelims Practice
                                    </span>
                                    <span className="text-[10px] font-bold tracking-[1px] text-[#0F766E] bg-[#E6F4F1] rounded-full px-2 py-0.5 leading-none">
                                        FREE
                                    </span>
                                </span>
                                <span className="text-[14px] text-[#64748B]">
                                    Subject-wise &amp; topic-wise tests for rapid revision
                                </span>
                            </span>
                            <span className="go w-9 h-9 rounded-full bg-white border border-[#FDE7C2] text-[#B45309] inline-flex items-center justify-center shrink-0">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </span>
                        </Link>

                        <Link
                            href="/tests/ca-prelims"
                            className="ds-row flex items-center gap-4 px-5 md:px-[22px] py-4.5 min-h-[84px] border-t border-[#F4E9CF] no-underline"
                        >
                            <UniformIcon iconKey="ca-daily-quiz" size={44} />
                            <span className="flex-1 min-w-0 flex flex-col gap-1">
                                <span className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[17px] font-semibold text-[#1E3A5F]">
                                        CA Prelims Tests
                                    </span>
                                    <span className="text-[10px] font-bold tracking-[1px] text-[#0F766E] bg-[#E6F4F1] rounded-full px-2 py-0.5 leading-none">
                                        FREE
                                    </span>
                                </span>
                                <span className="text-[14px] text-[#64748B]">
                                    Current Affairs topic-wise Prelims MCQ tests
                                </span>
                            </span>
                            <span className="go w-9 h-9 rounded-full bg-white border border-[#FDE7C2] text-[#B45309] inline-flex items-center justify-center shrink-0">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </span>
                        </Link>
                    </div>

                    {/* MAINS GROUP */}
                    <div className="flex flex-col bg-[#F1F8F7] border border-[#CFE5E1] rounded-2xl overflow-hidden">
                        <h2 className="m-0 px-5 md:px-[22px] pt-4 pb-3 font-serif text-[20px] font-bold text-[#1E3A5F]">
                            Mains
                        </h2>

                        <Link
                            href="/tests/mains-test-series"
                            className="ds-row flex items-center gap-4 px-5 md:px-[22px] py-4.5 min-h-[84px] border-t border-[#DCEDEA] no-underline"
                        >
                            <UniformIcon iconKey="evaluations" size={44} />
                            <span className="flex-1 min-w-0 flex flex-col gap-1">
                                <span className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[17px] font-semibold text-[#1E3A5F]">
                                        Mains Test Series
                                    </span>
                                    <span className="text-[10px] font-bold tracking-[1px] text-[#0F766E] bg-[#E6F4F1] rounded-full px-2 py-0.5 leading-none">
                                        FREE
                                    </span>
                                </span>
                                <span className="text-[14px] text-[#64748B]">
                                    Scheduled sectional, ethics &amp; full-length answer writing
                                    {mtsCount !== null ? ` · ${mtsCount} series` : ''}
                                </span>
                            </span>
                            <span className="go w-9 h-9 rounded-full bg-white border border-[#CFE5E1] text-[#0F766E] inline-flex items-center justify-center shrink-0">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </span>
                        </Link>

                        <Link
                            href="/tests/mains-practice-test"
                            className="ds-row flex items-center gap-4 px-5 md:px-[22px] py-4.5 min-h-[84px] border-t border-[#DCEDEA] no-underline"
                        >
                            <UniformIcon iconKey="ethics-case-studies" size={44} />
                            <span className="flex-1 min-w-0 flex flex-col gap-1">
                                <span className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[17px] font-semibold text-[#1E3A5F]">
                                        Mains Practice
                                    </span>
                                    <span className="text-[10px] font-bold tracking-[1px] text-[#0F766E] bg-[#E6F4F1] rounded-full px-2 py-0.5 leading-none">
                                        FREE
                                    </span>
                                </span>
                                <span className="text-[14px] text-[#64748B]">
                                    Subject-wise &amp; topic-wise answer writing practice
                                    {mpCount !== null ? ` · ${mpCount} tests` : ''}
                                </span>
                            </span>
                            <span className="go w-9 h-9 rounded-full bg-white border border-[#CFE5E1] text-[#0F766E] inline-flex items-center justify-center shrink-0">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </span>
                        </Link>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
