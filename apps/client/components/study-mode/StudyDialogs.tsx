'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    StudySection,
    StudyLang,
    StudyViewMode,
    PdfFile,
    TextBoxAnnotation,
    HighlightAnnotation,
    InlineNoteAnnotation,
    InkStrokeAnnotation,
    formatTime,
} from './types';
import {
    downloadStudyPdf,
    printStudyPdf,
    downloadAttachmentFile,
    PdfContentKind,
    PdfLayoutKind,
} from './pdfExport';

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
    courseTitle,
    chapterTitle,
    chapterKick,
    introHtml,
    sections,
    viewMode,
    pdfFiles,
    lang,
    highlights,
    inlineNotes,
    textBoxes,
    inkStrokes,
    onClose,
}: {
    isOpen: boolean;
    courseTitle?: string;
    chapterTitle: string;
    chapterKick?: string;
    introHtml?: string;
    sections: StudySection[];
    viewMode: StudyViewMode;
    pdfFiles: PdfFile[];
    lang: StudyLang;
    highlights: HighlightAnnotation[];
    inlineNotes: InlineNoteAnnotation[];
    textBoxes: TextBoxAnnotation[];
    inkStrokes: InkStrokeAnnotation[];
    onClose: () => void;
}) {
    const [content, setContent] = useState<PdfContentKind>(viewMode === 'summary' ? 'summary' : 'notes');
    const [layout, setLayout] = useState<PdfLayoutKind>('two');
    const [includeMarkings, setIncludeMarkings] = useState(true);
    const [exporting, setExporting] = useState(false);
    const [progressText, setProgressText] = useState('');
    const [errorText, setErrorText] = useState('');
    const [doneText, setDoneText] = useState('');

    useEffect(() => {
        if (isOpen) {
            setContent(viewMode === 'summary' ? 'summary' : 'notes');
            setErrorText('');
            setDoneText('');
            setProgressText('');
        }
    }, [isOpen, viewMode]);

    if (!isOpen) return null;
    const hi = lang === 'hi';
    const marksCount = highlights.length + inlineNotes.length + textBoxes.length + inkStrokes.length;

    const getFullUrl = (url: string) => {
        if (!url) return '';
        if (url.startsWith('http')) return url;
        return `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
    };

    const handleDownloadNotesPdf = async () => {
        if (exporting) return;
        setExporting(true);
        setErrorText('');
        setDoneText('');
        setProgressText(hi ? 'PDF तैयार हो रहा है...' : 'Preparing PDF...');
        try {
            await downloadStudyPdf({
                courseTitle,
                chapterTitle,
                chapterKick,
                introHtml,
                sections,
                lang,
                content,
                layout,
                includeMarkings: includeMarkings && content === 'notes',
                highlights,
                inlineNotes,
                textBoxes,
                inkStrokes,
                onProgress: (lbl) => setProgressText(lbl),
            });
            setDoneText(hi ? 'PDF डाउनलोड शुरू हो गया है।' : 'PDF downloaded successfully.');
        } catch (err) {
            console.error('Study PDF download error:', err);
            setErrorText(hi ? 'PDF बनाने में समस्या आई। कृपया Print PDF आज़माएँ।' : 'Could not generate PDF file directly. Please try Print / Save Vector PDF below.');
        } finally {
            setExporting(false);
            setProgressText('');
        }
    };

    const handlePrintVectorPdf = async () => {
        if (exporting) return;
        setErrorText('');
        setDoneText('');
        try {
            await printStudyPdf({
                courseTitle,
                chapterTitle,
                chapterKick,
                introHtml,
                sections,
                lang,
                content,
                layout,
                includeMarkings: includeMarkings && content === 'notes',
                highlights,
                inlineNotes,
                textBoxes,
                inkStrokes,
            });
        } catch (err) {
            console.error('Study PDF print error:', err);
            setErrorText(hi ? 'प्रिंट विंडो नहीं खुल सकी।' : 'Could not open print preview.');
        }
    };

    return (
        <div className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
            <div
                role="dialog"
                aria-label={hi ? 'PDF डाउनलोड करें' : 'Download PDF'}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[460px] rounded-2xl p-4 flex flex-col gap-3.5 shadow-2xl max-h-[90vh] overflow-y-auto"
                style={{ background: 'var(--sm-chrome)', color: 'var(--sm-ink)' }}
            >
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className="text-base font-bold m-0">{hi ? 'PDF डाउनलोड करें' : 'Download Study PDF'}</h3>
                        <p className="text-xs text-[var(--sm-mute)] m-0 mt-0.5 truncate max-w-[360px]">
                            {chapterTitle}
                        </p>
                    </div>
                    <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg bg-[var(--sm-soft)] cursor-pointer">✕</button>
                </div>

                {/* Content choice */}
                <div className="border border-[var(--sm-line)] rounded-xl p-3 flex flex-col gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--sm-mute)]">
                        {hi ? 'सामग्री' : 'CONTENT'}
                    </span>
                    <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                        <input
                            type="radio"
                            name="pdf-content"
                            checked={content === 'notes'}
                            onChange={() => setContent('notes')}
                            className="accent-[var(--sm-acc)]"
                        />
                        <span>{hi ? 'पूरे नोट्स' : 'Full notes'}</span>
                    </label>
                    <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                        <input
                            type="radio"
                            name="pdf-content"
                            checked={content === 'summary'}
                            onChange={() => setContent('summary')}
                            className="accent-[var(--sm-acc)]"
                        />
                        <span>{hi ? 'सारांश शीट' : 'Summary sheet'}</span>
                    </label>
                </div>

                {/* With my markings toggle */}
                {content === 'notes' && (
                    <div className="border border-[var(--sm-line)] rounded-xl p-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <div className="text-sm font-semibold">
                                {hi ? 'मेरे निशानों के साथ' : 'With my markings'}
                            </div>
                            <div className="text-[11px] text-[var(--sm-mute)]">
                                {marksCount > 0
                                    ? (hi ? `${marksCount} हाइलाइट / नोट्स / पेन स्ट्रोक शामिल होंगे` : `Includes ${marksCount} highlight, underline, text box & pen marks`)
                                    : (hi ? 'अभी तक कोई निशान नहीं बनाया गया' : 'Highlights, underlines, text boxes & pen strokes')}
                            </div>
                        </div>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={includeMarkings}
                            onClick={() => setIncludeMarkings((v) => !v)}
                            className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                                includeMarkings ? 'bg-[var(--sm-acc)]' : 'bg-slate-300'
                            }`}
                        >
                            <span
                                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                                    includeMarkings ? 'translate-x-[22px]' : 'translate-x-[2px]'
                                }`}
                            />
                        </button>
                    </div>
                )}

                {/* Sheet layout choice */}
                <div className="border border-[var(--sm-line)] rounded-xl p-3 flex flex-col gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--sm-mute)]">
                        {hi ? 'लेआउट' : 'PAGE LAYOUT'}
                    </span>
                    <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                        <input
                            type="radio"
                            name="pdf-layout"
                            checked={layout === 'two'}
                            onChange={() => setLayout('two')}
                            className="accent-[var(--sm-acc)]"
                        />
                        <span>{hi ? 'लैंडस्केप A4 पर 2 पेज (अनुशंसित)' : '2 pages per landscape A4 sheet (recommended)'}</span>
                    </label>
                    <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                        <input
                            type="radio"
                            name="pdf-layout"
                            checked={layout === 'one'}
                            onChange={() => setLayout('one')}
                            className="accent-[var(--sm-acc)]"
                        />
                        <span>{hi ? 'पोर्ट्रेट A4 पर 1 पेज' : '1 page per portrait A4 sheet'}</span>
                    </label>
                </div>

                {/* Course Handouts (if attached) */}
                {pdfFiles.length > 0 && (
                    <div className="flex flex-col gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--sm-mute)]">
                            {hi ? 'अटैच्ड PDF हैंडआउट' : 'Attached Course PDF Handouts'}
                        </span>
                        {pdfFiles.map((p, idx) => {
                            const fullUrl = getFullUrl(p.pdfUrl);
                            const title = p.title || `Handout ${idx + 1}`;
                            return (
                                <div
                                    key={idx}
                                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-[var(--sm-line)] text-sm font-semibold"
                                >
                                    <span className="truncate flex-1">📄 {title}</span>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => downloadAttachmentFile(fullUrl, title)}
                                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-[var(--sm-soft)] text-[var(--sm-acc)] hover:opacity-90 cursor-pointer"
                                        >
                                            ⬇ Download
                                        </button>
                                        <a
                                            href={fullUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs text-[var(--sm-mute)] hover:underline"
                                        >
                                            Open ↗
                                        </a>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {errorText && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                        {errorText}
                    </div>
                )}
                {doneText && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 font-medium">
                        ✓ {doneText}
                    </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                        type="button"
                        onClick={handlePrintVectorPdf}
                        disabled={exporting}
                        className="h-10 px-3 rounded-[10px] border border-[var(--sm-line)] text-xs font-semibold cursor-pointer hover:bg-[var(--sm-soft)] disabled:opacity-50"
                    >
                        {hi ? 'प्रिंट / वेक्टर PDF' : 'Print / Vector PDF'}
                    </button>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="h-10 px-3.5 rounded-[10px] border border-[var(--sm-line)] text-sm font-semibold cursor-pointer"
                        >
                            {hi ? 'बंद करें' : 'Close'}
                        </button>
                        <button
                            type="button"
                            onClick={handleDownloadNotesPdf}
                            disabled={exporting}
                            className="h-10 px-4 rounded-[10px] bg-[var(--sm-acc)] text-white text-sm font-semibold cursor-pointer hover:opacity-95 disabled:opacity-60 flex items-center gap-2"
                        >
                            {exporting ? (
                                <>
                                    <span className="inline-block w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                    <span>{progressText || (hi ? 'बन रहा है...' : 'Generating...')}</span>
                                </>
                            ) : (
                                <>
                                    <span>⬇</span>
                                    <span>{hi ? 'PDF डाउनलोड करें' : 'Download PDF'}</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
