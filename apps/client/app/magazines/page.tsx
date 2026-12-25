'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import CaSubNav from '@/components/ca/CaSubNav';
import UniformIcon from '@/components/icons/UniformIcon';
import Footer from '@/components/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

const getFullUrl = (url: string) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

interface StudyMagazineBook {
    bookId: string;
    bookType: 'textbook' | 'ca_prelims' | 'ca_mains';
    moduleType: string;
    title: string;
    subtitle?: string;
    category?: string;
    gsPaper?: string;
    subject?: string;
    iconKey?: string;
    chapterCount?: number;
    publishedAt?: string;
    updatedAt?: string;
}

interface LegacyPdfMagazine {
    _id: string;
    title: string;
    pdfUrl: string;
    category: string;
    year: number;
    month: string;
}

const COVER_STYLES = [
    { bg: '#163C68', bar: '#D29713', footerText: '#163C68', tag: 'Prelims', sub: 'Monthly Magazine' },
    { bg: '#134E4A', bar: '#E9C46A', footerText: '#134E4A', tag: 'Mains', sub: 'Monthly Magazine' },
    { bg: '#1E3A5F', bar: '#D97706', footerText: '#1E3A5F', tag: 'Infographic', sub: 'Mains · Visual' },
    { bg: '#334155', bar: '#D29713', footerText: '#334155', tag: 'Compilation', sub: 'Subject-wise' },
];

export default function MagazinesPage() {
    const [studyMagazines, setStudyMagazines] = useState<StudyMagazineBook[]>([]);
    const [pdfMagazines, setPdfMagazines] = useState<LegacyPdfMagazine[]>([]);
    const [loading, setLoading] = useState(true);
    const [examFilter, setExamFilter] = useState<'all' | 'prelims' | 'mains'>('all');
    const [cadenceFilter, setCadenceFilter] = useState<'all' | 'monthly' | 'yearly'>('all');
    const [showPdfArchive, setShowPdfArchive] = useState(false);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        Promise.all([
            fetch(`${API_URL}/api/study-books?moduleType=ca_magazine`)
                .then((r) => r.json())
                .catch(() => ({ success: false, data: [] })),
            fetch(`${API_URL}/api/magazines?limit=100`)
                .then((r) => r.json())
                .catch(() => ({ success: false, data: [] })),
        ])
            .then(([sbData, pdfData]) => {
                if (cancelled) return;
                if (sbData?.success && Array.isArray(sbData.data)) setStudyMagazines(sbData.data);
                if (pdfData?.success && Array.isArray(pdfData.data)) setPdfMagazines(pdfData.data);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const latestCovers = useMemo(() => studyMagazines.slice(0, 4), [studyMagazines]);

    const filteredStudyMagazines = useMemo(() => {
        return studyMagazines.filter((m) => {
            const cat = `${m.category || ''} ${m.bookType} ${m.title}`.toLowerCase();
            if (examFilter === 'prelims' && m.bookType !== 'ca_prelims' && !cat.includes('prelims')) return false;
            if (examFilter === 'mains' && m.bookType !== 'ca_mains' && !cat.includes('mains')) return false;
            if (cadenceFilter === 'yearly' && !cat.includes('year') && !cat.includes('compil')) return false;
            if (cadenceFilter === 'monthly' && (cat.includes('year') || cat.includes('compil'))) return false;
            return true;
        });
    }, [studyMagazines, examFilter, cadenceFilter]);

    return (
        <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1E3A5F]">
            <CaSubNav active="magazines" />

            <main className="max-w-[1240px] w-full mx-auto px-4 md:px-6 py-5 md:py-7 pb-14 flex flex-col gap-7 flex-1">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 className="m-0 font-serif text-[24px] md:text-[30px] font-bold text-[#1E3A5F]">
                            Current Affairs Magazines
                        </h1>
                        <p className="m-0 mt-1 text-[14px] text-[#64748B]">
                            Published in interactive Study Mode with highlights, synced notes &amp; topic-linked MCQs / Mains practice.
                        </p>
                    </div>
                </div>

                {/* Latest Issues 3:4 Cover Grid (CA-MAG-D.dc.html) */}
                {!loading && latestCovers.length > 0 && (
                    <section aria-labelledby="mag-latest" className="flex flex-col gap-3">
                        <h2
                            id="mag-latest"
                            className="m-0 font-serif text-[13px] font-bold tracking-[2px] uppercase text-[#64748B]"
                        >
                            Latest issues
                        </h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-7">
                            {latestCovers.map((book, idx) => {
                                const st = COVER_STYLES[idx % COVER_STYLES.length];
                                const labelType =
                                    book.bookType === 'ca_prelims'
                                        ? 'Prelims'
                                        : book.bookType === 'ca_mains'
                                        ? 'Mains'
                                        : st.tag;
                                return (
                                    <Link
                                        key={book.bookId}
                                        href={`/study/${encodeURIComponent(book.bookId)}`}
                                        className="block no-underline group"
                                    >
                                        <span
                                            className="relative block aspect-[3/4] rounded-lg overflow-hidden shadow-[0_4px_12px_rgba(15,23,42,0.18)] group-hover:-translate-y-1 transition-transform"
                                            style={{ background: st.bg }}
                                        >
                                            <span className="absolute left-4 right-4 top-5 flex flex-col gap-2.5">
                                                <span className="text-[10px] font-bold tracking-[2px] text-[#FCF4E2]">
                                                    SHAILAJA IAS
                                                </span>
                                                <span className="w-7 h-[3px] rounded" style={{ background: st.bar }} />
                                                <span className="font-serif text-[22px] md:text-[28px] leading-[1.1] font-bold text-white">
                                                    {labelType}
                                                </span>
                                                <span className="text-[12.5px] text-slate-200 line-clamp-2">
                                                    {book.subtitle || `${book.chapterCount || 0} chapters · Study Mode`}
                                                </span>
                                            </span>
                                            <span
                                                className="absolute inset-x-0 bottom-0 h-[24%] bg-[#FCF4E2] flex items-center px-4 text-[13px] md:text-[14px] font-bold leading-tight"
                                                style={{ color: st.footerText }}
                                            >
                                                <span className="line-clamp-2">{book.title}</span>
                                            </span>
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* Prelims / Mains Grouped Browse Boxes (CA-MAG-D.dc.html) */}
                <section aria-labelledby="mag-all" className="flex flex-col gap-3.5">
                    <h2
                        id="mag-all"
                        className="m-0 font-serif text-[13px] font-bold tracking-[2px] uppercase text-[#64748B]"
                    >
                        Browse by edition
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Prelims Group */}
                        <div className="flex flex-col bg-[#FFFBF0] border border-[#F1E2BE] rounded-2xl overflow-hidden">
                            <h3 className="m-0 px-5 pt-4 pb-3 font-serif text-[20px] font-bold text-[#1E3A5F]">
                                Prelims
                            </h3>
                            <button
                                type="button"
                                onClick={() => {
                                    setExamFilter('prelims');
                                    setCadenceFilter('monthly');
                                }}
                                className="flex items-center gap-3.5 px-5 py-3 min-h-[72px] border-0 border-t border-[#F4E9CF] bg-transparent text-left cursor-pointer hover:bg-[#FEF3C7]/40"
                            >
                                <UniformIcon iconKey="ca-magazines" size={40} />
                                <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                                    <span className="text-[16px] font-semibold text-[#1E3A5F]">Monthly magazines</span>
                                    <span className="text-[13px] text-[#64748B]">Topics + linked PYQs &amp; practice MCQs</span>
                                </span>
                                <span className="w-9 h-9 rounded-full bg-white border border-[#FDE7C2] text-[#B45309] inline-flex items-center justify-center shrink-0">
                                    ›
                                </span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setExamFilter('prelims');
                                    setCadenceFilter('yearly');
                                }}
                                className="flex items-center gap-3.5 px-5 py-3 min-h-[72px] border-0 border-t border-[#F4E9CF] bg-transparent text-left cursor-pointer hover:bg-[#FEF3C7]/40"
                            >
                                <UniformIcon iconKey="all-subjects" size={40} />
                                <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                                    <span className="text-[16px] font-semibold text-[#1E3A5F]">Yearly compilations</span>
                                    <span className="text-[13px] text-[#64748B]">Shared topic ink syncs across monthly &amp; yearly</span>
                                </span>
                                <span className="w-9 h-9 rounded-full bg-white border border-[#FDE7C2] text-[#B45309] inline-flex items-center justify-center shrink-0">
                                    ›
                                </span>
                            </button>
                        </div>

                        {/* Mains Group */}
                        <div className="flex flex-col bg-[#F1F8F7] border border-[#CFE5E1] rounded-2xl overflow-hidden">
                            <h3 className="m-0 px-5 pt-4 pb-3 font-serif text-[20px] font-bold text-[#1E3A5F]">
                                Mains
                            </h3>
                            <button
                                type="button"
                                onClick={() => {
                                    setExamFilter('mains');
                                    setCadenceFilter('monthly');
                                }}
                                className="flex items-center gap-3.5 px-5 py-3 min-h-[72px] border-0 border-t border-[#DCEDEA] bg-transparent text-left cursor-pointer hover:bg-teal-50"
                            >
                                <UniformIcon iconKey="ca-mains-mag" size={40} />
                                <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                                    <span className="text-[16px] font-semibold text-[#1E3A5F]">Monthly magazines</span>
                                    <span className="text-[13px] text-[#64748B]">Question-first Q&amp;A with collapsible model notes</span>
                                </span>
                                <span className="w-9 h-9 rounded-full bg-white border border-[#CFE5E1] text-[#0F766E] inline-flex items-center justify-center shrink-0">
                                    ›
                                </span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setExamFilter('mains');
                                    setCadenceFilter('yearly');
                                }}
                                className="flex items-center gap-3.5 px-5 py-3 min-h-[72px] border-0 border-t border-[#DCEDEA] bg-transparent text-left cursor-pointer hover:bg-teal-50"
                            >
                                <UniformIcon iconKey="ca-infographic" size={40} />
                                <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                                    <span className="text-[16px] font-semibold text-[#1E3A5F]">Yearly compilations</span>
                                    <span className="text-[13px] text-[#64748B]">GS-wise consolidated answer structures</span>
                                </span>
                                <span className="w-9 h-9 rounded-full bg-white border border-[#CFE5E1] text-[#0F766E] inline-flex items-center justify-center shrink-0">
                                    ›
                                </span>
                            </button>
                        </div>
                    </div>
                </section>

                {/* Filterable Study Mode Magazines List */}
                <section className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="m-0 font-serif text-[20px] font-bold text-[#1E3A5F]">
                            All Study-Mode Magazines ({filteredStudyMagazines.length})
                        </h2>
                        <div className="flex flex-wrap gap-2">
                            {(['all', 'prelims', 'mains'] as const).map((f) => (
                                <button
                                    key={f}
                                    type="button"
                                    onClick={() => setExamFilter(f)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                                        examFilter === f
                                            ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                                            : 'bg-white text-[#475569] border-[#E5E7EB]'
                                    }`}
                                >
                                    {f === 'all' ? 'All Exams' : f === 'prelims' ? 'Prelims' : 'Mains'}
                                </button>
                            ))}
                            {(['all', 'monthly', 'yearly'] as const).map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setCadenceFilter(c)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                                        cadenceFilter === c
                                            ? 'bg-[#D29713] text-white border-[#D29713]'
                                            : 'bg-white text-[#475569] border-[#E5E7EB]'
                                    }`}
                                >
                                    {c === 'all' ? 'All Frequencies' : c === 'monthly' ? 'Monthly' : 'Yearly'}
                                </button>
                            ))}
                        </div>
                    </div>

                    {loading ? (
                        <div className="py-10 flex justify-center">
                            <div className="w-8 h-8 rounded-full border-2 border-[#163C68] border-t-transparent animate-spin" />
                        </div>
                    ) : filteredStudyMagazines.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center">
                            <p className="text-[14px] text-[#64748B] m-0">
                                {studyMagazines.length === 0
                                    ? 'No Study-Mode CA Magazines published yet. Admins can upload and publish workbooks from Study Book Desk.'
                                    : 'No Study-Mode magazines match the selected filter.'}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                            {filteredStudyMagazines.map((book) => (
                                <Link
                                    key={book.bookId}
                                    href={`/study/${encodeURIComponent(book.bookId)}`}
                                    className="ds-card flex items-center gap-3.5 p-4 rounded-[14px] bg-white border border-[#E5E7EB] no-underline"
                                >
                                    <UniformIcon
                                        iconKey={
                                            book.iconKey ||
                                            (book.bookType === 'ca_mains' ? 'ca-mains-mag' : 'ca-magazines')
                                        }
                                        size={38}
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                                            <span>{book.bookType === 'ca_mains' ? 'Mains CA' : 'Prelims CA'}</span>
                                            {book.subject && <span>· {book.subject}</span>}
                                        </div>
                                        <div className="text-[15.5px] font-semibold text-[#1E3A5F] truncate mt-0.5">
                                            {book.title}
                                        </div>
                                        <div className="text-[12px] text-[#0F766E] font-medium mt-0.5">
                                            Open in Study Mode ({book.chapterCount || 0} chapters)
                                        </div>
                                    </div>
                                    <span className="go text-[#94A3B8]">›</span>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>

                {/* Legacy PDF Archive Collapse (preserves backward compatibility) */}
                {pdfMagazines.length > 0 && (
                    <section className="pt-2 border-t border-[#E5E7EB]">
                        <button
                            type="button"
                            onClick={() => setShowPdfArchive((s) => !s)}
                            className="flex items-center justify-between w-full py-2 text-left text-[14px] font-semibold text-[#64748B] hover:text-[#1E3A5F] cursor-pointer"
                        >
                            <span>Legacy PDF Magazine Archive ({pdfMagazines.length} issues)</span>
                            <span>{showPdfArchive ? '▾' : '▸'}</span>
                        </button>
                        {showPdfArchive && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">
                                {pdfMagazines.map((mag) => (
                                    <div
                                        key={mag._id}
                                        className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white border border-[#E5E7EB]"
                                    >
                                        <div className="min-w-0">
                                            <div className="text-[11px] text-[#64748B] font-medium">
                                                {mag.month} {mag.year} · {mag.category.replace('_', ' ')}
                                            </div>
                                            <div className="text-[14px] font-semibold text-[#1E3A5F] truncate">
                                                {mag.title}
                                            </div>
                                        </div>
                                        <Link
                                            href={`/magazines/reader?url=${encodeURIComponent(getFullUrl(mag.pdfUrl))}&title=${encodeURIComponent(mag.title)}`}
                                            className="px-3 py-1.5 rounded-lg bg-[#163C68]/10 text-[#163C68] text-xs font-semibold no-underline shrink-0"
                                        >
                                            Open PDF
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </main>

            <Footer minimal />
        </div>
    );
}
