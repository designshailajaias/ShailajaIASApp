'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    StudySection,
    StudyLang,
    PdfFile,
    TextBoxAnnotation,
    formatTime,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// 1. Text Box Editor Dialog (120 char limit)
export function TextBoxDialog({
    isOpen,
    initialText,
    isNew,
    lang,
    onSave,
    onDelete,
    onClose,
}: {
    isOpen: boolean;
    initialText: string;
    isNew: boolean;
    lang: StudyLang;
    onSave: (val: string) => void;
    onDelete?: () => void;
    onClose: () => void;
}) {
    const [val, setVal] = useState(initialText);
    useEffect(() => {
        setVal(initialText);
    }, [initialText, isOpen]);

    if (!isOpen) return null;
    const hi = lang === 'hi';
    const remaining = 120 - val.length;

    return (
        <div className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
            <div
                role="dialog"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[420px] rounded-2xl p-4 flex flex-col gap-3 shadow-2xl"
                style={{ background: 'var(--sm-chrome)', color: 'var(--sm-ink)' }}
            >
                <div className="flex justify-between items-center">
                    <h3 className="text-base font-bold m-0">
                        {isNew ? (hi ? 'यहाँ लिखें' : 'Write here') : (hi ? 'टेक्स्ट बदलें' : 'Edit text')}
                    </h3>
                    <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg bg-[var(--sm-soft)] cursor-pointer">✕</button>
                </div>
                <textarea
                    rows={3}
                    maxLength={120}
                    autoFocus
                    value={val}
                    onChange={(e) => setVal(e.target.value)}
                    placeholder={hi ? 'अपना नोट लिखें...' : 'Type your note (max 120 chars)...'}
                    className="w-full p-2.5 rounded-[10px] border border-[var(--sm-line)] bg-[var(--sm-chrome)] text-[15px] outline-none"
                />
                <div className={`text-[11px] font-semibold text-right ${remaining < 15 ? 'text-amber-700' : 'text-[var(--sm-mute)]'}`}>
                    {remaining} {hi ? 'अक्षर बाकी' : 'characters left'}
                </div>
                <div className="flex justify-end gap-2">
                    {!isNew && onDelete ? (
                        <button
                            type="button"
                            onClick={onDelete}
                            className="h-10 px-3.5 rounded-[10px] border border-red-200 text-red-600 font-semibold cursor-pointer"
                        >
                            {hi ? 'हटाएँ' : 'Delete'}
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={onClose}
                            className="h-10 px-3.5 rounded-[10px] border border-[var(--sm-line)] font-semibold cursor-pointer"
                        >
                            {hi ? 'रद्द' : 'Cancel'}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => {
                            const cleaned = val.trim().slice(0, 120);
                            if (cleaned) onSave(cleaned);
                            else onClose();
                        }}
                        className="h-10 px-4 rounded-[10px] bg-[var(--sm-acc)] text-white font-semibold cursor-pointer"
                    >
                        {hi ? 'सहेजें' : 'Save'}
                    </button>
                </div>
            </div>
        </div>
    );
}

// 2. Ask Doubt / Report Error Dialog (wired to POST /api/doubts)
export function DoubtOrReportDialog({
    mode,
    courseId,
    chapterId,
    chapterTitle,
    sections,
    activeSectionIdx,
    videoTime,
    lang,
    token,
    isLoggedIn,
    onClose,
}: {
    mode: 'doubt' | 'report' | null;
    courseId: string;
    chapterId: string;
    chapterTitle: string;
    sections: StudySection[];
    activeSectionIdx: number;
    videoTime: number;
    lang: StudyLang;
    token: string | null;
    isLoggedIn: boolean;
    onClose: () => void;
}) {
    const [where, setWhere] = useState('');
    const [text, setText] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const curSec = sections[activeSectionIdx];
    const hi = lang === 'hi';

    useEffect(() => {
        if (mode) {
            setWhere(curSec ? curSec.titleEn : chapterTitle);
            setText('');
            setFile(null);
            setSuccess(false);
            setError('');
        }
    }, [mode, curSec, chapterTitle]);

    if (!mode) return null;

    const handleSubmit = async () => {
        if (!text.trim()) {
            setError(hi ? 'कृपया विवरण लिखें।' : 'Please enter details before submitting.');
            return;
        }
        if (!isLoggedIn || !token) {
            setError('Please sign in to submit.');
            return;
        }
        setSubmitting(true);
        setError('');
        try {
            let uploadedImageUrl: string | undefined;
            if (file) {
                const fd = new FormData();
                fd.append('file', file);
                const upRes = await fetch(`${API_URL}/api/upload/image`, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${token}` },
                    body: fd,
                });
                const upData = await upRes.json();
                if (upData.success && upData.data?.url) {
                    uploadedImageUrl = upData.data.url;
                }
            }

            const payload = {
                type: mode === 'report' ? 'error_report' : 'doubt',
                courseId,
                chapterId,
                sectionTitle: where || curSec?.shortTitleEn,
                videoTimestamp: Math.floor(videoTime),
                subject: chapterTitle || 'Course Study Mode',
                title: mode === 'report'
                    ? `Error Report: ${chapterTitle} (${where})`
                    : `Study Doubt: ${chapterTitle} · ${curSec?.shortTitleEn || ''}`,
                description: text.trim(),
                testItemTitle: `${chapterTitle} · ${formatTime(videoTime)}`,
                imageUrl: uploadedImageUrl,
            };

            const res = await fetch(`${API_URL}/api/doubts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (data.success) {
                setSuccess(true);
            } else {
                setError(data.message || 'Failed to submit');
            }
        } catch {
            setError('Network error while submitting.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
            <div
                role="dialog"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[440px] rounded-2xl p-4 flex flex-col gap-3 shadow-2xl"
                style={{ background: 'var(--sm-chrome)', color: 'var(--sm-ink)' }}
            >
                <div className="flex justify-between items-center">
                    <h3 className="text-base font-bold m-0">
                        {mode === 'doubt' ? (hi ? 'संदेह पूछें' : 'Ask doubt') : (hi ? 'त्रुटि बताएँ' : 'Report error')}
                    </h3>
                    <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg bg-[var(--sm-soft)] cursor-pointer">✕</button>
                </div>

                {!isLoggedIn ? (
                    <div className="py-3 text-center space-y-3">
                        <p className="text-sm text-[var(--sm-mute)]">Sign in to send your {mode === 'doubt' ? 'doubt' : 'report'} directly to mentors.</p>
                        <Link href="/login" className="inline-block px-5 py-2.5 rounded-xl bg-[var(--sm-acc)] text-white text-sm font-bold">
                            Sign In →
                        </Link>
                    </div>
                ) : success ? (
                    <div className="p-3 rounded-xl bg-[var(--sm-okbg)] text-sm space-y-2">
                        <p className="font-semibold m-0">
                            {mode === 'doubt'
                                ? '✓ Your doubt has been sent to our mentors. Track replies in your Profile → My Doubts.'
                                : '✓ Thank you! Your error report has been logged for our academic team.'}
                        </p>
                        <div className="flex justify-end">
                            <button type="button" onClick={onClose} className="h-9 px-4 rounded-lg bg-[var(--sm-acc)] text-white font-semibold cursor-pointer">
                                Done
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        <p className="text-xs text-[var(--sm-mute)] m-0">
                            Auto-tagged: <strong>{chapterTitle}</strong>
                            {curSec ? ` · §${curSec.shortTitleEn}` : ''} · {formatTime(videoTime)}
                        </p>

                        {mode === 'report' && (
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold">Where</label>
                                <select
                                    value={where}
                                    onChange={(e) => setWhere(e.target.value)}
                                    className="w-full p-2 rounded-[10px] border border-[var(--sm-line)] bg-[var(--sm-chrome)] text-sm"
                                >
                                    {sections.map((s, i) => (
                                        <option key={i} value={s.titleEn}>{s.titleEn}</option>
                                    ))}
                                    <option value="Practice question">Practice question</option>
                                    <option value="Video">Video</option>
                                </select>
                            </div>
                        )}

                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold">
                                {mode === 'doubt' ? (hi ? 'आपका प्रश्न' : 'Your question') : 'What is wrong'}
                            </label>
                            <textarea
                                rows={4}
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                placeholder={mode === 'doubt' ? 'Describe your doubt...' : 'Describe the mistake in notes, video or question...'}
                                className="w-full p-2.5 rounded-[10px] border border-[var(--sm-line)] bg-[var(--sm-chrome)] text-sm outline-none"
                            />
                        </div>

                        {mode === 'doubt' && (
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                                className="text-xs"
                            />
                        )}

                        {error && <p className="text-xs text-red-600 font-semibold m-0">⚠️ {error}</p>}

                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={onClose} className="h-10 px-3.5 rounded-[10px] border border-[var(--sm-line)] font-semibold cursor-pointer">
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={handleSubmit}
                                className="h-10 px-4 rounded-[10px] bg-[var(--sm-acc)] text-white font-semibold disabled:opacity-50 cursor-pointer"
                            >
                                {submitting ? 'Sending...' : mode === 'doubt' ? 'Send to mentor' : 'Send report'}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

// 3. Download PDF Dialog (Phase 1: attached PDFs + clean print view)
export function DownloadPdfDialog({
    isOpen,
    chapterTitle,
    pdfFiles,
    lang,
    onClose,
}: {
    isOpen: boolean;
    chapterTitle: string;
    pdfFiles: PdfFile[];
    lang: StudyLang;
    onClose: () => void;
}) {
    if (!isOpen) return null;
    const hi = lang === 'hi';

    const getFullUrl = (url: string) => {
        if (!url) return '';
        if (url.startsWith('http')) return url;
        return `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
    };

    return (
        <div className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
            <div
                role="dialog"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[420px] rounded-2xl p-4 flex flex-col gap-3 shadow-2xl"
                style={{ background: 'var(--sm-chrome)', color: 'var(--sm-ink)' }}
            >
                <div className="flex justify-between items-center">
                    <h3 className="text-base font-bold m-0">{hi ? 'PDF डाउनलोड करें' : 'Download Study Material'}</h3>
                    <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg bg-[var(--sm-soft)] cursor-pointer">✕</button>
                </div>

                <p className="text-xs text-[var(--sm-mute)] m-0">
                    Chapter: <strong>{chapterTitle}</strong>
                </p>

                {pdfFiles.length > 0 && (
                    <div className="flex flex-col gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--sm-mute)]">
                            Course PDF Handouts
                        </span>
                        {pdfFiles.map((p, idx) => (
                            <a
                                key={idx}
                                href={getFullUrl(p.pdfUrl)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--sm-line)] hover:bg-[var(--sm-soft)] text-sm font-semibold"
                            >
                                <span className="truncate">📄 {p.title || `Handout ${idx + 1}`}</span>
                                <span className="text-xs text-[var(--sm-acc)]">Open PDF ↗</span>
                            </a>
                        ))}
                    </div>
                )}

                <div className="p-3 rounded-xl bg-[var(--sm-soft)] text-xs text-[var(--sm-mute)] leading-relaxed">
                    <strong>Phase 2 Server Book PDF:</strong> Automated 2-up landscape A4 book PDFs with your highlights, text boxes, and stylus pen strokes stamped onto the pages will be enabled in the Phase 2 export pipeline.
                </div>

                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-10 px-4 rounded-[10px] border border-[var(--sm-line)] font-semibold cursor-pointer"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
