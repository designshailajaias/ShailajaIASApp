'use client';

import React, { useState, useRef } from 'react';
import {
    StudySection,
    StudyLang,
    PracticeTab,
    QuizQuestion,
    MainsQuestionItem,
    PyqItem,
    FlashcardItem,
} from './types';

interface StudyPracticePanelProps {
    sections: StudySection[];
    lang: StudyLang;
    tab: PracticeTab;
    secFilter: number | null;
    idx: number;
    isSheet: boolean;
    isMentorshipUnlocked: boolean;
    quizQuestions: QuizQuestion[];
    mainsQuestions: MainsQuestionItem[];
    pyqs: PyqItem[];
    flashcards: FlashcardItem[];
    mcqAnswers: Record<string, number>;
    flashcardProgress: Record<string, 'again' | 'got'>;
    bookmarks: Record<string, boolean>;
    onChangeTab: (t: PracticeTab) => void;
    onChangeSecFilter: (sec: number | null) => void;
    onChangeIdx: (i: number) => void;
    onSelectMcqOption: (qId: string, optionIndex: number, qData?: QuizQuestion, qIndex?: number) => void;
    onToggleBookmark: (qId: string, qData?: QuizQuestion, qIndex?: number) => void;
    onRateFlashcard: (cardId: string, rating: 'again' | 'got') => void;
    onOpenUploadModal: (questionText: string) => void;
    onOpenDiscussionModal: (type: 'prelims' | 'mains') => void;
    onExpandToSheet?: () => void;
    onCloseSheet?: () => void;
}

export default function StudyPracticePanel({
    sections,
    lang,
    tab,
    secFilter,
    idx,
    isSheet,
    isMentorshipUnlocked,
    quizQuestions,
    mainsQuestions,
    pyqs,
    flashcards,
    mcqAnswers,
    flashcardProgress,
    bookmarks,
    onChangeTab,
    onChangeSecFilter,
    onChangeIdx,
    onSelectMcqOption,
    onToggleBookmark,
    onRateFlashcard,
    onOpenUploadModal,
    onOpenDiscussionModal,
    onExpandToSheet,
    onCloseSheet,
}: StudyPracticePanelProps) {
    const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
    const [openOutlines, setOpenOutlines] = useState<Record<string, boolean>>({});
    const swipeRef = useRef<{ x: number; dx: number } | null>(null);
    const hi = lang === 'hi';

    // Filter items by subchapter index (if secFilter !== null)
    const filteredPre = quizQuestions
        .map((q, i) => ({ ...q, _idKey: q._id || `pre_${i}`, _origIdx: i }))
        .filter((q) => secFilter === null || (q.sectionIndex ?? 0) === secFilter);

    const filteredMains = mainsQuestions
        .map((q, i) => ({ ...q, _idKey: q._id || `mains_${i}` }))
        .filter((q) => secFilter === null || (q.sectionIndex ?? 0) === secFilter);

    const filteredPyq = pyqs
        .map((q, i) => ({ ...q, _idKey: q.id || `pyq_${i}` }))
        .filter((q) => secFilter === null || (q.sectionIndex ?? 0) === secFilter);

    const filteredCards = flashcards
        .map((c, i) => ({ ...c, _idKey: c.id || `card_${i}` }))
        .filter((c) => secFilter === null || (c.sectionIndex ?? 0) === secFilter);

    const activeList: any[] =
        tab === 'pre'
            ? filteredPre
            : tab === 'mains'
            ? filteredMains
            : tab === 'pyq'
            ? filteredPyq
            : filteredCards;

    const safeIdx = Math.min(idx, Math.max(0, activeList.length - 1));
    const currentItem = activeList[safeIdx];

    const sectionTitle = (sIdx?: number) => {
        const s = sections[sIdx ?? 0];
        if (!s) return hi ? 'अध्याय' : 'Chapter';
        return (hi && s.shortTitleHi) ? s.shortTitleHi : s.shortTitleEn;
    };

    const tabsMeta: [PracticeTab, string, number][] = [
        ['pre', hi ? 'प्रारंभिक' : 'Prelims', filteredPre.length],
        ['mains', hi ? 'मुख्य' : 'Mains', filteredMains.length],
        ['pyq', 'PYQs', filteredPyq.length],
        ['cards', hi ? 'कार्ड' : 'Cards', filteredCards.length],
    ];

    return (
        <section className="flex-1 flex flex-col overflow-hidden border-t border-[var(--sm-line)] bg-[var(--sm-chrome)]">
            {/* Top Header Row: 4 Tabs + Section Filter + Expand/Close */}
            <div className="flex items-center gap-1.5 px-2.5 pt-2">
                <div className="grid grid-cols-4 gap-1 flex-1 min-w-0" role="tablist">
                    {tabsMeta.map(([key, label, count]) => (
                        <button
                            key={key}
                            type="button"
                            role="tab"
                            aria-pressed={tab === key}
                            onClick={() => {
                                onChangeTab(key);
                                onChangeIdx(0);
                            }}
                            className={`h-[34px] rounded-[9px] flex items-center justify-center gap-1 px-1 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                                tab === key
                                    ? 'bg-[var(--sm-ink)] text-[var(--sm-chrome)]'
                                    : 'bg-[var(--sm-soft)] text-[var(--sm-mute)] hover:opacity-90'
                            }`}
                        >
                            <span className="truncate">{label}</span>
                            <small className="text-[10.5px] opacity-75 font-bold">{count}</small>
                        </button>
                    ))}
                </div>

                {sections.length > 0 && (
                    <select
                        value={secFilter === null ? '' : String(secFilter)}
                        onChange={(e) => {
                            onChangeSecFilter(e.target.value === '' ? null : Number(e.target.value));
                            onChangeIdx(0);
                        }}
                        aria-label="Filter by section"
                        className="h-[34px] max-w-[96px] rounded-[9px] border border-[var(--sm-line)] bg-[var(--sm-chrome)] text-[12px] font-bold px-1.5"
                    >
                        <option value="">{hi ? 'सभी' : 'All'}</option>
                        {sections.map((s, sIdx) => (
                            <option key={s.sectionId || sIdx} value={sIdx}>
                                {(hi && s.shortTitleHi) ? s.shortTitleHi : s.shortTitleEn}
                            </option>
                        ))}
                    </select>
                )}

                {!isSheet && onExpandToSheet ? (
                    <button
                        type="button"
                        onClick={onExpandToSheet}
                        aria-label="Open practice in a large window"
                        className="w-[34px] h-[34px] rounded-[9px] border border-[var(--sm-line)] bg-[var(--sm-chrome)] grid place-items-center flex-none cursor-pointer"
                    >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                        </svg>
                    </button>
                ) : isSheet && onCloseSheet ? (
                    <button
                        type="button"
                        onClick={onCloseSheet}
                        aria-label="Close practice"
                        className="w-[34px] h-[34px] rounded-[9px] border border-[var(--sm-line)] bg-[var(--sm-chrome)] grid place-items-center flex-none text-sm font-bold cursor-pointer"
                    >
                        ✕
                    </button>
                ) : null}
            </div>

            {/* Question Number Pills (for non-card tabs) */}
            {tab !== 'cards' && activeList.length > 0 && (
                <div className="flex gap-1.5 px-2.5 pt-2 pb-1 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
                    {activeList.map((item, i) => {
                        const ans = mcqAnswers[item._idKey];
                        const correctIdx = item.correctOptionIndex ?? item.correctIndex ?? 0;
                        const isOk = tab === 'pre' && ans !== undefined && ans === correctIdx;
                        const isNo = tab === 'pre' && ans !== undefined && ans !== correctIdx;
                        return (
                            <button
                                key={item._idKey}
                                type="button"
                                onClick={() => onChangeIdx(i)}
                                className={`w-8 h-8 rounded-full border-2 text-[12.5px] font-bold flex-none cursor-pointer ${
                                    i === safeIdx
                                        ? 'bg-[var(--sm-ink)] text-[var(--sm-chrome)] border-[var(--sm-ink)]'
                                        : isOk
                                        ? 'border-green-700 text-green-700 bg-[var(--sm-chrome)]'
                                        : isNo
                                        ? 'border-red-600 text-red-600 bg-[var(--sm-chrome)]'
                                        : 'border-[var(--sm-line)] bg-[var(--sm-chrome)] text-[var(--sm-ink)]'
                                }`}
                            >
                                {i + 1}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Main Content Body */}
            <div className="flex-1 overflow-auto p-3 flex flex-col gap-3">
                {!currentItem ? (
                    <p className="text-center text-xs text-[var(--sm-mute)] py-6">
                        {hi ? 'इस खंड में कोई प्रश्न नहीं।' : 'No items in this section yet.'}
                    </p>
                ) : tab === 'cards' ? (
                    /* ─── FLASHCARDS ─── */
                    (() => {
                        const card = currentItem as FlashcardItem & { _idKey: string };
                        const flipped = Boolean(flippedMap[card._idKey]);
                        const knownCount = filteredCards.filter((c) => flashcardProgress[c._idKey] === 'got').length;
                        return (
                            <>
                                <div className="flex flex-col gap-1.5 text-xs font-bold text-[var(--sm-mute)]">
                                    <span>
                                        {safeIdx + 1} / {filteredCards.length} · {knownCount} {hi ? 'याद' : 'known'}
                                    </span>
                                    <div className="h-1 bg-[var(--sm-soft)] rounded overflow-hidden">
                                        <div
                                            className="h-full bg-[var(--sm-acc)] transition-all duration-300"
                                            style={{ width: `${((safeIdx + 1) / filteredCards.length) * 100}%` }}
                                        />
                                    </div>
                                </div>

                                <div
                                    className="sm-fstage"
                                    onPointerDown={(e) => {
                                        swipeRef.current = { x: e.clientX, dx: 0 };
                                    }}
                                    onPointerMove={(e) => {
                                        if (swipeRef.current) swipeRef.current.dx = e.clientX - swipeRef.current.x;
                                    }}
                                    onPointerUp={() => {
                                        if (!swipeRef.current) return;
                                        const dx = swipeRef.current.dx;
                                        swipeRef.current = null;
                                        if (Math.abs(dx) < 8) {
                                            setFlippedMap((p) => ({ ...p, [card._idKey]: !p[card._idKey] }));
                                        } else if (Math.abs(dx) > 65) {
                                            const n = filteredCards.length;
                                            onChangeIdx((safeIdx + (dx < 0 ? 1 : -1) + n) % n);
                                        }
                                    }}
                                >
                                    <div className={`sm-fcard3 ${flipped ? 'flipped' : ''}`}>
                                        <div className="sm-fface sm-ffront">
                                            <span className="text-[11px] font-bold text-[var(--sm-mute)] tracking-wider uppercase">
                                                {hi ? 'प्रश्न' : 'QUESTION'} · §{sectionTitle(card.sectionIndex)}
                                            </span>
                                            <span className="text-[16.5px] font-semibold leading-snug">{card.front}</span>
                                            <span className="text-xs text-[var(--sm-mute)]">
                                                {hi ? 'पलटने के लिए टैप करें' : 'Tap to flip · swipe for next'}
                                            </span>
                                        </div>
                                        <div className="sm-fface sm-fback">
                                            <span className="text-[11px] font-bold text-indigo-800 tracking-wider uppercase">
                                                {hi ? 'उत्तर' : 'ANSWER'}
                                            </span>
                                            <span className="text-[16px] font-semibold leading-snug">{card.back}</span>
                                            <span className="text-xs text-indigo-800">
                                                {hi ? 'खुद को परखें' : 'How did you do?'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {flipped ? (
                                    <div className="flex justify-between gap-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onRateFlashcard(card._idKey, 'again');
                                                onChangeIdx((safeIdx + 1) % filteredCards.length);
                                            }}
                                            className="flex-1 h-9 rounded-[9px] border border-red-200 bg-[var(--sm-chrome)] text-red-700 font-semibold text-[13px] cursor-pointer"
                                        >
                                            {hi ? 'फिर से' : 'Again'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onRateFlashcard(card._idKey, 'got');
                                                onChangeIdx((safeIdx + 1) % filteredCards.length);
                                            }}
                                            className="flex-1 h-9 rounded-[9px] bg-[var(--sm-acc)] text-white font-semibold text-[13px] cursor-pointer"
                                        >
                                            {hi ? 'याद है' : 'Got it'}
                                        </button>
                                    </div>
                                ) : (
                                    <p className="text-[11.5px] text-[var(--sm-mute)] text-center">
                                        ← {hi ? 'स्वाइप करें या टैप करें' : 'tap card to flip · swipe'} →
                                    </p>
                                )}
                            </>
                        );
                    })()
                ) : tab === 'pre' ? (
                    /* ─── PRELIMS MCQS ─── */
                    (() => {
                        const q = currentItem as QuizQuestion & { _idKey: string; _origIdx: number; statements?: string[]; year?: string };
                        const chosen = mcqAnswers[q._idKey];
                        const done = chosen !== undefined;
                        const correctIdx = q.correctOptionIndex ?? q.correctIndex ?? 0;
                        const qText = (hi && q.questionHi) ? q.questionHi : (q.questionText || q.question || '');
                        const opts = (hi && q.optionsHi?.length) ? q.optionsHi : q.options;
                        const exp = (hi && q.explanationHi) ? q.explanationHi : (q.explanation || '');
                        const isBookmarked = Boolean(bookmarks[q._idKey]);

                        return (
                            <div className="border border-[var(--sm-line)] rounded-xl p-3 flex flex-col gap-2">
                                <div className="flex justify-between items-center text-[11.5px] font-bold text-[var(--sm-mute)]">
                                    <span className="flex items-center gap-1.5">
                                        <span>Q{safeIdx + 1} · §{sectionTitle(q.sectionIndex)}</span>
                                        {q.year && (
                                            <span className="bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded-full text-[10.5px]">
                                                {q.year}
                                            </span>
                                        )}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => onToggleBookmark(q._idKey, q, q._origIdx)}
                                        aria-label="Bookmark question"
                                        className={`w-8 h-8 rounded-lg grid place-items-center cursor-pointer ${
                                            isBookmarked ? 'text-amber-500' : 'text-[var(--sm-mute)]'
                                        }`}
                                    >
                                        <svg width="17" height="17" viewBox="0 0 24 24" fill={isBookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                                            <path d="M6 3h12v18l-6-4-6 4z" />
                                        </svg>
                                    </button>
                                </div>
                                <p className="font-semibold text-[14.5px] leading-snug m-0">{qText}</p>
                                {q.statements && q.statements.length > 0 && (
                                    <ol className="list-decimal pl-5 m-0 space-y-1 text-[13px] leading-snug text-[var(--sm-ink)] bg-[var(--sm-soft)] rounded-lg p-2.5">
                                        {q.statements.map((st, si) => (
                                            <li key={si}>{st}</li>
                                        ))}
                                    </ol>
                                )}
                                <div className="flex flex-col gap-1.5">
                                    {opts.map((opt, k) => {
                                        const isCorrectOpt = done && k === correctIdx;
                                        const isWrongChosen = done && k === chosen && k !== correctIdx;
                                        return (
                                            <button
                                                key={k}
                                                type="button"
                                                onClick={() => {
                                                    if (!done) onSelectMcqOption(q._idKey, k, q, q._origIdx);
                                                }}
                                                className={`flex gap-2.5 items-start w-full text-left px-3 py-2 rounded-[10px] border text-[13.5px] leading-snug cursor-pointer ${
                                                    isCorrectOpt
                                                        ? 'border-green-700 bg-[var(--sm-okbg)]'
                                                        : isWrongChosen
                                                        ? 'border-red-600 bg-[var(--sm-nobg)]'
                                                        : 'border-[var(--sm-line)] bg-[var(--sm-chrome)] hover:bg-[var(--sm-soft)]'
                                                }`}
                                            >
                                                <i
                                                    className={`w-[22px] h-[22px] rounded-full grid place-items-center not-italic text-[11px] font-bold flex-none ${
                                                        isCorrectOpt
                                                            ? 'bg-green-700 text-white'
                                                            : isWrongChosen
                                                            ? 'bg-red-600 text-white'
                                                            : 'bg-[var(--sm-soft)]'
                                                    }`}
                                                >
                                                    {'abcd'[k]}
                                                </i>
                                                <span>{opt}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                                {done && (
                                    <div className="text-[13px] leading-snug p-2.5 rounded-[10px] bg-[var(--sm-soft)]">
                                        <b className={chosen === correctIdx ? 'text-green-700' : 'text-red-600'}>
                                            {chosen === correctIdx ? (hi ? 'सही।' : 'Correct.') : (hi ? 'सही नहीं।' : 'Not quite.')}{' '}
                                        </b>
                                        {exp}
                                    </div>
                                )}
                            </div>
                        );
                    })()
                ) : (
                    /* ─── MAINS & PYQS (handles MCQ PYQs too) ─── */
                    (() => {
                        const item = currentItem as (MainsQuestionItem | PyqItem | (QuizQuestion & { year?: string; statements?: string[]; options?: string[] })) & { _idKey: string; _origIdx?: number };
                        const isPyq = tab === 'pyq';
                        const mcqOpts = Array.isArray((item as { options?: string[] }).options) ? (item as { options?: string[] }).options! : [];
                        if (isPyq && mcqOpts.length >= 2) {
                            const q = item as QuizQuestion & { _idKey: string; _origIdx: number; statements?: string[]; year?: string };
                            const chosen = mcqAnswers[q._idKey];
                            const done = chosen !== undefined;
                            const correctIdx = q.correctOptionIndex ?? q.correctIndex ?? 0;
                            const isBookmarked = Boolean(bookmarks[q._idKey]);
                            return (
                                <div className="border border-[var(--sm-line)] rounded-xl p-3 flex flex-col gap-2">
                                    <div className="flex justify-between items-center text-[11.5px] font-bold text-[var(--sm-mute)]">
                                        <span className="flex items-center gap-1.5">
                                            {q.year && (
                                                <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full">
                                                    UPSC {q.year}
                                                </span>
                                            )}
                                            <span>§{sectionTitle(q.sectionIndex)}</span>
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => onToggleBookmark(q._idKey, q, q._origIdx)}
                                            aria-label="Bookmark question"
                                            className={`w-8 h-8 rounded-lg grid place-items-center cursor-pointer ${
                                                isBookmarked ? 'text-amber-500' : 'text-[var(--sm-mute)]'
                                            }`}
                                        >
                                            <svg width="17" height="17" viewBox="0 0 24 24" fill={isBookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                                                <path d="M6 3h12v18l-6-4-6 4z" />
                                            </svg>
                                        </button>
                                    </div>
                                    <p className="font-semibold text-[14.5px] leading-snug m-0">{q.questionText || q.question || ''}</p>
                                    {q.statements && q.statements.length > 0 && (
                                        <ol className="list-decimal pl-5 m-0 space-y-1 text-[13px] leading-snug text-[var(--sm-ink)] bg-[var(--sm-soft)] rounded-lg p-2.5">
                                            {q.statements.map((st, si) => (
                                                <li key={si}>{st}</li>
                                            ))}
                                        </ol>
                                    )}
                                    <div className="flex flex-col gap-1.5">
                                        {mcqOpts.map((opt, k) => {
                                            const isCorrectOpt = done && k === correctIdx;
                                            const isWrongChosen = done && k === chosen && k !== correctIdx;
                                            return (
                                                <button
                                                    key={k}
                                                    type="button"
                                                    onClick={() => {
                                                        if (!done) onSelectMcqOption(q._idKey, k, q, q._origIdx);
                                                    }}
                                                    className={`flex gap-2.5 items-start w-full text-left px-3 py-2 rounded-[10px] border text-[13.5px] leading-snug cursor-pointer ${
                                                        isCorrectOpt
                                                            ? 'border-green-700 bg-[var(--sm-okbg)]'
                                                            : isWrongChosen
                                                            ? 'border-red-600 bg-[var(--sm-nobg)]'
                                                            : 'border-[var(--sm-line)] bg-[var(--sm-chrome)] hover:bg-[var(--sm-soft)]'
                                                    }`}
                                                >
                                                    <i
                                                        className={`w-[22px] h-[22px] rounded-full grid place-items-center not-italic text-[11px] font-bold flex-none ${
                                                            isCorrectOpt
                                                                ? 'bg-green-700 text-white'
                                                                : isWrongChosen
                                                                ? 'bg-red-600 text-white'
                                                                : 'bg-[var(--sm-soft)]'
                                                        }`}
                                                    >
                                                        {'abcd'[k]}
                                                    </i>
                                                    <span>{opt}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {done && q.explanation && (
                                        <div className="text-[13px] leading-snug p-2.5 rounded-[10px] bg-[var(--sm-soft)]">
                                            <b className={chosen === correctIdx ? 'text-green-700' : 'text-red-600'}>
                                                {chosen === correctIdx ? (hi ? 'सही।' : 'Correct.') : (hi ? 'सही नहीं।' : 'Not quite.')}{' '}
                                            </b>
                                            {q.explanation}
                                        </div>
                                    )}
                                </div>
                            );
                        }

                        const pyqStatements = isPyq && Array.isArray((item as { statements?: string[] }).statements) ? (item as { statements?: string[] }).statements! : [];
                        const qText = isPyq ? (item as PyqItem).question : (item as MainsQuestionItem).questionText;
                        const outlineList: string[] = isPyq
                            ? (item as PyqItem).outline || []
                            : ((item as MainsQuestionItem).approach
                                ? (item as MainsQuestionItem).approach!.split('\n').filter(Boolean)
                                : [(item as MainsQuestionItem).modelAnswer]);
                        const outlineOpen = Boolean(openOutlines[item._idKey]);
                        const isBookmarked = Boolean(bookmarks[item._idKey]);

                        return (
                            <div className="border border-[var(--sm-line)] rounded-xl p-3 flex flex-col gap-2.5">
                                <div className="flex justify-between items-center text-[11.5px] font-bold text-[var(--sm-mute)]">
                                    <span className="flex items-center gap-1.5">
                                        {isPyq && (item as PyqItem).year && (
                                            <span className="bg-indigo-50 text-indigo-800 px-2 py-0.5 rounded-full">
                                                UPSC {(item as PyqItem).year}
                                            </span>
                                        )}
                                        <span>§{sectionTitle(item.sectionIndex)}</span>
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => onToggleBookmark(item._idKey)}
                                        aria-label="Bookmark question"
                                        className={`w-8 h-8 rounded-lg grid place-items-center cursor-pointer ${
                                            isBookmarked ? 'text-amber-500' : 'text-[var(--sm-mute)]'
                                        }`}
                                    >
                                        <svg width="17" height="17" viewBox="0 0 24 24" fill={isBookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                                            <path d="M6 3h12v18l-6-4-6 4z" />
                                        </svg>
                                    </button>
                                </div>
                                <p className="font-semibold text-[14.5px] leading-snug m-0">{qText}</p>
                                {pyqStatements.length > 0 && (
                                    <ol className="list-decimal pl-5 m-0 space-y-1 text-[13px] leading-snug text-[var(--sm-ink)] bg-[var(--sm-soft)] rounded-lg p-2.5">
                                        {pyqStatements.map((st, si) => (
                                            <li key={si}>{st}</li>
                                        ))}
                                    </ol>
                                )}
                                <div className="flex flex-wrap gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => setOpenOutlines((p) => ({ ...p, [item._idKey]: !p[item._idKey] }))}
                                        className="h-[34px] px-2.5 rounded-[9px] border border-[var(--sm-line)] bg-[var(--sm-chrome)] text-[12.5px] font-semibold flex items-center gap-1 cursor-pointer"
                                    >
                                        {outlineOpen ? '▾' : '▸'} {hi ? 'उत्तर की रूपरेखा' : 'Answer outline'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onOpenUploadModal(qText)}
                                        className={`h-[34px] px-2.5 rounded-[9px] border border-[var(--sm-line)] text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer ${
                                            isMentorshipUnlocked
                                                ? 'bg-[var(--sm-chrome)] text-[var(--sm-ink)]'
                                                : 'bg-[var(--sm-soft)] text-[var(--sm-mute)]'
                                        }`}
                                    >
                                        {!isMentorshipUnlocked && <span>🔒</span>}
                                        {hi ? 'उत्तर अपलोड करें' : 'Upload answer'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onOpenDiscussionModal('mains')}
                                        className={`h-[34px] px-2.5 rounded-[9px] border border-[var(--sm-line)] text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer ${
                                            isMentorshipUnlocked
                                                ? 'bg-[var(--sm-chrome)] text-[var(--sm-ink)]'
                                                : 'bg-[var(--sm-soft)] text-[var(--sm-mute)]'
                                        }`}
                                    >
                                        {!isMentorshipUnlocked && <span>🔒</span>}
                                        {hi ? 'चर्चा वीडियो' : 'Discussion video'}
                                    </button>
                                </div>
                                {outlineOpen && (
                                    <div className="text-[13px] leading-relaxed bg-[var(--sm-soft)] rounded-[10px] p-3">
                                        {outlineList.length > 1 ? (
                                            <ul className="list-disc pl-4 space-y-1 m-0">
                                                {outlineList.map((line, li) => <li key={li}>{line}</li>)}
                                            </ul>
                                        ) : (
                                            <div className="whitespace-pre-line">{outlineList[0]}</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })()
                )}

                {/* Previous / Next Navigation */}
                {currentItem && tab !== 'cards' && activeList.length > 1 && (
                    <div className="flex justify-between gap-2 mt-1">
                        <button
                            type="button"
                            disabled={safeIdx === 0}
                            onClick={() => onChangeIdx(Math.max(0, safeIdx - 1))}
                            className="h-9 px-3.5 rounded-[9px] border border-[var(--sm-line)] bg-[var(--sm-chrome)] font-semibold text-[13px] disabled:opacity-40 cursor-pointer"
                        >
                            {hi ? 'पिछला' : 'Previous'}
                        </button>
                        <button
                            type="button"
                            disabled={safeIdx >= activeList.length - 1}
                            onClick={() => onChangeIdx(Math.min(activeList.length - 1, safeIdx + 1))}
                            className="h-9 px-3.5 rounded-[9px] bg-[var(--sm-acc)] text-white font-semibold text-[13px] disabled:opacity-40 cursor-pointer"
                        >
                            {hi ? 'अगला' : 'Next'}
                        </button>
                    </div>
                )}

                <p className="text-[11.5px] text-[var(--sm-mute)] text-center mt-auto pt-1">
                    {hi
                        ? 'आपके उत्तर और बुकमार्क आपकी प्रगति में सहेजे जाते हैं।'
                        : 'Your answers and bookmarks are saved to your progress.'}
                </p>
            </div>
        </section>
    );
}
