import React from 'react';

type TagVariant = 'free' | 'gold' | 'navy' | 'neutral' | 'outline';

interface AppTagProps {
    variant?: TagVariant;
    children: React.ReactNode;
    className?: string;
}

const TAG_CLASSES: Record<TagVariant, string> = {
    free: 'text-brand-teal text-[11px] font-bold tracking-[1px] uppercase',
    gold: 'bg-brand-gold-bg text-brand-amber border border-brand-gold-soft/70 text-[11px] font-bold px-2.5 py-0.5 rounded-full',
    navy: 'bg-[#F3F6FA] text-brand-icon text-[11px] font-semibold px-2.5 py-0.5 rounded-full',
    neutral: 'bg-surface-soft text-ink-secondary text-[11px] font-medium px-2.5 py-0.5 rounded-full',
    outline: 'border border-brand-navy text-brand-navy text-[11px] font-semibold px-2.5 py-0.5 rounded-full',
};

export default function AppTag({ variant = 'neutral', children, className = '' }: AppTagProps) {
    return (
        <span className={`inline-flex items-center ${TAG_CLASSES[variant]} ${className}`}>
            {children}
        </span>
    );
}
