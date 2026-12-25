'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import UniformIcon from '@/components/icons/UniformIcon';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface StudyMagazine {
    bookId: string;
    bookType: 'textbook' | 'ca_prelims' | 'ca_mains';
    title: string;
    subtitle?: string;
    edition?: string;
    publishedAt?: string;
    createdAt?: string;
}

interface LegacyMagazine {
    _id: string;
    title: string;
    pdfUrl: string;
    category: string;
    year: number;
    month: string;
}

interface PreviousMonthMagazineBannerProps {
    variant: 'prelims' | 'mains' | 'quiz';
    selectedDate?: string;
}

export default function PreviousMonthMagazineBanner({
    variant,
    selectedDate,
}: PreviousMonthMagazineBannerProps) {
    const [studyMags, setStudyMags] = useState<StudyMagazine[]>([]);
    const [legacyMags, setLegacyMags] = useState<LegacyMagazine[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [expanded, setExpanded] = useState(true);

    useEffect(() => {
        let cancelled = false;
        Promise.all([
            fetch(`${API_URL}/api/study-books?moduleType=ca_magazine`)
                .then((r) => r.json())
                .catch(() => ({ success: false, data: [] })),
            fetch(`${API_URL}/api/magazines?limit=40`)
                .then((r) => r.json())
                .catch(() => ({ success: false, data: [] })),
        ])
            .then(([sbRes, legRes]) => {
                if (cancelled) return;
                if (sbRes?.success && Array.isArray(sbRes.data)) {
                    setStudyMags(sbRes.data);
                }
                if (legRes?.success && Array.isArray(legRes.data)) {
                    setLegacyMags(legRes.data);
                }
                setLoaded(true);
            })
            .catch(() => {
                if (!cancelled) setLoaded(true);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const prevMonthInfo = useMemo(() => {
        const ref = selectedDate && /^\d{4}-\d{2}-\d{2}$/.test(selectedDate)
            ? new Date(`${selectedDate}T00:00:00Z`)
            : new Date();
        const prev = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth() - 1, 1));
        const monthName = prev.toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' });
        const shortMonth = prev.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
        const year = prev.getUTCFullYear();
        return {
            monthName,
            monthYear: `${monthName} ${year}`,
            monthUpper: `${monthName.toUpperCase()} ${year}`,
            shortLabel: `${shortMonth} ${year}`,
            searchNeedle: monthName.toLowerCase(),
        };
    }, [selectedDate]);

    const resolved = useMemo(() => {
        const matchPrevMonth = (title = '', subtitle = '', edition = '') => {
            const hay = `${title} ${subtitle} ${edition}`.toLowerCase();
            return hay.includes(prevMonthInfo.searchNeedle);
        };

        const prelimsStudy =
            studyMags.find((b) => b.bookType === 'ca_prelims' && matchPrevMonth(b.title, b.subtitle, b.edition)) ||
            studyMags.find((b) => b.bookType === 'ca_prelims') ||
            null;

        const mainsStudy =
            studyMags.find((b) => b.bookType === 'ca_mains' && matchPrevMonth(b.title, b.subtitle, b.edition)) ||
            studyMags.find((b) => b.bookType === 'ca_mains') ||
            null;

        const prelimsLegacy =
            legacyMags.find(
                (m) => m.category === 'prelims_monthly' && matchPrevMonth(m.title, m.month, String(m.year))
            ) ||
            legacyMags.find((m) => m.category === 'prelims_monthly') ||
            null;

        const mainsLegacy =
            legacyMags.find(
                (m) => m.category === 'mains_monthly' && matchPrevMonth(m.title, m.month, String(m.year))
            ) ||
            legacyMags.find((m) => m.category === 'mains_monthly') ||
            null;

        const mcqLegacy =
            legacyMags.find(
                (m) => m.category === 'mcq_monthly' && matchPrevMonth(m.title, m.month, String(m.year))
            ) ||
            legacyMags.find((m) => m.category === 'mcq_monthly') ||
            null;

        return {
            prelimsStudy,
            mainsStudy,
            prelimsLegacy,
            mainsLegacy,
            mcqLegacy,
            hasAny: Boolean(prelimsStudy || mainsStudy || prelimsLegacy || mainsLegacy || mcqLegacy),
        };
    }, [studyMags, legacyMags, prevMonthInfo]);

    if (!loaded || !resolved.hasAny) {
        return null;
    }

    const primaryStudy =
        variant === 'mains'
            ? resolved.mainsStudy || resolved.prelimsStudy
            : resolved.prelimsStudy || resolved.mainsStudy;

    const primaryHref = primaryStudy
        ? `/study/${encodeURIComponent(primaryStudy.bookId)}`
        : '/magazines';

    const primaryTitle =
        primaryStudy?.title ||
        (variant === 'mains'
            ? `${prevMonthInfo.monthName} Mains Magazine`
            : `${prevMonthInfo.monthName} Prelims Magazine`);

    const secondHref =
        variant === 'mains'
            ? resolved.mainsLegacy
                ? `/resources/reader?url=${encodeURIComponent(resolved.mainsLegacy.pdfUrl.startsWith('http') ? resolved.mainsLegacy.pdfUrl : `${API_URL}${resolved.mainsLegacy.pdfUrl.startsWith('/') ? '' : '/'}${resolved.mainsLegacy.pdfUrl}`)}&title=${encodeURIComponent(resolved.mainsLegacy.title)}`
                : '/magazines?exam=mains'
            : '/tests';

    const secondTitle =
        variant === 'mains'
            ? resolved.mainsLegacy?.title || 'Monthly Mains & Infographics'
            : `${prevMonthInfo.monthName} MCQ Test`;

    const secondSubtitle =
        variant === 'mains'
            ? 'Compilations & visual notes archive'
            : 'Timed revision in Test Series';

    const collapsedLabel =
        variant === 'mains'
            ? `${prevMonthInfo.monthYear}: Mains magazine & compilations`
            : `${prevMonthInfo.monthYear}: magazine & timed MCQ test`;

    if (!expanded) {
        return (
            <button
                type="button"
                onClick={() => setExpanded(true)}
                aria-expanded="false"
                aria-label={`Show ${collapsedLabel}`}
                className="w-full flex items-center gap-2.5 min-h-[44px] pl-3.5 pr-1.5 bg-[#FFFBF0] border border-[#F1E2BE] rounded-xl text-left cursor-pointer hover:border-[#D97706] transition-colors"
            >
                <UniformIcon iconKey="ca-magazines" size={22} />
                <span className="flex-1 min-w-0 text-[13px] font-semibold text-[#1E3A5F] truncate">
                    {collapsedLabel}
                </span>
                <span className="w-[34px] h-[34px] shrink-0 rounded-[9px] bg-white border border-[#F1E2BE] text-[#92400E] inline-flex items-center justify-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14" />
                        <path d="M12 5v14" />
                    </svg>
                </span>
            </button>
        );
    }

    return (
        <section
            aria-label={`${prevMonthInfo.monthYear} revision`}
            className="flex flex-col gap-2.5 p-3.5 pl-[18px] bg-[#FFFBF0] border border-[#F1E2BE] rounded-[14px]"
        >
            <div className="flex items-center gap-2">
                <div className="flex-1 flex flex-col gap-0.5 min-w-0">
                    <span className="text-[11px] font-bold tracking-[0.8px] text-[#92400E]">
                        {prevMonthInfo.monthUpper} IS COMPLETE
                    </span>
                    <span className="text-[13px] text-[#475569]">
                        Revise the whole month in one go.
                    </span>
                </div>
                <button
                    type="button"
                    onClick={() => setExpanded(false)}
                    aria-label="Minimise"
                    aria-expanded="true"
                    className="w-10 h-10 shrink-0 rounded-[10px] border border-[#F1E2BE] bg-white text-[#92400E] inline-flex items-center justify-center cursor-pointer hover:bg-[#FFFDF7]"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14" />
                    </svg>
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Link
                    href={primaryHref}
                    className="flex items-center gap-3 min-h-[62px] px-3.5 py-2 bg-white border border-[#F1E2BE] rounded-xl no-underline hover:border-[#D97706] transition-colors"
                >
                    <UniformIcon iconKey="ca-magazines" size={32} />
                    <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                        <span className="text-[14.5px] font-bold text-[#1E3A5F] truncate">
                            {primaryTitle}
                        </span>
                        <span className="text-[12px] text-[#64748B]">
                            {primaryStudy ? 'Open in interactive Study Mode' : 'Browse monthly magazine'}
                        </span>
                    </span>
                    <span className="shrink-0 text-[#B45309] inline-flex">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 12h14" />
                            <path d="m12 5 7 7-7 7" />
                        </svg>
                    </span>
                </Link>

                <Link
                    href={secondHref}
                    className="flex items-center gap-3 min-h-[62px] px-3.5 py-2 bg-white border border-[#F1E2BE] rounded-xl no-underline hover:border-[#D97706] transition-colors"
                >
                    <UniformIcon iconKey={variant === 'mains' ? 'ca-daily-mains' : 'tests-prelims'} size={32} />
                    <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                        <span className="text-[14.5px] font-bold text-[#1E3A5F] truncate">
                            {secondTitle}
                        </span>
                        <span className="text-[12px] text-[#64748B] truncate">
                            {secondSubtitle}
                        </span>
                    </span>
                    <span className="shrink-0 text-[#B45309] inline-flex">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 12h14" />
                            <path d="m12 5 7 7-7 7" />
                        </svg>
                    </span>
                </Link>
            </div>
        </section>
    );
}
