import React from 'react';
import Link from 'next/link';

interface AppCardProps {
    children: React.ReactNode;
    href?: string;
    onClick?: () => void;
    interactive?: boolean;
    className?: string;
}

export default function AppCard({
    children,
    href,
    onClick,
    interactive = false,
    className = '',
}: AppCardProps) {
    const base = `bg-surface-card border border-subtle rounded-2xl ${
        interactive || href || onClick ? 'ds-card cursor-pointer' : ''
    } ${className}`;

    if (href) {
        return (
            <Link href={href} className={`${base} no-underline text-ink block`}>
                {children}
            </Link>
        );
    }

    if (onClick) {
        return (
            <button type="button" onClick={onClick} className={`${base} text-left w-full`}>
                {children}
            </button>
        );
    }

    return <div className={base}>{children}</div>;
}
