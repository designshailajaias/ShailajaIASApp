'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import UniformIcon from '@/components/icons/UniformIcon';
import { useStudentAuth } from '@/contexts/StudentAuthContext';

interface MobileMenuDrawerProps {
    open: boolean;
    onClose: () => void;
}

const ACCOUNT_ROWS = [
    { href: '/profile', label: 'My profile', iconKey: 'my-profile' },
    { href: '/mentorship', label: 'Premium & Mentorship plans', iconKey: 'mentorship' },
    { href: '/profile?tab=doubts', label: 'My doubts', iconKey: 'my-doubts' },
    { href: '/mentorship/dashboard?tab=uploads', label: 'My uploads', iconKey: 'my-uploads' },
    { href: '/profile?tab=bookmarks', label: 'My books & bookmarks', iconKey: 'my-books' },
    { href: '/mentorship/dashboard?tab=uploads', label: 'Pending answer evaluations', iconKey: 'evaluations' },
    { href: '/profile?tab=reports', label: 'Test reports & purchases', iconKey: 'my-purchases' },
    { href: '/mentorship/dashboard', label: 'Mentorship Cockpit', iconKey: 'mentorship' },
];

export default function MobileMenuDrawer({ open, onClose }: MobileMenuDrawerProps) {
    const { isLoggedIn, user, logout } = useStudentAuth();

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKey);
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[70] md:hidden flex justify-end bg-slate-900/45" onClick={onClose}>
            <div
                className="w-full max-w-[390px] h-full bg-surface flex flex-col overflow-y-auto shadow-2xl"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-label="Account and menu"
            >
                <div className="h-[52px] px-4 bg-white border-b border-subtle flex items-center justify-between shrink-0">
                    <span className="font-headline text-lg font-bold text-ink">
                        {isLoggedIn ? (user?.name || 'My account') : 'Menu'}
                    </span>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close menu"
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-ink hover:bg-surface-muted"
                    >
                        ✕
                    </button>
                </div>

                <div className="p-4 space-y-4 flex-1">
                    {!isLoggedIn ? (
                        <div className="bg-white border border-subtle rounded-xl p-4 flex items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-semibold text-ink m-0">Sign in to Shailaja IAS</p>
                                <p className="text-xs text-ink-muted m-0 mt-0.5">Save notes, reports &amp; bookmarks</p>
                            </div>
                            <Link
                                href="/login"
                                onClick={onClose}
                                className="px-4 py-2 rounded-xl border border-brand-navy text-xs font-semibold text-brand-navy no-underline shrink-0"
                            >
                                Sign in
                            </Link>
                        </div>
                    ) : (
                        <p className="text-xs text-ink-muted m-0 px-1">
                            Signed in {user?.phone ? `(${user.phone})` : user?.email ? `(${user.email})` : ''}
                        </p>
                    )}

                    <nav aria-label="Account" className="bg-white border border-subtle rounded-xl overflow-hidden divide-y divide-divider-soft">
                        {ACCOUNT_ROWS.map((row) => (
                            <Link
                                key={row.label}
                                href={row.href}
                                onClick={onClose}
                                className="ds-row flex items-center gap-3.5 min-h-[54px] px-4 no-underline text-ink"
                            >
                                <UniformIcon iconKey={row.iconKey} size={24} />
                                <span className="flex-1 text-[15px] font-medium">{row.label}</span>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </Link>
                        ))}
                    </nav>

                    {isLoggedIn && (
                        <button
                            type="button"
                            onClick={() => {
                                logout();
                                onClose();
                            }}
                            className="w-full h-11 rounded-xl border border-subtle bg-white text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
                        >
                            Sign out
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
