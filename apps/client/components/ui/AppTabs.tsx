'use client';

import React from 'react';

export interface AppTabItem<T extends string = string> {
    value: T;
    label: string;
    badge?: string | number;
}

interface AppTabsProps<T extends string = string> {
    items: AppTabItem<T>[];
    value: T;
    onChange: (value: T) => void;
    className?: string;
}

export default function AppTabs<T extends string = string>({
    items,
    value,
    onChange,
    className = '',
}: AppTabsProps<T>) {
    return (
        <div
            role="tablist"
            className={`inline-flex items-stretch overflow-x-auto border border-subtle rounded-xl bg-white ${className}`}
        >
            {items.map((item, idx) => {
                const active = item.value === value;
                return (
                    <button
                        key={item.value}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onChange(item.value)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] whitespace-nowrap transition-colors cursor-pointer ${
                            idx > 0 ? 'border-l border-subtle' : ''
                        } ${
                            active
                                ? 'bg-white text-brand-amber font-semibold shadow-[inset_0_-2px_0_#D97706]'
                                : 'text-ink-secondary hover:bg-surface-soft font-medium'
                        }`}
                    >
                        <span>{item.label}</span>
                        {item.badge !== undefined && item.badge !== '' && (
                            <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-surface-muted text-ink-muted">
                                {item.badge}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
