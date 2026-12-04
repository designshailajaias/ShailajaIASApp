'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
    StudySection,
    StudyLang,
    StudyLayoutMode,
    VideoProviderType,
    extractYouTubeId,
    formatTime,
} from './types';

declare global {
    interface Window {
        YT?: any;
        onYouTubeIframeAPIReady?: () => void;
    }
}

interface StudyVideoPlayerProps {
    videoUrl: string;
    videoProvider: VideoProviderType;
    chapterTitle: string;
    sections: StudySection[];
    activeSectionIdx: number;
    lang: StudyLang;
    layoutMode: StudyLayoutMode;
    isMin: boolean;
    isMax: boolean;
    initialTime?: number;
    seekSignal?: { time: number; seq: number } | null;
    onTimeUpdate: (currentSeconds: number) => void;
    onToggleMin: (min: boolean) => void;
    onToggleMax: (max: boolean) => void;
    onSelectSectionTime: (seconds: number) => void;
}

export default function StudyVideoPlayer({
    videoUrl,
    videoProvider,
    chapterTitle,
    sections,
    activeSectionIdx,
    lang,
    layoutMode,
    isMin,
    isMax,
    initialTime = 0,
    seekSignal,
    onTimeUpdate,
    onToggleMin,
    onToggleMax,
    onSelectSectionTime,
}: StudyVideoPlayerProps) {
    const playerHostRef = useRef<HTMLDivElement>(null);
    const ytPlayerRef = useRef<any>(null);
    const [currentTime, setCurrentTime] = useState(initialTime);
    const [duration, setDuration] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [chapOpen, setChapOpen] = useState(false);

    const ytId = extractYouTubeId(videoUrl);
    const isYouTube = (videoProvider === 'youtube' || Boolean(ytId)) && Boolean(ytId);
    const hi = lang === 'hi';
    const curSec = sections[activeSectionIdx];
    const secLabel = curSec ? ((hi && curSec.shortTitleHi) ? curSec.shortTitleHi : curSec.shortTitleEn) : '';

    // Initialize YouTube IFrame API when video is YouTube
    useEffect(() => {
        if (!isYouTube || !ytId) return;
        let destroyed = false;
        let pollTimer: NodeJS.Timeout | null = null;

        const initPlayer = () => {
            if (destroyed || !playerHostRef.current || !window.YT?.Player) return;
            if (ytPlayerRef.current) {
                try { ytPlayerRef.current.destroy(); } catch {}
            }
            const hostEl = document.createElement('div');
            playerHostRef.current.innerHTML = '';
            playerHostRef.current.appendChild(hostEl);

            ytPlayerRef.current = new window.YT.Player(hostEl, {
                videoId: ytId,
                width: '100%',
                height: '100%',
                playerVars: {
                    rel: 0,
                    modestbranding: 1,
                    playsinline: 1,
                    start: Math.floor(initialTime || 0),
                },
                events: {
                    onReady: (ev: any) => {
                        if (destroyed) return;
                        const d = ev.target.getDuration?.() || 0;
                        if (d > 0) setDuration(d);
                    },
                    onStateChange: (ev: any) => {
                        if (destroyed) return;
                        const YTState = window.YT?.PlayerState;
                        const playing = ev.data === YTState?.PLAYING;
                        setIsPlaying(playing);
                        const d = ev.target.getDuration?.() || 0;
                        if (d > 0) setDuration(d);
                    },
                },
            });

            pollTimer = setInterval(() => {
                if (destroyed || !ytPlayerRef.current?.getCurrentTime) return;
                const t = ytPlayerRef.current.getCurrentTime();
                if (typeof t === 'number' && !Number.isNaN(t)) {
                    setCurrentTime(t);
                    onTimeUpdate(t);
                }
            }, 600);
        };

        if (window.YT?.Player) {
            initPlayer();
        } else {
            const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
            if (!existing) {
                const tag = document.createElement('script');
                tag.src = 'https://www.youtube.com/iframe_api';
                document.head.appendChild(tag);
            }
            const prevReady = window.onYouTubeIframeAPIReady;
            window.onYouTubeIframeAPIReady = () => {
                if (prevReady) prevReady();
                initPlayer();
            };
        }

        return () => {
            destroyed = true;
            if (pollTimer) clearInterval(pollTimer);
            if (ytPlayerRef.current) {
                try { ytPlayerRef.current.destroy(); } catch {}
                ytPlayerRef.current = null;
            }
        };
    }, [ytId, isYouTube]);

    // Seek when user clicks a subchapter timestamp in Notes or Chapter list
    useEffect(() => {
        if (!seekSignal) return;
        const targetTime = Math.max(0, seekSignal.time);
        setCurrentTime(targetTime);
        onTimeUpdate(targetTime);
        if (ytPlayerRef.current?.seekTo) {
            try {
                ytPlayerRef.current.seekTo(targetTime, true);
                ytPlayerRef.current.playVideo?.();
                setIsPlaying(true);
            } catch {}
        }
    }, [seekSignal]);

    // Pause YouTube if user minimizes video
    const handleMinimize = () => {
        if (ytPlayerRef.current?.pauseVideo) {
            try { ytPlayerRef.current.pauseVideo(); } catch {}
        }
        setChapOpen(false);
        onToggleMax(false);
        onToggleMin(true);
    };

    const handleResume = () => {
        onToggleMin(false);
        if (ytPlayerRef.current?.playVideo) {
            try { ytPlayerRef.current.playVideo(); } catch {}
        }
    };

    return (
        <div
            id="vbox"
            className={`relative bg-[#0B1220] ${isMin && layoutMode !== 'land' ? 'min' : ''} ${
                isMax ? 'fixed inset-0 z-[70] grid place-items-center bg-black' : ''
            }`}
        >
            {/* Video Frame */}
            <div
                className={`relative w-full aspect-video bg-[#0B1220] text-white overflow-hidden ${
                    isMin && layoutMode !== 'land' ? 'hidden' : ''
                } ${isMax ? 'w-[min(100%,177.78vh)] max-h-full' : ''}`}
            >
                {/* Top Overlay Controls */}
                <div className="absolute left-0 right-0 top-0 flex justify-between items-center gap-2 px-2.5 pt-2 pb-4 bg-gradient-to-b from-black/70 to-transparent text-[11.5px] text-[#C9D2E0] z-10 pointer-events-none">
                    <span className="truncate font-medium pointer-events-auto">
                        {layoutMode === 'laptop' ? '' : `${chapterTitle} · `}
                        {secLabel ? `§${secLabel}` : ''}
                    </span>
                    <div className="flex items-center gap-1 pointer-events-auto">
                        {sections.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setChapOpen((o) => !o)}
                                aria-label="Chapters list"
                                className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white grid place-items-center cursor-pointer"
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                                    <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
                                </svg>
                            </button>
                        )}
                        {layoutMode !== 'land' && (
                            <button
                                type="button"
                                onClick={handleMinimize}
                                aria-label="Minimise video (pauses it)"
                                className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white grid place-items-center cursor-pointer"
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                                    <path d="M5 12h14" />
                                </svg>
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => onToggleMax(!isMax)}
                            aria-label="Full screen video"
                            className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white grid place-items-center cursor-pointer"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Chapter Timestamp Overlay Popover */}
                {chapOpen && (
                    <div
                        className="absolute right-2 top-11 z-20 w-[min(280px,84%)] rounded-xl p-1.5 shadow-2xl border border-[var(--sm-line)] max-h-[70%] overflow-auto"
                        style={{ background: 'var(--sm-chrome)', color: 'var(--sm-ink)' }}
                    >
                        {sections.map((sec, idx) => (
                            <button
                                key={sec.sectionId || idx}
                                type="button"
                                onClick={() => {
                                    onSelectSectionTime(sec.timestampSeconds || 0);
                                    setChapOpen(false);
                                }}
                                className={`flex justify-between gap-2 w-full py-2 px-2.5 rounded-lg text-[12.5px] text-left cursor-pointer ${
                                    idx === activeSectionIdx ? 'font-bold bg-[var(--sm-soft)]' : 'hover:bg-[var(--sm-soft)]'
                                }`}
                            >
                                <span className="truncate">{(hi && sec.titleHi) ? sec.titleHi : sec.titleEn}</span>
                                <span className="text-[var(--sm-mute)] flex-none font-mono">{formatTime(sec.timestampSeconds || 0)}</span>
                            </button>
                        ))}
                    </div>
                )}

                {/* Player Host */}
                {isYouTube ? (
                    <div ref={playerHostRef} className="w-full h-full" />
                ) : videoUrl ? (
                    <iframe
                        src={videoUrl}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs gap-2 p-4 text-center">
                        <span className="text-2xl">🎬</span>
                        <span>No video URL configured for this lecture yet.</span>
                    </div>
                )}

                {/* Bottom Timeline Markers Strip */}
                {sections.length > 1 && duration > 0 && (
                    <div className="absolute left-0 right-0 bottom-0 px-2.5 py-1 bg-black/75 flex items-center gap-2 text-[10.5px] text-slate-200 pointer-events-none">
                        <span className="font-mono">{formatTime(currentTime)} / {formatTime(duration)}</span>
                        <div className="flex-1 h-1.5 rounded bg-white/20 relative">
                            <div
                                className="h-full rounded bg-orange-500"
                                style={{ width: `${Math.min(100, (currentTime / duration) * 100)}%` }}
                            />
                            {sections.map((s, idx) => (
                                <span
                                    key={idx}
                                    title={s.shortTitleEn}
                                    className="absolute -top-0.5 w-0.5 h-2.5 bg-white/90 rounded"
                                    style={{ left: `${Math.min(99, ((s.timestampSeconds || 0) / duration) * 100)}%` }}
                                />
                            ))}
                        </div>
                        {isPlaying && <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />}
                    </div>
                )}
            </div>

            {/* Minimized Video Bar */}
            {isMin && layoutMode !== 'land' && (
                <button
                    type="button"
                    onClick={handleResume}
                    className="w-full h-11 px-3 bg-[#0B1220] text-white text-[13px] font-semibold flex items-center gap-2 cursor-pointer"
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5l12 7-12 7z" />
                    </svg>
                    <span>
                        {hi ? 'वीडियो फिर से चलाएँ' : 'Resume video'} · {formatTime(currentTime)}
                        {secLabel ? ` · §${secLabel}` : ''}
                    </span>
                </button>
            )}
        </div>
    );
}
