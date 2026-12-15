import React from 'react';
import Link from 'next/link';

type ButtonVariant = 'primary' | 'amber' | 'secondary' | 'gold-outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface AppButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    href?: string;
    fullWidth?: boolean;
    children: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
    primary: 'bg-brand-navy text-white hover:bg-[#163C68] border border-transparent',
    amber: 'bg-brand-amber text-white hover:bg-brand-amber-hover border border-transparent',
    secondary: 'bg-white text-ink border border-subtle hover:border-[#CBD5E1] hover:bg-surface-soft',
    'gold-outline': 'bg-transparent text-brand-gold-soft border-[1.5px] border-brand-gold-soft hover:bg-white/5',
    ghost: 'bg-transparent text-ink border border-transparent hover:bg-surface-muted',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
    sm: 'h-9 px-3.5 text-xs rounded-[10px]',
    md: 'h-11 px-5 text-sm rounded-xl',
    lg: 'h-12 px-8 text-[15px] rounded-xl',
};

export default function AppButton({
    variant = 'primary',
    size = 'md',
    href,
    fullWidth = false,
    className = '',
    children,
    ...rest
}: AppButtonProps) {
    const classes = `inline-flex items-center justify-center gap-2 font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant]
    } ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`;

    if (href) {
        return (
            <Link href={href} className={`${classes} no-underline`}>
                {children}
            </Link>
        );
    }

    return (
        <button className={classes} {...rest}>
            {children}
        </button>
    );
}
