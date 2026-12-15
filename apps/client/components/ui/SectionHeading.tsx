import React from 'react';
import Link from 'next/link';

interface SectionHeadingProps {
    title: string;
    subtitle?: string;
    actionLabel?: string;
    actionHref?: string;
    className?: string;
}

export default function SectionHeading({
    title,
    subtitle,
    actionLabel,
    actionHref,
    className = '',
}: SectionHeadingProps) {
    return (
        <div className={`flex items-end justify-between gap-4 ${className}`}>
            <div className="space-y-1">
                <h2 className="m-0 font-headline text-[21px] md:text-[30px] leading-tight font-bold text-ink">
                    {title}
                </h2>
                {subtitle && (
                    <p className="m-0 text-sm md:text-base text-ink-secondary">{subtitle}</p>
                )}
            </div>
            {actionLabel && actionHref && (
                <Link
                    href={actionHref}
                    className="text-xs md:text-sm font-semibold text-brand-amber hover:underline whitespace-nowrap"
                >
                    {actionLabel} →
                </Link>
            )}
        </div>
    );
}
