'use client';

import React from 'react';
import Link from 'next/link';

interface CaSubNavProps {
    active: 'hub' | 'daily' | 'magazines' | 'videos' | 'browse';
    dailySub?: 'prelims' | 'mains' | 'quiz';
    prelimsCount?: number;
    mainsCount?: number;
    quizCount?: number;
}

export default function CaSubNav({
    active,
    dailySub,
    prelimsCount,
    mainsCount,
    quizCount,
}: CaSubNavProps) {
    const items = [
        { key: 'daily' as const, label: 'Daily CA', href: '/daily-prelims' },
        { key: 'magazines' as const, label: 'Magazines', href: '/magazines' },
        { key: 'videos' as const, label: 'CA Videos', href: '/current-affairs/videos' },
        { key: 'browse' as const, label: 'Browse Topic', href: '/current-affairs/browse' },
    ];

    return (
        <div className="sticky top-0 z-20 bg-white border-b border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="max-w-[1240px] mx-auto px-4 md:px-6 h-[52px] flex items-stretch overflow-x-auto strip">
                <nav aria-label="Current Affairs sections" className="flex items-center gap-2.5 self-stretch min-w-0">
                    <Link
                        href="/current-affairs"
                        className={`text-[13px] md:text-[14px] whitespace-nowrap no-underline ${
                            active === 'hub'
                                ? 'text-[#1E3A5F] font-bold'
                                : 'text-[#64748B] font-medium hover:text-[#B45309]'
                        }`}
                    >
                        Current Affairs
                    </Link>

                    <span aria-hidden="true" className="inline-flex shrink-0">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m9 18 6-6-6-6" />
                        </svg>
                    </span>

                    {active === 'daily' && dailySub ? (
                        <>
                            <Link
                                href="/daily-prelims"
                                className="text-[#64748B] hover:text-[#B45309] no-underline text-[13px] font-medium whitespace-nowrap"
                            >
                                Daily CA
                            </Link>
                            <span aria-hidden="true" className="inline-flex shrink-0">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </span>
                            <span className="flex self-stretch gap-5 ml-1">
                                <Link
                                    href="/daily-prelims"
                                    className={`inline-flex items-center gap-1.5 self-stretch pt-[3px] border-b-[3.5px] text-[14px] no-underline whitespace-nowrap ${
                                        dailySub === 'prelims'
                                            ? 'border-[#D97706] text-[#1E3A5F] font-bold'
                                            : 'border-transparent text-[#64748B] font-medium hover:text-[#1E3A5F]'
                                    }`}
                                >
                                    <span>Prelims</span>
                                    {typeof prelimsCount === 'number' && (
                                        <span className="text-[12px] font-medium text-[#94A3B8]">{prelimsCount}</span>
                                    )}
                                </Link>
                                <Link
                                    href="/daily-mains"
                                    className={`inline-flex items-center gap-1.5 self-stretch pt-[3px] border-b-[3.5px] text-[14px] no-underline whitespace-nowrap ${
                                        dailySub === 'mains'
                                            ? 'border-[#D97706] text-[#1E3A5F] font-bold'
                                            : 'border-transparent text-[#64748B] font-medium hover:text-[#1E3A5F]'
                                    }`}
                                >
                                    <span>Mains</span>
                                    {typeof mainsCount === 'number' && (
                                        <span className="text-[12px] font-medium text-[#94A3B8]">{mainsCount}</span>
                                    )}
                                </Link>
                                <Link
                                    href="/daily-quiz"
                                    className={`inline-flex items-center gap-1.5 self-stretch pt-[3px] border-b-[3.5px] text-[14px] no-underline whitespace-nowrap ${
                                        dailySub === 'quiz'
                                            ? 'border-[#D97706] text-[#1E3A5F] font-bold'
                                            : 'border-transparent text-[#64748B] font-medium hover:text-[#1E3A5F]'
                                    }`}
                                >
                                    <span>Quiz</span>
                                    {typeof quizCount === 'number' && (
                                        <span className="text-[12px] font-medium text-[#94A3B8]">{quizCount}</span>
                                    )}
                                </Link>
                            </span>
                        </>
                    ) : (
                        <span className="flex self-stretch gap-5 md:gap-[26px] ml-0.5">
                            {items.map((it) => {
                                const isCurrent = active === it.key;
                                return (
                                    <Link
                                        key={it.key}
                                        href={it.href}
                                        aria-current={isCurrent ? 'page' : undefined}
                                        className={`inline-flex items-center self-stretch pt-[3px] border-b-[3.5px] text-[13.5px] md:text-[14px] no-underline whitespace-nowrap ${
                                            isCurrent
                                                ? 'border-[#D97706] text-[#1E3A5F] font-bold'
                                                : 'border-transparent text-[#475569] font-medium hover:text-[#B45309]'
                                        }`}
                                    >
                                        {it.label}
                                    </Link>
                                );
                            })}
                        </span>
                    )}
                </nav>
            </div>
        </div>
    );
}
