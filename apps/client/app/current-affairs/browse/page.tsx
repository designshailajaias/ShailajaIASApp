'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import Footer from '@/components/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface BrowseArticle {
    _id: string;
    title: string;
    articleType: 'prelims' | 'mains';
    tags?: string[];
    date: string;
}

interface BrowseBurning {
    _id: string;
    topic?: string;
    title?: string;
    gsPaper?: string;
    date?: string;
    createdAt?: string;
}

export default function CaBrowseTopicPage() {
    const [tab, setTab] = useState<'pre' | 'mains' | 'burn'>('pre');
    const [subjectFilter, setSubjectFilter] = useState('all');
    const [yearFilter, setYearFilter] = useState('all');
    const [monthFilter, setMonthFilter] = useState('all');
    const [shown, setShown] = useState(20);

    const [articles, setArticles] = useState<BrowseArticle[]>([]);
    const [burning, setBurning] = useState<BrowseBurning[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        Promise.all([
            fetch(`${API_URL}/api/articles?limit=150`)
                .then((r) => r.json())
                .catch(() => ({ success: false, data: [] })),
            fetch(`${API_URL}/api/burning-issues?limit=60`)
                .then((r) => r.json())
                .catch(() => ({ success: false, data: [] })),
        ])
            .then(([artRes, burnRes]) => {
                if (cancelled) return;
                if (artRes?.success && Array.isArray(artRes.data)) setArticles(artRes.data);
                if (burnRes?.success && Array.isArray(burnRes.data)) setBurning(burnRes.data);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const currentRows = useMemo(() => {
        if (tab === 'burn') {
            return burning.map((b) => {
                const rawDate = b.date || b.createdAt || new Date().toISOString();
                const d = new Date(rawDate);
                return {
                    id: b._id,
                    title: b.topic || b.title || 'Burning Issue',
                    tag: b.gsPaper || 'GS',
                    date: rawDate,
                    year: String(d.getFullYear()),
                    month: String(d.getMonth() + 1),
                    href: `/burning-issues?id=${encodeURIComponent(b._id)}`,
                };
            });
        }

        const wantType = tab === 'pre' ? 'prelims' : 'mains';
        return articles
            .filter((a) => a.articleType === wantType)
            .map((a) => {
                const d = new Date(a.date);
                const y = isNaN(d.getTime()) ? '' : String(d.getFullYear());
                const m = isNaN(d.getTime()) ? '' : String(d.getMonth() + 1);
                const iso = isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
                return {
                    id: a._id,
                    title: a.title,
                    tag: a.tags?.[0] || (wantType === 'prelims' ? 'Prelims' : 'Mains'),
                    date: a.date,
                    year: y,
                    month: m,
                    href: `/${wantType === 'prelims' ? 'daily-prelims' : 'daily-mains'}?date=${iso}`,
                };
            });
    }, [tab, articles, burning]);

    const availableTags = useMemo(() => {
        const set = new Set<string>();
        currentRows.forEach((r) => {
            if (r.tag) set.add(r.tag);
        });
        return ['all', ...Array.from(set).sort()];
    }, [currentRows]);

    const availableYears = useMemo(() => {
        const set = new Set<string>();
        currentRows.forEach((r) => {
            if (r.year) set.add(r.year);
        });
        return ['all', ...Array.from(set).sort((a, b) => Number(b) - Number(a))];
    }, [currentRows]);

    const filteredRows = useMemo(() => {
        return currentRows.filter((r) => {
            if (subjectFilter !== 'all' && r.tag !== subjectFilter) return false;
            if (yearFilter !== 'all' && r.year !== yearFilter) return false;
            if (monthFilter !== 'all' && r.month !== monthFilter) return false;
            return true;
        });
    }, [currentRows, subjectFilter, yearFilter, monthFilter]);

    const visibleRows = filteredRows.slice(0, shown);

    return (
        <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1E3A5F]">
            {/* Sticky Dual Header (Browse Topic Tabs + Subject Strip matching CA-BT-D.dc.html) */}
            <div className="sticky top-0 z-20 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
                <div className="border-b border-[#F1F5F9]">
                    <div className="max-w-[1240px] mx-auto px-4 md:px-6 h-[52px] flex items-stretch overflow-x-auto strip">
                        <nav aria-label="Browse Topic sections" className="flex items-center gap-2.5 self-stretch min-w-0">
                            <Link href="/current-affairs" className="text-[#64748B] hover:text-[#B45309] no-underline text-[13px] font-medium whitespace-nowrap">
                                Current Affairs
                            </Link>
                            <span aria-hidden="true" className="inline-flex">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.25" strokeLinecap="round">
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </span>
                            <span className="text-[#64748B] text-[13px] font-medium whitespace-nowrap">Browse Topic</span>
                            <span aria-hidden="true" className="inline-flex">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.25" strokeLinecap="round">
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </span>
                            <span className="flex self-stretch gap-6 ml-0.5">
                                {([['pre', 'Prelims'], ['mains', 'Mains'], ['burn', 'Burning Issues']] as const).map(([k, lbl]) => (
                                    <button
                                        key={k}
                                        type="button"
                                        onClick={() => {
                                            setTab(k);
                                            setSubjectFilter('all');
                                            setShown(20);
                                        }}
                                        className={`inline-flex items-center self-stretch pt-[3px] border-0 bg-transparent border-b-[3.5px] text-[14px] whitespace-nowrap cursor-pointer ${
                                            tab === k
                                                ? 'border-[#D97706] text-[#1E3A5F] font-bold'
                                                : 'border-transparent text-[#475569] font-medium'
                                        }`}
                                    >
                                        {lbl}
                                    </button>
                                ))}
                            </span>
                        </nav>
                    </div>
                </div>

                {/* Subject / GS Filter Strip */}
                <div className="border-b border-[#E5E7EB]">
                    <div className="max-w-[1240px] mx-auto px-4 md:px-6 h-[44px] flex items-stretch gap-5 overflow-x-auto strip">
                        {availableTags.map((tag) => (
                            <button
                                key={tag}
                                type="button"
                                onClick={() => {
                                    setSubjectFilter(tag);
                                    setShown(20);
                                }}
                                className={`inline-flex items-center self-stretch pt-[3px] border-0 bg-transparent border-b-[3px] text-[13px] whitespace-nowrap cursor-pointer ${
                                    subjectFilter === tag
                                        ? 'border-[#D97706] text-[#1E3A5F] font-bold'
                                        : 'border-transparent text-[#475569] font-medium'
                                }`}
                            >
                                {tag === 'all' ? 'All subjects' : tag}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <main className="max-w-[1240px] w-full mx-auto px-4 md:px-6 py-6 pb-16 flex flex-col gap-5 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <h1 className="m-0 font-serif text-[24px] md:text-[28px] font-bold text-[#1E3A5F]">
                        {tab === 'pre'
                            ? 'Prelims Current Affairs Archive'
                            : tab === 'mains'
                            ? 'Mains Issues Archive'
                            : 'Burning Issues Archive'}
                    </h1>
                    <div className="flex flex-wrap gap-2">
                        <select
                            aria-label="Filter by Year"
                            value={yearFilter}
                            onChange={(e) => setYearFilter(e.target.value)}
                            className="h-10 px-3 border border-[#E5E7EB] rounded-[10px] bg-white text-[#1E3A5F] text-[13px] font-medium"
                        >
                            {availableYears.map((y) => (
                                <option key={y} value={y}>
                                    {y === 'all' ? 'All years' : y}
                                </option>
                            ))}
                        </select>
                        <select
                            aria-label="Filter by Month"
                            value={monthFilter}
                            onChange={(e) => setMonthFilter(e.target.value)}
                            className="h-10 px-3 border border-[#E5E7EB] rounded-[10px] bg-white text-[#1E3A5F] text-[13px] font-medium"
                        >
                            <option value="all">All months</option>
                            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(
                                (m, i) => (
                                    <option key={m} value={String(i + 1)}>
                                        {m}
                                    </option>
                                )
                            )}
                        </select>
                    </div>
                </div>

                <div className="max-w-[900px] flex flex-col gap-3">
                    {loading ? (
                        <div className="py-12 flex justify-center">
                            <div className="w-8 h-8 rounded-full border-2 border-[#163C68] border-t-transparent animate-spin" />
                        </div>
                    ) : visibleRows.length === 0 ? (
                        <div className="flex flex-col items-center gap-2.5 p-10 bg-white border border-[#E5E7EB] rounded-[14px] text-center">
                            <span className="text-[15px] font-semibold text-[#1E3A5F]">Nothing matches these filters</span>
                            <span className="text-[13px] text-[#64748B]">Try another month or subject.</span>
                            <button
                                type="button"
                                onClick={() => {
                                    setSubjectFilter('all');
                                    setYearFilter('all');
                                    setMonthFilter('all');
                                }}
                                className="h-10 px-4 rounded-full border border-[#D97706] bg-white text-[#B45309] text-[13px] font-bold cursor-pointer"
                            >
                                Clear filters
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="bg-white border border-[#E5E7EB] rounded-[14px] overflow-hidden divide-y divide-[#F1F5F9]">
                                {visibleRows.map((row) => {
                                    const fmtDate = row.date
                                        ? new Date(row.date).toLocaleDateString('en-IN', {
                                              day: 'numeric',
                                              month: 'short',
                                              year: 'numeric',
                                          })
                                        : '';
                                    return (
                                        <Link
                                            key={row.id}
                                            href={row.href}
                                            className="ds-row flex items-center gap-3 px-4 py-3.5 no-underline"
                                        >
                                            <span className="flex-1 min-w-0 flex flex-col gap-1">
                                                <span className="text-[15.5px] font-semibold text-[#1E3A5F] leading-snug">
                                                    {row.title}
                                                </span>
                                                <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-[#64748B]">
                                                    <span>{row.tag}</span>
                                                    {fmtDate && <span className="font-medium normal-case">· {fmtDate}</span>}
                                                </span>
                                            </span>
                                            <span className="go text-[#94A3B8] shrink-0">›</span>
                                        </Link>
                                    );
                                })}
                            </div>

                            {filteredRows.length > visibleRows.length && (
                                <div className="flex flex-col items-center gap-1.5 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setShown((s) => s + 20)}
                                        className="h-11 px-6 rounded-full border border-[#D97706] bg-white text-[#B45309] text-[14px] font-bold cursor-pointer"
                                    >
                                        Load more
                                    </button>
                                    <span className="text-[12px] text-[#64748B]">
                                        Showing {visibleRows.length} of {filteredRows.length}
                                    </span>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>

            <Footer minimal />
        </div>
    );
}
