'use client';

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import UniformIcon from '@/components/icons/UniformIcon';
import Footer from '@/components/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

const getFullUrl = (url: string) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

type ResourceTabKey = 'overview' | 'books' | 'notes' | 'pyqs' | 'toppers';

interface ResourceItem {
    _id: string;
    title: string;
    tag: string;
    pdfUrl: string;
    description?: string;
    order: number;
}

interface ResourceCategory {
    _id: string;
    title: string;
    slug: string;
    description?: string;
    icon: string;
    itemCount: number;
    items?: ResourceItem[];
}

interface StudyResourceBook {
    bookId: string;
    bookType: 'textbook' | 'ca_prelims' | 'ca_mains';
    title: string;
    subtitle?: string;
    category?: string;
    gsPaper?: string;
    subject?: string;
    iconKey?: string;
    chapterCount?: number;
}

const TAB_META: Record<
    Exclude<ResourceTabKey, 'overview'>,
    { key: Exclude<ResourceTabKey, 'overview'>; name: string; desc: string; iconKey: string }
> = {
    books: {
        key: 'books',
        name: 'Standard Text Books',
        desc: 'One complete book for each subject, in interactive Study Mode',
        iconKey: 'res-books',
    },
    notes: {
        key: 'notes',
        name: 'Revision & Value Notes',
        desc: 'Revise fast before Prelims and Mains in Study Mode',
        iconKey: 'res-notes',
    },
    pyqs: {
        key: 'pyqs',
        name: 'Solved PYQs',
        desc: 'Past UPSC CSE papers with explanations and Study Mode notes',
        iconKey: 'res-pyqs',
    },
    toppers: {
        key: 'toppers',
        name: "Toppers’ Copies",
        desc: 'Evaluated Mains answer booklets (PDF)',
        iconKey: 'res-toppers',
    },
};

function classifyBookCategory(b: StudyResourceBook): 'books' | 'notes' | 'pyqs' {
    const c = `${b.category || ''} ${b.title}`.toLowerCase();
    if (c.includes('pyq') || c.includes('previous year') || c.includes('solved paper')) return 'pyqs';
    if (c.includes('note') || c.includes('revision') || c.includes('value')) return 'notes';
    return 'books';
}

function classifyLegacyCat(cat: ResourceCategory): 'books' | 'notes' | 'pyqs' | 'toppers' | 'other' {
    const s = `${cat.slug} ${cat.title}`.toLowerCase();
    if (s.includes('topper')) return 'toppers';
    if (s.includes('pyq')) return 'pyqs';
    if (s.includes('note')) return 'notes';
    if (s.includes('book') || s.includes('ncert') || s.includes('standard')) return 'books';
    return 'other';
}

function ResourcesInner() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const rawTab = (searchParams?.get('tab') || 'overview') as ResourceTabKey;
    const activeTab: ResourceTabKey = ['books', 'notes', 'pyqs', 'toppers'].includes(rawTab)
        ? rawTab
        : 'overview';

    const [studyBooks, setStudyBooks] = useState<StudyResourceBook[]>([]);
    const [categories, setCategories] = useState<ResourceCategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [paperFilter, setPaperFilter] = useState('all');
    const [searchQ, setSearchQ] = useState('');

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        Promise.all([
            fetch(`${API_URL}/api/study-books?moduleType=resource`)
                .then((r) => r.json())
                .catch(() => ({ success: false, data: [] })),
            fetch(`${API_URL}/api/resources/categories`)
                .then((r) => r.json())
                .catch(() => ({ success: false, data: [] })),
        ])
            .then(async ([sbRes, catRes]) => {
                if (cancelled) return;
                if (sbRes?.success && Array.isArray(sbRes.data)) setStudyBooks(sbRes.data);
                if (catRes?.success && Array.isArray(catRes.data)) {
                    const cats: ResourceCategory[] = catRes.data;
                    // Eager-load items for categories so search & filters work smoothly
                    const hydrated = await Promise.all(
                        cats.map(async (c) => {
                            try {
                                const r = await fetch(`${API_URL}/api/resources/categories/${c._id}`);
                                const d = await r.json();
                                return d.success && d.data?.items ? { ...c, items: d.data.items } : c;
                            } catch {
                                return c;
                            }
                        })
                    );
                    if (!cancelled) setCategories(hydrated);
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const setTab = (tab: ResourceTabKey) => {
        setPaperFilter('all');
        setSearchQ('');
        if (tab === 'overview') router.push('/resources');
        else router.push(`/resources?tab=${tab}`);
    };

    const counts = useMemo(() => {
        const c = { books: 0, notes: 0, pyqs: 0, toppers: 0 };
        studyBooks.forEach((b) => {
            c[classifyBookCategory(b)] += 1;
        });
        categories.forEach((cat) => {
            const k = classifyLegacyCat(cat);
            if (k !== 'other') c[k] += cat.items?.length ?? cat.itemCount ?? 0;
        });
        return c;
    }, [studyBooks, categories]);

    const filteredBooks = useMemo(() => {
        if (activeTab === 'overview' || activeTab === 'toppers') return [];
        return studyBooks.filter((b) => {
            if (classifyBookCategory(b) !== activeTab) return false;
            if (paperFilter !== 'all' && !(b.gsPaper || '').toUpperCase().includes(paperFilter)) return false;
            if (
                searchQ.trim() &&
                !b.title.toLowerCase().includes(searchQ.trim().toLowerCase()) &&
                !(b.subject || '').toLowerCase().includes(searchQ.trim().toLowerCase())
            ) {
                return false;
            }
            return true;
        });
    }, [studyBooks, activeTab, paperFilter, searchQ]);

    const filteredLegacyPdfs = useMemo(() => {
        if (activeTab === 'overview') return [];
        const items: (ResourceItem & { categoryTitle: string })[] = [];
        categories.forEach((cat) => {
            const k = classifyLegacyCat(cat);
            const match = k === activeTab || (activeTab === 'books' && k === 'other');
            if (!match || !cat.items) return;
            cat.items.forEach((it) => {
                if (paperFilter !== 'all' && !(it.tag || '').toUpperCase().includes(paperFilter)) return;
                if (
                    searchQ.trim() &&
                    !it.title.toLowerCase().includes(searchQ.trim().toLowerCase()) &&
                    !(it.tag || '').toLowerCase().includes(searchQ.trim().toLowerCase())
                ) {
                    return;
                }
                items.push({ ...it, categoryTitle: cat.title });
            });
        });
        return items;
    }, [categories, activeTab, paperFilter, searchQ]);

    return (
        <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1E3A5F]">
            {activeTab === 'overview' ? (
                <>
                    {/* R-Landing Hero Band */}
                    <section className="bg-[#1E3A5F] text-white">
                        <div className="max-w-[1240px] mx-auto px-4 md:px-6 py-8 md:py-11 flex flex-col gap-3.5">
                            <span className="self-start inline-flex items-center gap-1.5 bg-[#D1FAE5] text-[#0F766E] text-[13px] font-semibold px-3 py-1.5 rounded-full">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20 6 9 17l-5-5" />
                                </svg>
                                100% free · No sign-in needed
                            </span>
                            <h1 className="m-0 font-serif text-[30px] md:text-[44px] leading-tight font-bold">
                                Free Resources
                            </h1>
                            <p className="m-0 text-[15px] md:text-[17px] leading-relaxed text-[#CBD5E1] max-w-[600px]">
                                Everything for UPSC CSE Prelims and Mains, in one place — Standard books, notes &amp; solved PYQs in interactive Study Mode, plus original Toppers&apos; PDFs.
                            </p>
                        </div>
                    </section>

                    <main className="max-w-[1240px] w-full mx-auto px-4 md:px-6 py-8 md:py-10 pb-16 flex flex-col gap-5 flex-1">
                        {/* 2x2 Pillar Cards (R-Landing-D/M) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {(['books', 'notes', 'pyqs', 'toppers'] as const).map((k) => {
                                const m = TAB_META[k];
                                const cnt = counts[k];
                                const unit = k === 'pyqs' ? 'papers' : k === 'toppers' ? 'copies' : k;
                                return (
                                    <button
                                        key={k}
                                        type="button"
                                        onClick={() => setTab(k)}
                                        className="ds-card flex items-center gap-4 p-5 md:p-6 bg-white border border-[#E5E7EB] rounded-2xl text-left cursor-pointer"
                                    >
                                        <UniformIcon iconKey={m.iconKey} size={52} />
                                        <span className="flex-1 min-w-0 flex flex-col gap-1">
                                            <span className="flex items-center gap-2 flex-wrap">
                                                <span className="text-[18px] font-semibold text-[#1E3A5F]">{m.name}</span>
                                                {k === 'toppers' && (
                                                    <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-[#92400E] border border-[#E9C46A]">
                                                        PDF
                                                    </span>
                                                )}
                                            </span>
                                            <span className="text-[14px] leading-snug text-[#64748B]">{m.desc}</span>
                                            <span className="text-[12px] font-semibold text-[#5B7290]">
                                                {cnt} {unit}
                                            </span>
                                        </span>
                                        <span className="go w-9 h-9 rounded-full bg-white border border-[#FDE7C2] text-[#B45309] inline-flex items-center justify-center shrink-0">
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="m9 18 6-6-6-6" />
                                            </svg>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Cross-link to CA Magazines */}
                        <Link
                            href="/magazines"
                            className="ds-card flex items-center gap-3 px-5 py-4 bg-[#FFF7ED] border border-[#F5C58A] rounded-xl no-underline"
                        >
                            <span className="flex-1 text-[16px] font-semibold text-[#1E3A5F]">
                                Current Affairs Magazines &amp; Compilations
                            </span>
                            <span className="w-8 h-8 rounded-full bg-white border border-[#FDE7C2] text-[#B45309] inline-flex items-center justify-center shrink-0">
                                ›
                            </span>
                        </Link>
                    </main>
                </>
            ) : (
                <>
                    {/* Sticky Sub-Nav Tabs + Filter Strip (R-SeeAll-D/M) */}
                    <div className="sticky top-0 z-20 bg-white border-b border-[#E5E7EB] shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                        <div className="border-b border-[#F1F5F9]">
                            <nav
                                aria-label="Resources sections"
                                className="max-w-[1240px] mx-auto px-4 md:px-6 flex items-center gap-5 md:gap-7 h-[52px] overflow-x-auto strip"
                            >
                                <button
                                    type="button"
                                    onClick={() => setTab('overview')}
                                    className="text-[13px] font-medium text-[#64748B] hover:text-[#B45309] bg-transparent border-0 cursor-pointer whitespace-nowrap"
                                >
                                    Resources
                                </button>
                                <span aria-hidden="true" className="text-[#94A3B8] text-xs">›</span>
                                {(['books', 'notes', 'pyqs', 'toppers'] as const).map((k) => (
                                    <button
                                        key={k}
                                        type="button"
                                        onClick={() => setTab(k)}
                                        className={`inline-flex items-center self-stretch pt-[3px] border-0 border-b-[3.5px] bg-transparent text-[13.5px] md:text-[14px] whitespace-nowrap cursor-pointer ${
                                            activeTab === k
                                                ? 'border-[#D97706] text-[#1E3A5F] font-bold'
                                                : 'border-transparent text-[#475569] font-medium'
                                        }`}
                                    >
                                        {TAB_META[k].name}
                                    </button>
                                ))}
                            </nav>
                        </div>

                        <div className="max-w-[1240px] mx-auto px-4 md:px-6 py-2.5 flex flex-wrap items-center gap-3">
                            <label className="flex-1 min-w-[200px] max-w-[340px] flex items-center gap-2 h-10 border border-[#E5E7EB] rounded-[10px] px-3 bg-white">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round">
                                    <circle cx="11" cy="11" r="8" />
                                    <path d="m21 21-4.3-4.3" />
                                </svg>
                                <input
                                    type="search"
                                    value={searchQ}
                                    onChange={(e) => setSearchQ(e.target.value)}
                                    placeholder={activeTab === 'toppers' ? 'Search topper or GS paper' : 'Filter by title or subject'}
                                    className="border-0 outline-none flex-1 text-[13.5px] bg-transparent text-[#1E3A5F]"
                                />
                            </label>
                            <select
                                aria-label="Filter by Paper"
                                value={paperFilter}
                                onChange={(e) => setPaperFilter(e.target.value)}
                                className="h-10 px-3 rounded-[10px] border border-[#E5E7EB] bg-white text-[13.5px] text-[#1E3A5F]"
                            >
                                <option value="all">All papers</option>
                                <option value="GS1">GS1</option>
                                <option value="GS2">GS2</option>
                                <option value="GS3">GS3</option>
                                <option value="GS4">GS4</option>
                                <option value="ESSAY">Essay</option>
                                <option value="PRELIMS">Prelims</option>
                            </select>
                            {(searchQ.trim() !== '' || paperFilter !== 'all') && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQ('');
                                        setPaperFilter('all');
                                    }}
                                    className="h-10 px-3 rounded-[10px] border border-[#E5E7EB] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[13px] font-semibold text-[#B45309] cursor-pointer whitespace-nowrap"
                                >
                                    Clear
                                </button>
                            )}
                            <span className="ml-auto text-[13px] text-[#64748B]">
                                {filteredBooks.length + filteredLegacyPdfs.length} items
                            </span>
                        </div>
                    </div>

                    <main className="max-w-[1240px] w-full mx-auto px-4 md:px-6 py-7 pb-16 flex flex-col gap-6 flex-1">
                        <div>
                            <h1 className="m-0 font-serif text-[26px] md:text-[28px] font-bold text-[#1E3A5F]">
                                {TAB_META[activeTab].name}
                            </h1>
                            <p className="m-0 mt-1 text-[15px] text-[#64748B]">{TAB_META[activeTab].desc}</p>
                        </div>

                        {loading ? (
                            <div className="py-12 flex justify-center">
                                <div className="w-8 h-8 rounded-full border-2 border-[#163C68] border-t-transparent animate-spin" />
                            </div>
                        ) : filteredBooks.length === 0 && filteredLegacyPdfs.length === 0 ? (
                            <div className="bg-white border border-dashed border-[#CBD5E1] rounded-2xl p-10 text-center space-y-2">
                                <p className="m-0 text-[16px] font-semibold text-[#1E3A5F]">
                                    No {TAB_META[activeTab].name.toLowerCase()} published yet
                                </p>
                                <p className="m-0 text-[13.5px] text-[#64748B]">
                                    {activeTab === 'toppers'
                                        ? 'Admins upload Toppers’ Copies via Admin → Resources (PDF).'
                                        : 'Admins import Study Mode resource books via Admin → Study Books.'}
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {/* Study-Mode Resource Books (Books, Notes, PYQs) */}
                                {filteredBooks.map((book) => (
                                    <Link
                                        key={book.bookId}
                                        href={`/study/${encodeURIComponent(book.bookId)}`}
                                        className="ds-card bg-white border border-[#E5E7EB] rounded-2xl p-5 flex items-start gap-4 no-underline"
                                    >
                                        <UniformIcon
                                            iconKey={book.iconKey || TAB_META[activeTab].iconKey}
                                            size={46}
                                        />
                                        <div className="flex-1 min-w-0 flex flex-col gap-1">
                                            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-[#0F766E]">
                                                <span>Study Mode</span>
                                                {book.gsPaper && (
                                                    <span className="text-[#64748B]">· {book.gsPaper}</span>
                                                )}
                                            </div>
                                            <h3 className="m-0 text-[16px] font-semibold text-[#1E3A5F] leading-snug">
                                                {book.title}
                                            </h3>
                                            {book.subtitle && (
                                                <p className="m-0 text-[13px] text-[#64748B] line-clamp-2">
                                                    {book.subtitle}
                                                </p>
                                            )}
                                            <span className="text-[12px] text-[#5B7290] font-medium mt-1">
                                                {book.chapterCount || 0} chapters · Annotate &amp; revise →
                                            </span>
                                        </div>
                                    </Link>
                                ))}

                                {/* PDF Resources (including Toppers' Copies PDF exception & legacy uploads) */}
                                {filteredLegacyPdfs.map((item) => {
                                    const full = getFullUrl(item.pdfUrl);
                                    return (
                                        <div
                                            key={item._id}
                                            className="bg-white border border-[#E5E7EB] rounded-2xl p-5 flex flex-col justify-between gap-4"
                                        >
                                            <div className="flex items-start gap-3.5">
                                                <UniformIcon
                                                    iconKey={activeTab === 'toppers' ? 'res-toppers' : 'pdf-doc'}
                                                    size={42}
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-[#B45309]">
                                                        <span>{item.tag || item.categoryTitle}</span>
                                                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                                            PDF
                                                        </span>
                                                    </div>
                                                    <h3 className="m-0 mt-1 text-[15.5px] font-semibold text-[#1E3A5F] leading-snug">
                                                        {item.title}
                                                    </h3>
                                                    {item.description && (
                                                        <p className="m-0 mt-1 text-[13px] text-[#64748B] line-clamp-2">
                                                            {item.description}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 pt-3 border-t border-[#F1F5F9]">
                                                <Link
                                                    href={`/resources/reader?url=${encodeURIComponent(full)}&title=${encodeURIComponent(item.title)}`}
                                                    className="flex-1 h-9 rounded-xl bg-[#163C68] text-white text-[13px] font-semibold inline-flex items-center justify-center no-underline"
                                                >
                                                    Read PDF
                                                </Link>
                                                <a
                                                    href={full}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    download
                                                    className="h-9 px-3 rounded-xl border border-[#E5E7EB] text-[#1E3A5F] text-[13px] font-semibold inline-flex items-center justify-center no-underline hover:bg-[#FAFAF8]"
                                                >
                                                    ⬇
                                                </a>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                        {activeTab === 'books' && (
                            <button
                                type="button"
                                onClick={() => setTab('notes')}
                                className="ds-card flex items-center justify-between gap-4 w-full px-5 md:px-6 py-5 bg-white border border-[#E5E7EB] rounded-2xl text-left cursor-pointer"
                            >
                                <span className="flex flex-col gap-1">
                                    <span className="text-[13px] text-[#64748B]">Revising after the books?</span>
                                    <span className="font-serif text-[20px] md:text-[22px] font-bold text-[#1E3A5F]">
                                        Revision &amp; Value Notes
                                    </span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#B45309] shrink-0">
                                    Open
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M5 12h14" />
                                        <path d="m12 5 7 7-7 7" />
                                    </svg>
                                </span>
                            </button>
                        )}
                    </main>
                </>
            )}

            <Footer minimal />
        </div>
    );
}

export default function ResourcesPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8]">
                    <div className="w-8 h-8 rounded-full border-2 border-[#163C68] border-t-transparent animate-spin" />
                </div>
            }
        >
            <ResourcesInner />
        </Suspense>
    );
}
