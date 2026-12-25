'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isWorkspaceChromeHidden } from '@/lib/chrome';

export default function Footer({ minimal = false }: { minimal?: boolean }) {
    const pathname = usePathname();

    if (isWorkspaceChromeHidden(pathname)) {
        return null;
    }

    if (minimal) {
        return (
            <footer className="bg-white border-t border-[#E5E7EB]">
                <div className="max-w-[1240px] mx-auto px-4 md:px-6 py-4 pb-20 md:pb-5 flex items-center justify-between gap-4 text-[12px] md:text-[13px] text-[#64748B]">
                    <span>© {new Date().getFullYear()} ShailajaIAS Guidance Institute</span>
                    <span className="hidden sm:inline">Chandra Layout, Bengaluru</span>
                </div>
            </footer>
        );
    }

    return (
        <footer className="bg-white border-t border-[#E5E7EB]">
            <div className="max-w-[1240px] mx-auto px-4 md:px-6 pt-8 md:pt-12 pb-20 md:pb-7 flex flex-col gap-6 md:gap-8">
                {/* Desktop 4-col / Mobile stacked */}
                <div className="grid grid-cols-1 md:grid-cols-[1.6fr_1fr_1fr_1fr] gap-6 md:gap-8">
                    {/* Brand Info */}
                    <div className="flex flex-col gap-2.5 md:gap-3">
                        <Link href="/" className="inline-flex items-center gap-2.5 no-underline w-fit">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/images/symbol.png" alt="" width={34} height={34} className="w-[30px] h-[30px] md:w-[34px] md:h-[34px] object-contain" />
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/images/name.png" alt="Shailaja IAS" width={110} height={21} className="w-[96px] md:w-[110px] h-auto object-contain" />
                        </Link>
                        <span className="font-serif text-[17px] md:text-[18px] font-semibold text-[#1E3A5F]">
                            Justice for IAS Aspirants
                        </span>
                        <span className="text-[13px] md:text-[14px] leading-relaxed text-[#64748B]">
                            A UPSC institute in Bengaluru.
                            <br className="hidden md:inline" />
                            <span className="hidden md:inline">Chandra Layout, Bengaluru</span>
                        </span>
                    </div>

                    {/* Follow us */}
                    <div className="flex flex-col gap-2.5 md:gap-3">
                        <span className="text-[13px] md:text-[14px] font-semibold text-[#1E3A5F]">Follow us</span>
                        <div className="grid grid-cols-3 md:flex md:flex-col gap-2 md:gap-3">
                            <a
                                href="https://t.me/shailajaias"
                                target="_blank"
                                rel="noreferrer"
                                className="flex flex-col md:flex-row items-center justify-center md:justify-start gap-1.5 md:gap-2.5 py-2.5 md:py-0 rounded-xl md:rounded-none bg-white md:bg-transparent border border-[#E5E7EB] md:border-0 text-[12px] md:text-[14px] text-[#475569] hover:text-[#B45309] no-underline"
                            >
                                <svg width="20" height="20" className="md:w-[18px] md:h-[18px]" viewBox="0 0 24 24" aria-hidden="true">
                                    <path
                                        fill="#163C68"
                                        d="M11.94 0A12 12 0 1 0 24 12 12 12 0 0 0 11.94 0zm4.97 7.22c.1 0 .32.02.46.14a.5.5 0 0 1 .17.33c.02.09.04.3.02.47-.18 1.9-.96 6.5-1.36 8.63-.17.9-.5 1.2-.82 1.23-.7.06-1.22-.46-1.9-.9-1.06-.7-1.65-1.13-2.68-1.8-1.18-.78-.41-1.21.26-1.91.18-.18 3.25-2.98 3.3-3.23 0-.03.02-.15-.05-.21s-.17-.04-.25-.02c-.1.02-1.8 1.14-5.06 3.34-.48.33-.91.49-1.3.48-.43 0-1.25-.24-1.87-.44-.75-.24-1.35-.37-1.3-.79.03-.21.33-.43.9-.66 3.5-1.52 5.83-2.53 7-3.01 3.33-1.39 4.02-1.63 4.48-1.64z"
                                    />
                                </svg>
                                <span>Telegram</span>
                            </a>
                            <a
                                href="https://youtube.com"
                                target="_blank"
                                rel="noreferrer"
                                className="flex flex-col md:flex-row items-center justify-center md:justify-start gap-1.5 md:gap-2.5 py-2.5 md:py-0 rounded-xl md:rounded-none bg-white md:bg-transparent border border-[#E5E7EB] md:border-0 text-[12px] md:text-[14px] text-[#475569] hover:text-[#B45309] no-underline"
                            >
                                <svg width="20" height="20" className="md:w-[18px] md:h-[18px]" viewBox="0 0 24 24" aria-hidden="true">
                                    <path
                                        fill="#163C68"
                                        d="M23.5 6.19a3 3 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3 3 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3 3 0 0 0 2.12 2.14c1.87.5 9.38.5 9.38.5s7.5 0 9.38-.5a3 3 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z"
                                    />
                                </svg>
                                <span>YouTube</span>
                            </a>
                            <a
                                href="https://instagram.com"
                                target="_blank"
                                rel="noreferrer"
                                className="flex flex-col md:flex-row items-center justify-center md:justify-start gap-1.5 md:gap-2.5 py-2.5 md:py-0 rounded-xl md:rounded-none bg-white md:bg-transparent border border-[#E5E7EB] md:border-0 text-[12px] md:text-[14px] text-[#475569] hover:text-[#B45309] no-underline"
                            >
                                <svg width="20" height="20" className="md:w-[18px] md:h-[18px]" viewBox="0 0 24 24" fill="none" stroke="#163C68" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                                    <circle cx="12" cy="12" r="4.2" />
                                    <circle cx="17.4" cy="6.6" r="0.6" fill="#163C68" />
                                </svg>
                                <span>Instagram</span>
                            </a>
                        </div>
                    </div>

                    {/* Institute & Policies columns (2-col on mobile) */}
                    <div className="grid grid-cols-2 md:contents gap-4">
                        <div className="flex flex-col gap-1 md:gap-3">
                            <span className="text-[13px] md:text-[14px] font-semibold text-[#1E3A5F] mb-0.5 md:mb-0">Institute</span>
                            <Link href="/courses" className="min-h-[36px] md:min-h-0 flex items-center text-[14px] text-[#475569] hover:text-[#B45309] no-underline">
                                Video Courses
                            </Link>
                            <Link href="/mentorship" className="min-h-[36px] md:min-h-0 flex items-center text-[14px] text-[#475569] hover:text-[#B45309] no-underline">
                                Mentorship
                            </Link>
                            <Link href="/current-affairs" className="min-h-[36px] md:min-h-0 flex items-center text-[14px] text-[#475569] hover:text-[#B45309] no-underline">
                                Current Affairs
                            </Link>
                            <Link href="/resources" className="min-h-[36px] md:min-h-0 flex items-center text-[14px] text-[#475569] hover:text-[#B45309] no-underline">
                                Free Resources
                            </Link>
                        </div>

                        <div className="flex flex-col gap-1 md:gap-3">
                            <span className="text-[13px] md:text-[14px] font-semibold text-[#1E3A5F] mb-0.5 md:mb-0">Policies</span>
                            <Link href="/profile" className="min-h-[36px] md:min-h-0 flex items-center text-[14px] text-[#475569] hover:text-[#B45309] no-underline">
                                My Account
                            </Link>
                            <Link href="/tests" className="min-h-[36px] md:min-h-0 flex items-center text-[14px] text-[#475569] hover:text-[#B45309] no-underline">
                                Test Series
                            </Link>
                            <Link href="/search" className="min-h-[36px] md:min-h-0 flex items-center text-[14px] text-[#475569] hover:text-[#B45309] no-underline">
                                Search Portal
                            </Link>
                        </div>
                    </div>
                </div>

                <p className="m-0 pt-3.5 md:pt-5 border-t border-[#F1F5F9] text-[12px] md:text-[13px] leading-relaxed text-[#64748B]">
                    © {new Date().getFullYear()} ShailajaIAS Guidance Institute
                    <span className="md:hidden">
                        <br />
                        Chandra Layout, Bengaluru
                    </span>
                </p>
            </div>
        </footer>
    );
}
