'use client';

import { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import DatePicker from '@/components/DatePicker';
import RichTextRenderer from '@/components/RichTextRenderer';
import CaSubNav from '@/components/ca/CaSubNav';
import PreviousMonthMagazineBanner from '@/components/ca/PreviousMonthMagazineBanner';
import Footer from '@/components/Footer';
import { getArticlesByDate, getAdjacentDates, type Article } from '@/lib/api';
import { useRef } from 'react';

// ─── Types ──────────────────────────────────────────────────────────────────

interface MainsQuestion {
    question: string;
    answer: string;
}

interface MainsArticle extends Article {
    context?: string;
    questions?: MainsQuestion[];
    practice?: string;
    practiceModelAnswer?: string;
    valueAdditions?: string;
    visualSummaryUrl?: string;
    videoUrl?: string;
}

function getEmbeddableVideoUrl(rawUrl: string): { kind: 'iframe' | 'video'; src: string } {
    const trimmed = rawUrl.trim();
    const ytMatch = trimmed.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (ytMatch) {
        return { kind: 'iframe', src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0` };
    }
    const vimeoMatch = trimmed.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
        return { kind: 'iframe', src: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
    }
    return { kind: 'video', src: trimmed };
}

function VideoModal({
    videoUrl,
    title,
    onShare,
    copied,
    onClose,
}: {
    videoUrl: string;
    title: string;
    onShare: () => void;
    copied: boolean;
    onClose: () => void;
}) {
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handler);
        document.body.style.overflow = 'hidden';
        return () => {
            window.removeEventListener('keydown', handler);
            document.body.style.overflow = '';
        };
    }, [onClose]);

    const parsed = getEmbeddableVideoUrl(videoUrl);

    return (
        <div className="mains-modal-overlay" onClick={onClose}>
            <div className="mains-modal-content max-w-[780px] w-full p-4 sm:p-5 bg-white rounded-2xl" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#92400E]">Mains Video Explainer</span>
                        <h3 className="m-0 font-serif text-[18px] font-bold text-[#1E3A5F] mt-0.5">{title}</h3>
                    </div>
                    <button onClick={onClose} className="mains-modal-close static" aria-label="Close video">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="aspect-video w-full rounded-xl overflow-hidden bg-[#0F172A]">
                    {parsed.kind === 'iframe' ? (
                        <iframe
                            src={parsed.src}
                            title={title}
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    ) : (
                        <video src={parsed.src} controls className="w-full h-full" />
                    )}
                </div>

                <div className="flex items-center justify-end gap-2 mt-3">
                    <button
                        type="button"
                        onClick={onShare}
                        className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#FAFAF8] text-[#1E3A5F] text-[13.5px] font-semibold cursor-pointer"
                    >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="18" cy="5" r="3" />
                            <circle cx="6" cy="12" r="3" />
                            <circle cx="18" cy="19" r="3" />
                            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                        </svg>
                        <span>{copied ? 'Shailaja IAS Link Copied' : 'Share Video on Shailaja IAS'}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Visual Summary Modal ───────────────────────────────────────────────────

function VisualSummaryModal({
    imageUrl,
    title,
    onShare,
    copied,
    onClose,
}: {
    imageUrl: string;
    title: string;
    onShare: () => void;
    copied: boolean;
    onClose: () => void;
}) {
    // Close on Escape key
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onClose]);

    // Prevent body scroll when modal is open
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = ''; };
    }, []);

    return (
        <div
            className="mains-modal-overlay"
            onClick={onClose}
        >
            <div
                className="mains-modal-content"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="mains-modal-close"
                    aria-label="Close"
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                {/* Image */}
                <div className="mains-modal-image-wrap">
                    <img
                        src={imageUrl}
                        alt={`Visual Summary — ${title}`}
                        className="mains-modal-image"
                    />
                </div>

                {/* Title + Share / Download */}
                <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
                    <p className="mains-modal-title m-0">{title}</p>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onShare}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E5E7EB] bg-white text-[#1E3A5F] text-[13px] font-semibold cursor-pointer"
                        >
                            {copied ? 'Copied link' : 'Share'}
                        </button>
                        <a
                            href={imageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E5E7EB] bg-white text-[#1E3A5F] text-[13px] font-semibold no-underline"
                        >
                            Download
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Q&A Accordion ──────────────────────────────────────────────────────────

function QAAccordion({ questions }: { questions: MainsQuestion[] }) {
    const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

    const toggle = (index: number) => {
        setExpandedIndex(expandedIndex === index ? null : index);
    };

    return (
        <div className="mains-qa-section">
            <div className="mains-section-header">
                <span className="mains-section-icon">❓</span>
                <h2 className="mains-section-title">Questions & Answers</h2>
            </div>
            <div className="mains-accordion">
                {questions.map((qa, index) => (
                    <div
                        key={index}
                        className={`mains-accordion-item ${expandedIndex === index ? 'mains-accordion-item--active' : ''}`}
                    >
                        {/* Question header */}
                        <button
                            onClick={() => toggle(index)}
                            className="mains-accordion-header"
                        >
                            <span className="mains-accordion-number">Q{index + 1}</span>
                            <span className="mains-accordion-question">{qa.question}</span>
                            <span className={`mains-accordion-chevron ${expandedIndex === index ? 'mains-accordion-chevron--open' : ''}`}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>
                            </span>
                        </button>

                        {/* Answer panel */}
                        <div className={`mains-accordion-panel ${expandedIndex === index ? 'mains-accordion-panel--open' : ''}`}>
                            <div className="mains-accordion-answer">
                                <div
                                    className="mains-rich-content"
                                    dangerouslySetInnerHTML={{ __html: qa.answer }}
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Main Page Component ────────────────────────────────────────────────────

function DailyMainsInner() {
    const searchParams = useSearchParams();
    const initialArticleId = searchParams.get('article');
    const initialView = searchParams.get('view');
    const [selectedDate, setSelectedDate] = useState(() => {
        const paramDate = searchParams.get('date');
        if (paramDate) return paramDate;
        return new Date().toISOString().split('T')[0];
    });
    const [articles, setArticles] = useState<MainsArticle[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [adjacentDates, setAdjacentDates] = useState<{ previous: string | null; next: string | null }>({ previous: null, next: null });
    const [showVisualSummary, setShowVisualSummary] = useState(false);
    const [showVideoModal, setShowVideoModal] = useState(false);
    const [showModelAnswer, setShowModelAnswer] = useState(false);
    const [copiedShare, setCopiedShare] = useState(false);
    const pendingIndex = useRef<number | null>(null);
    const initialArticleRef = useRef<string | null>(initialArticleId);
    const initialViewRef = useRef<string | null>(initialView);

    // Update URL when date or current article changes
    useEffect(() => {
        const url = new URL(window.location.href);
        url.searchParams.set('date', selectedDate);
        if (articles[currentIndex]?._id) {
            url.searchParams.set('article', articles[currentIndex]._id);
        }
        window.history.replaceState(null, '', url.toString());
    }, [selectedDate, articles, currentIndex]);

    useEffect(() => {
        setShowModelAnswer(false);
    }, [selectedDate, currentIndex]);

    useEffect(() => {
        const fetchAll = async () => {
            setIsLoading(true);
            try {
                const [articlesData, datesData] = await Promise.all([
                    getArticlesByDate('mains', selectedDate),
                    getAdjacentDates('mains', selectedDate)
                ]);
                setArticles(articlesData as MainsArticle[]);
                setAdjacentDates(datesData);

                if (pendingIndex.current !== null) {
                    setCurrentIndex(pendingIndex.current === -1 ? articlesData.length - 1 : pendingIndex.current);
                    pendingIndex.current = null;
                } else if (initialArticleRef.current) {
                    const matchIdx = articlesData.findIndex((a: Article) => a._id === initialArticleRef.current);
                    const targetIdx = matchIdx >= 0 ? matchIdx : 0;
                    setCurrentIndex(targetIdx);
                    if (initialViewRef.current === 'video' && articlesData[targetIdx]?.videoUrl) {
                        setShowVideoModal(true);
                    } else if (initialViewRef.current === 'infographic' && articlesData[targetIdx]?.visualSummaryUrl) {
                        setShowVisualSummary(true);
                    }
                    initialArticleRef.current = null;
                    initialViewRef.current = null;
                } else {
                    setCurrentIndex(0);
                }
            } catch (error) {
                console.error('Failed to fetch data:', error);
                setArticles([]);
            } finally {
                setIsLoading(false);
            }
        };
        fetchAll();
    }, [selectedDate]);

    const currentArticle = articles[currentIndex];

    const shareMainsLink = useCallback(async (view?: 'video' | 'infographic') => {
        if (!currentArticle) return;
        const url = new URL(`${window.location.origin}/daily-mains`);
        url.searchParams.set('date', selectedDate);
        url.searchParams.set('article', currentArticle._id);
        if (view) url.searchParams.set('view', view);
        const finalUrl = url.toString();
        if (navigator.share) {
            try {
                await navigator.share({ title: `${currentArticle.title} | Shailaja IAS`, url: finalUrl });
                return;
            } catch {
                // fall back to copy
            }
        }
        try {
            await navigator.clipboard.writeText(finalUrl);
            setCopiedShare(true);
            setTimeout(() => setCopiedShare(false), 2000);
        } catch {
            // ignore
        }
    }, [currentArticle, selectedDate]);

    // Check if current article has structured mains fields
    const isStructured = currentArticle && (
        currentArticle.context ||
        (currentArticle.questions && currentArticle.questions.length > 0) ||
        currentArticle.practice ||
        currentArticle.practiceModelAnswer ||
        currentArticle.valueAdditions ||
        currentArticle.visualSummaryUrl ||
        currentArticle.videoUrl
    );

    const goToPrev = useCallback(() => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (adjacentDates.previous) {
            pendingIndex.current = -1;
            setSelectedDate(adjacentDates.previous.split('T')[0]);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [currentIndex, adjacentDates.previous]);

    const goToNext = useCallback(() => {
        if (currentIndex < articles.length - 1) {
            setCurrentIndex(currentIndex + 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (adjacentDates.next) {
            pendingIndex.current = 0;
            setSelectedDate(adjacentDates.next.split('T')[0]);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [currentIndex, articles.length, adjacentDates.next]);

    return (
        <div className="ca-page min-h-screen flex flex-col">
            <CaSubNav active="daily" dailySub="mains" mainsCount={articles.length || undefined} />
            {/* DatePicker & Counter */}
            <div className="ca-header-inner">
                <div className="mb-3">
                    <PreviousMonthMagazineBanner variant="mains" selectedDate={selectedDate} />
                </div>
                <div className="ca-header-row">
                    <DatePicker
                        selectedDate={new Date(selectedDate)}
                        onDateChange={(date) => setSelectedDate(date.toISOString().split('T')[0])}
                    />
                    <div className="flex items-center gap-2 ml-auto">
                        {currentArticle && (
                            <button
                                type="button"
                                onClick={() => shareMainsLink()}
                                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#FAFAF8] text-[#1E3A5F] text-[13px] font-semibold cursor-pointer"
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="18" cy="5" r="3" />
                                    <circle cx="6" cy="12" r="3" />
                                    <circle cx="18" cy="19" r="3" />
                                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                                </svg>
                                <span>{copiedShare ? 'Link copied' : 'Share'}</span>
                            </button>
                        )}
                        {articles.length > 0 && (
                            <span className="ca-counter">
                                {currentIndex + 1} / {articles.length}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Content */}
            <main className="ca-main">
                {isLoading ? (
                    <div className="ca-loading">
                        <div className="ca-spinner" />
                    </div>
                ) : articles.length === 0 ? (
                    <div className="ca-empty">
                        <div className="ca-empty-icon">📝</div>
                        <h2 className="ca-empty-title">No mains content for this date</h2>
                        <p className="ca-empty-text">Try selecting a different date</p>
                        {adjacentDates.previous && (
                            <button
                                onClick={() => {
                                    pendingIndex.current = 0;
                                    setSelectedDate(adjacentDates.previous!.split('T')[0]);
                                }}
                                className="ca-latest-btn"
                            >
                                <svg className="ca-latest-btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Go to latest article
                                <span className="ca-latest-btn-date">
                                    {new Date(adjacentDates.previous).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' })}
                                </span>
                            </button>
                        )}
                    </div>
                ) : currentArticle ? (
                    <div className="mains-article-wrapper">
                        {/* Title */}
                        <h1 className="mains-title">{currentArticle.title}</h1>

                        {isStructured ? (
                            <>
                                {/* Visual Summary & Video Buttons */}
                                {(currentArticle.visualSummaryUrl || currentArticle.videoUrl) && (
                                    <div className="flex flex-col sm:flex-row gap-2.5">
                                        {currentArticle.visualSummaryUrl && (
                                            <button
                                                type="button"
                                                onClick={() => setShowVisualSummary(true)}
                                                className="mains-visual-summary-btn flex-1"
                                            >
                                                <span className="mains-visual-summary-icon">
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
                                                    </svg>
                                                </span>
                                                <span className="mains-visual-summary-text">
                                                    <span className="mains-visual-summary-label">Visual Summary</span>
                                                    <span className="mains-visual-summary-hint">Tap to view mind map / infographic</span>
                                                </span>
                                                <span className="mains-visual-summary-arrow">
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
                                                    </svg>
                                                </span>
                                            </button>
                                        )}

                                        {currentArticle.videoUrl && (
                                            <button
                                                type="button"
                                                onClick={() => setShowVideoModal(true)}
                                                className="flex items-center gap-3 px-4 py-3 bg-white border border-[#E5E7EB] hover:border-[#1E3A5F] rounded-xl text-left cursor-pointer flex-1 transition-colors"
                                            >
                                                <span className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#1E3A5F] flex items-center justify-center shrink-0">
                                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                                                        <circle cx="12" cy="12" r="10" />
                                                        <path d="m10 8 6 4-6 4z" fill="currentColor" />
                                                    </svg>
                                                </span>
                                                <span className="flex-1 min-w-0 flex flex-col">
                                                    <span className="text-[14px] font-bold text-[#1E3A5F]">Video Explainer</span>
                                                    <span className="text-[12px] text-[#64748B]">Watch reel / breakdown &amp; share</span>
                                                </span>
                                                <span className="text-[#64748B]">›</span>
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* Context */}
                                {currentArticle.context && (
                                    <div className="mains-context-section">
                                        <div className="mains-section-header">
                                            <span className="mains-section-icon">📋</span>
                                            <h2 className="mains-section-title">Context</h2>
                                        </div>
                                        <div className="mains-context-body">
                                            <div
                                                className="mains-rich-content"
                                                dangerouslySetInnerHTML={{ __html: currentArticle.context }}
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Q&A Accordion */}
                                {currentArticle.questions && currentArticle.questions.length > 0 && (
                                    <QAAccordion questions={currentArticle.questions} />
                                )}

                                {/* Source */}
                                {currentArticle.source && (() => {
                                    const src = currentArticle.source!;
                                    const name = typeof src === 'string' ? src : src.name;
                                    const url = typeof src === 'object' ? src.url : null;
                                    return (
                                        <div className="mains-source">
                                            <span className="mains-source-icon">🔗</span>
                                            <span className="mains-source-label">Source: </span>
                                            {url ? (
                                                <a href={url} target="_blank" rel="noopener noreferrer" className="mains-source-name mains-source-link">{name}</a>
                                            ) : (
                                                <span className="mains-source-name">{name}</span>
                                            )}
                                        </div>
                                    );
                                })()}

                                {/* Tags */}
                                {currentArticle.tags && currentArticle.tags.length > 0 && (
                                    <div className="mains-tags">
                                        {currentArticle.tags.map((tag, idx) => (
                                            <Link
                                                key={tag}
                                                href={`/search?tag=${encodeURIComponent(tag)}`}
                                                className={`mains-tag ${idx === 0 ? 'mains-tag--primary' : ''}`}
                                            >
                                                {idx === 0 && <span className="mains-tag-icon">📄</span>}
                                                {tag}
                                                {idx === 0 && <span className="mains-tag-arrow">→</span>}
                                            </Link>
                                        ))}
                                    </div>
                                )}

                                {/* Practice */}
                                {(currentArticle.practice || currentArticle.practiceModelAnswer) && (
                                    <div className="mains-practice-section">
                                        <div className="mains-section-header">
                                            <span className="mains-section-icon">📝</span>
                                            <h2 className="mains-section-title">Practice Question</h2>
                                        </div>
                                        <div className="mains-practice-body space-y-3">
                                            {currentArticle.practice && (
                                                <div
                                                    className="mains-rich-content"
                                                    dangerouslySetInnerHTML={{ __html: currentArticle.practice }}
                                                />
                                            )}

                                            {currentArticle.practiceModelAnswer && (
                                                <div className="pt-2 border-t border-[#E2E8F0]">
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowModelAnswer((v) => !v)}
                                                        aria-expanded={showModelAnswer}
                                                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#D97706] bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#92400E] text-[13px] font-bold cursor-pointer transition-colors"
                                                    >
                                                        <span>{showModelAnswer ? 'Hide Model Answer' : 'View Model Answer'}</span>
                                                        <svg
                                                            width="15"
                                                            height="15"
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="2.2"
                                                            className={`transition-transform ${showModelAnswer ? 'rotate-180' : ''}`}
                                                        >
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                                        </svg>
                                                    </button>
                                                    {showModelAnswer && (
                                                        <div className="mt-3 p-4 rounded-xl bg-white border border-[#F1E2BE]">
                                                            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#92400E] mb-1.5">
                                                                Model Answer &amp; Approach
                                                            </span>
                                                            <div
                                                                className="mains-rich-content text-[#1E3A5F]"
                                                                dangerouslySetInnerHTML={{ __html: currentArticle.practiceModelAnswer }}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Value Additions */}
                                {currentArticle.valueAdditions && (
                                    <div className="mains-value-section">
                                        <div className="mains-section-header">
                                            <span className="mains-section-icon">✨</span>
                                            <h2 className="mains-section-title">Value Additions</h2>
                                        </div>
                                        <div className="mains-value-body">
                                            <div
                                                className="mains-rich-content"
                                                dangerouslySetInnerHTML={{ __html: currentArticle.valueAdditions }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            /* ── Legacy fallback: render content via RichTextRenderer ── */
                            <article className="ca-article-card">
                                {currentArticle.imageUrl && (
                                    <figure className="ca-hero-image">
                                        <img src={currentArticle.imageUrl} alt={currentArticle.title} />
                                    </figure>
                                )}
                                <RichTextRenderer content={currentArticle.content} />

                                {currentArticle.source && (() => {
                                    const src = currentArticle.source!;
                                    const name = typeof src === 'string' ? src : src.name;
                                    const url = typeof src === 'object' ? src.url : null;
                                    return (
                                        <div className="mains-source" style={{ marginTop: '24px' }}>
                                            <span className="mains-source-icon">🔗</span>
                                            <span className="mains-source-label">Source: </span>
                                            {url ? (
                                                <a href={url} target="_blank" rel="noopener noreferrer" className="mains-source-name mains-source-link">{name}</a>
                                            ) : (
                                                <span className="mains-source-name">{name}</span>
                                            )}
                                        </div>
                                    );
                                })()}

                                {currentArticle.tags && currentArticle.tags.length > 0 && (
                                    <div className="mains-tags" style={{ marginTop: '16px' }}>
                                        {currentArticle.tags.map((tag, idx) => (
                                            <Link
                                                key={tag}
                                                href={`/search?tag=${encodeURIComponent(tag)}`}
                                                className={`mains-tag ${idx === 0 ? 'mains-tag--primary' : ''}`}
                                            >
                                                {tag}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </article>
                        )}

                        {/* CTA: Practice MCQs */}
                        <div className="ca-cta-section" style={{ marginTop: '24px' }}>
                            <Link href={`/daily-quiz?date=${selectedDate}`} className="ca-cta-card">
                                <div className="ca-cta-icon ca-cta-icon--quiz">📝</div>
                                <div className="ca-cta-content">
                                    <h3 className="ca-cta-title">Practice MCQs from today&apos;s CA</h3>
                                    <p className="ca-cta-subtitle">Test your understanding</p>
                                </div>
                                <span className="ca-cta-arrow">›</span>
                            </Link>
                        </div>

                        {/* Previous / Next Navigation */}
                        <div className="ca-nav">
                            <button
                                onClick={goToPrev}
                                disabled={!adjacentDates.previous && currentIndex === 0}
                                className="ca-nav-btn ca-nav-btn--prev"
                            >
                                ‹ Previous Article
                            </button>
                            <button
                                onClick={goToNext}
                                disabled={!adjacentDates.next && currentIndex === articles.length - 1}
                                className="ca-nav-btn ca-nav-btn--next"
                            >
                                Next Article ›
                            </button>
                        </div>
                    </div>
                ) : null}
            </main>

            {/* Visual Summary Modal */}
            {showVisualSummary && currentArticle?.visualSummaryUrl && (
                <VisualSummaryModal
                    imageUrl={currentArticle.visualSummaryUrl}
                    title={currentArticle.title}
                    onShare={() => shareMainsLink('infographic')}
                    copied={copiedShare}
                    onClose={() => setShowVisualSummary(false)}
                />
            )}

            {/* Video Explainer Modal */}
            {showVideoModal && currentArticle?.videoUrl && (
                <VideoModal
                    videoUrl={currentArticle.videoUrl}
                    title={currentArticle.title}
                    onShare={() => shareMainsLink('video')}
                    copied={copiedShare}
                    onClose={() => setShowVideoModal(false)}
                />
            )}

            <Footer minimal />
        </div>
    );
}

export default function DailyMainsPage() {
    return (
        <Suspense fallback={<div className="ca-loading"><div className="ca-spinner" /></div>}>
            <DailyMainsInner />
        </Suspense>
    );
}
