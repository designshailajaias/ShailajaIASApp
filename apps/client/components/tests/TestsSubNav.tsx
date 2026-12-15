'use client';

import React from 'react';
import Link from 'next/link';

interface TestsSubNavProps {
    active: 'hub' | 'pts' | 'pp' | 'mts' | 'mp' | 'ca';
}

export default function TestsSubNav({ active }: TestsSubNavProps) {
    const items = [
        { key: 'pts' as const, label: 'Prelims Test Series', href: '/tests/prelims-test-series' },
        { key: 'pp' as const, label: 'Prelims Practice', href: '/tests/prelims-practice-test' },
        { key: 'mts' as const, label: 'Mains Test Series', href: '/tests/mains-test-series' },
        { key: 'mp' as const, label: 'Mains Practice', href: '/tests/mains-practice-test' },
        { key: 'ca' as const, label: 'CA Prelims', href: '/tests/ca-prelims' },
    ];

    return (
        <div className="sticky top-0 z-20 bg-white border-b border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="max-w-[1240px] mx-auto px-4 md:px-6 h-[52px] flex items-stretch overflow-x-auto strip">
                <nav aria-label="Tests sections" className="flex items-center gap-2.5 self-stretch min-w-0">
                    <Link
                        href="/tests"
                        aria-current={active === 'hub' ? 'page' : undefined}
                        className={`text-[13px] md:text-[14px] whitespace-nowrap no-underline ${
                            active === 'hub'
                                ? 'text-[#1E3A5F] font-bold'
                                : 'text-[#64748B] font-medium hover:text-[#B45309]'
                        }`}
                    >
                        Tests
                    </Link>

                    <span aria-hidden="true" className="inline-flex shrink-0">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m9 18 6-6-6-6" />
                        </svg>
                    </span>

                    <span className="flex self-stretch gap-5 md:gap-[26px] ml-0.5">
                        {items.map((it) => {
                            const cur = active === it.key;
                            return (
                                <Link
                                    key={it.key}
                                    href={it.href}
                                    aria-current={cur ? 'page' : undefined}
                                    className={`inline-flex items-center self-stretch pt-[3px] border-b-[3.5px] text-[13.5px] md:text-[14px] no-underline whitespace-nowrap ${
                                        cur
                                            ? 'border-[#D97706] text-[#1E3A5F] font-bold'
                                            : 'border-transparent text-[#475569] font-medium hover:text-[#B45309]'
                                    }`}
                                >
                                    {it.label}
                                </Link>
                            );
                        })}
                    </span>
                </nav>
            </div>
        </div>
    );
}
