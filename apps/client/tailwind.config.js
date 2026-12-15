/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './app/**/*.{js,ts,jsx,tsx,mdx}',
        './src/**/*.{js,ts,jsx,tsx,mdx}',
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        screens: {
            'xs': '480px',
            'sm': '640px',
            'md': '768px',
            'lg': '1024px',
            'xl': '1280px',
            '2xl': '1536px',
            '3xl': '1920px',
            '2k': '2048px',
            '4k': '2560px',
            '5k': '3840px',
        },
        extend: {
            colors: {
                primary: {
                    DEFAULT: 'var(--color-accent)',
                    dark: 'var(--primary-dark)',
                },
                brand: {
                    navy: 'var(--color-text)',
                    icon: 'var(--color-accent-icon)',
                    gold: 'var(--color-gold)',
                    'gold-soft': 'var(--color-gold-soft)',
                    'gold-bg': 'var(--color-gold-bg)',
                    amber: 'var(--color-amber)',
                    'amber-hover': 'var(--color-amber-hover)',
                    teal: 'var(--color-accent-2)',
                },
                surface: {
                    DEFAULT: 'var(--color-bg)',
                    card: 'var(--color-surface)',
                    soft: 'var(--color-surface-soft)',
                    muted: 'var(--color-surface-muted)',
                },
                ink: {
                    DEFAULT: 'var(--color-text)',
                    body: 'var(--color-text-body)',
                    secondary: 'var(--color-text-secondary)',
                    muted: 'var(--color-text-muted)',
                },
                subtle: 'var(--color-divider)',
                divider: {
                    DEFAULT: 'var(--color-divider)',
                    soft: 'var(--color-divider-soft)',
                },
                secondary: '#1a73e8',
                accent: '#34c759',
            },
            fontFamily: {
                sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
                body: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
                headline: ['var(--font-playfair)', 'Playfair Display', 'Georgia', 'serif'],
                serif: ['var(--font-playfair)', 'Playfair Display', 'Georgia', 'serif'],
            },
            animation: {
                'fade-in-up': 'fadeInUp 0.5s ease-out forwards',
                'slide-in': 'slideIn 0.3s ease-out forwards',
            },
            keyframes: {
                fadeInUp: {
                    '0%': { opacity: '0', transform: 'translateY(20px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                slideIn: {
                    '0%': { opacity: '0', transform: 'translateX(-10px)' },
                    '100%': { opacity: '1', transform: 'translateX(0)' },
                },
            },
        },
    },
    plugins: [],
};
