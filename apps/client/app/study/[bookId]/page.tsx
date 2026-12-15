'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useStudentAuth } from '@/contexts/StudentAuthContext';
import '@/public/fonts/study-fonts.css';
import '@/components/study-mode/study-mode.css';
import {
    StudyBookMeta,
    StudyBookChapter,
    StudyBookUnit,
    StudySectionExtended,
    StudyTheme,
    StudyLang,
    StudyViewMode,
    StudyLayoutMode,
    PracticeTab,
    ActiveTool,
    AnnotationMode,
    ChapterAnnotationState,
    TextBoxAnnotation,
    QuizQuestion,
    MainsQuestionItem,
    PyqItem,
    FlashcardItem,
    StudyPracticeItem,
    CourseNode,
    formatTime,
} from '@/components/study-mode/types';
import StudyVideoPlayer from '@/components/study-mode/StudyVideoPlayer';
import StudyNotesCanvas from '@/components/study-mode/StudyNotesCanvas';
import StudyPracticePanel from '@/components/study-mode/StudyPracticePanel';
import StudyEditToolbar from '@/components/study-mode/StudyEditToolbar';
import StudyChapterDrawer from '@/components/study-mode/StudyChapterDrawer';
import {
    TextBoxDialog,
    DoubtOrReportDialog,
    DownloadPdfDialog,
} from '@/components/study-mode/StudyDialogs';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

const EMPTY_ANNOTATIONS: ChapterAnnotationState = {
    highlights: [],
    inlineNotes: [],
    textBoxes: [],
    inkStrokes: [],
    recallProgress: {},
    flashcardProgress: {},
    mcqAnswers: {},
    bookmarks: {},
    lastVideoTime: 0,
};

function letterToOptionIndex(ans?: string): number {
    const clean = String(ans || '').trim().toUpperCase();
    if (clean === 'A' || clean === '0') return 0;
    if (clean === 'B' || clean === '1') return 1;
    if (clean === 'C' || clean === '2') return 2;
    if (clean === 'D' || clean === '3') return 3;
    return 0;
}

export default function UnifiedStudyBookPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const bookId = decodeURIComponent(String(params?.bookId || ''));
    const isDraftPreview = searchParams?.get('preview') === 'draft';
    const initialChapterIdParam = searchParams?.get('chapter') || '';
    const initialTopicIdParam = searchParams?.get('topic') || '';
    const auth = useStudentAuth();
    const { token, isLoggedIn } = auth;
    const effectivePreviewToken =
        token || (typeof window !== 'undefined' ? localStorage.getItem('token') : null);

    // Book & Chapter data
    const [book, setBook] = useState<StudyBookMeta | null>(null);
    const [chapters, setChapters] = useState<StudyBookChapter[]>([]);
    const [activeChapterId, setActiveChapterId] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    // Viewport & layout
    const [layoutMode, setLayoutMode] = useState<StudyLayoutMode>('laptop');
    const [theme, setTheme] = useState<StudyTheme>('day');
    const [lang, setLang] = useState<StudyLang>('en');
    const [viewMode, setViewMode] = useState<StudyViewMode>('notes');
    const [focusMode, setFocusMode] = useState(false);
    const [videoMin, setVideoMin] = useState(false);
    const [videoMax, setVideoMax] = useState(false);
    const [fitMode, setFitMode] = useState(true);
    const [manualScale, setManualScale] = useState(1);
    const [actualScale, setActualScale] = useState(1);
    const [showPhoneMargin, setShowPhoneMargin] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchCount, setSearchCount] = useState(0);
    const [activeHitIdx, setActiveHitIdx] = useState(0);

    // Video time
    const [videoTime, setVideoTime] = useState(0);
    const [seekSignal, setSeekSignal] = useState<{ time: number; seq: number } | null>(null);
    const [activeSectionIdx, setActiveSectionIdx] = useState(0);

    // Practice tabs
    const [mainPracticeTab, setMainPracticeTab] = useState<PracticeTab>('pre');
    const [mainPracticeSec, setMainPracticeSec] = useState<number | null>(null);
    const [mainPracticeIdx, setMainPracticeIdx] = useState(0);
    const [sheetOpen, setSheetOpen] = useState(false);
    const [sheetPracticeTab, setSheetPracticeTab] = useState<PracticeTab>('pre');
    const [sheetPracticeSec, setSheetPracticeSec] = useState<number | null>(null);
    const [sheetPracticeIdx, setSheetPracticeIdx] = useState(0);

    // Popovers, drawer, modals
    const [activePop, setActivePop] = useState<'' | 'sec' | 'rev' | 'zoom' | 'more'>('');
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [doubtReportMode, setDoubtReportMode] = useState<'doubt' | 'report' | null>(null);
    const [downloadOpen, setDownloadOpen] = useState(false);
    const [uploadModalQuestion, setUploadModalQuestion] = useState<string | null>(null);
    const [uploadFiles, setUploadFiles] = useState<File[]>([]);
    const [uploadingAnswer, setUploadingAnswer] = useState(false);
    const [uploadMessage, setUploadMessage] = useState('');

    // Editing & Annotations
    const [isEditing, setIsEditing] = useState(false);
    const [etbMinimized, setEtbMinimized] = useState(false);
    const [activeTool, setActiveTool] = useState<ActiveTool>(null);
    const [mmode, setMmode] = useState<AnnotationMode>('hl');
    const [activeColor, setActiveColor] = useState('#FACC15');
    const [stylusDetected, setStylusDetected] = useState(false);
    const [annotations, setAnnotations] = useState<ChapterAnnotationState>(EMPTY_ANNOTATIONS);
    const [markedChaptersMap, setMarkedChaptersMap] = useState<Record<string, boolean>>({});
    const undoStackRef = useRef<(() => void)[]>([]);
    const [undoCount, setUndoCount] = useState(0);
    const [textBoxDialogState, setTextBoxDialogState] = useState<{
        isOpen: boolean;
        isNew: boolean;
        tb?: TextBoxAnnotation;
        blockId?: string;
        dx?: number;
        dy?: number;
    }>({ isOpen: false, isNew: true });

    const [toastMsg, setToastMsg] = useState('');
    const toastTimerRef = useRef<NodeJS.Timeout | null>(null);
    const saveTimerRef = useRef<NodeJS.Timeout | null>(null);
    const rdRef = useRef<HTMLDivElement>(null);

    const hi = lang === 'hi';

    const showToast = useCallback((msg: string, ms = 1600) => {
        setToastMsg(msg);
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => setToastMsg(''), ms);
    }, []);

    // Viewport detection
    useEffect(() => {
        const detect = () => {
            const w = window.innerWidth;
            const h = window.innerHeight;
            if (w >= 900 && h >= 560) setLayoutMode('laptop');
            else if (h >= w) setLayoutMode('portrait');
            else setLayoutMode('land');
        };
        detect();
        window.addEventListener('resize', detect);
        window.addEventListener('orientationchange', detect);
        return () => {
            window.removeEventListener('resize', detect);
            window.removeEventListener('orientationchange', detect);
        };
    }, []);

    // Fetch Study Book tree
    useEffect(() => {
        if (!bookId) return;
        let cancelled = false;
        setIsLoading(true);
        setLoadError(null);

        const stageQuery = isDraftPreview ? '?stage=draft' : '';
        const headers: Record<string, string> = {};
        if (isDraftPreview && effectivePreviewToken) {
            headers.Authorization = `Bearer ${effectivePreviewToken}`;
        }

        fetch(`${API_URL}/api/study-books/${encodeURIComponent(bookId)}${stageQuery}`, { headers })
            .then(async (r) => {
                const json = await r.json();
                if (!r.ok || !json.success) {
                    throw new Error(json.message || 'Study book not found');
                }
                return json.data;
            })
            .then((data: { book: StudyBookMeta; chapters: StudyBookChapter[] }) => {
                if (cancelled) return;
                setBook(data.book);
                setChapters(data.chapters || []);

                let selectedCh = data.chapters?.[0]?.chapterId || '';
                if (initialChapterIdParam && data.chapters.some((c) => c.chapterId === initialChapterIdParam)) {
                    selectedCh = initialChapterIdParam;
                } else if (initialTopicIdParam) {
                    const hit = data.chapters.find((c) =>
                        c.units.some((u) => u.parentId === initialTopicIdParam)
                    );
                    if (hit) selectedCh = hit.chapterId;
                }
                setActiveChapterId(selectedCh);
            })
            .catch((err) => {
                if (!cancelled) setLoadError(err instanceof Error ? err.message : 'Unable to load study book');
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [bookId, isDraftPreview, effectivePreviewToken, initialChapterIdParam, initialTopicIdParam]);

    const currentChapter = useMemo(
        () => chapters.find((c) => c.chapterId === activeChapterId) || chapters[0] || null,
        [chapters, activeChapterId]
    );

    const hasVideo = Boolean(currentChapter?.youtubeUrl && currentChapter.youtubeUrl.trim().length > 0);

    // Build sections & practice arrays + block -> parentId & block -> version lookup maps
    const {
        sections,
        quizQuestions,
        mainsQuestions,
        pyqs,
        flashcards,
        blockParentMap,
        blockVersionMap,
        practiceParentMap,
        unitParentIds,
    } = useMemo(() => {
        const secs: StudySectionExtended[] = [];
        const quizzes: (QuizQuestion & { statements?: string[]; year?: string })[] = [];
        const mains: MainsQuestionItem[] = [];
        const pyqList: (PyqItem & { statements?: string[]; options?: string[]; correctOptionIndex?: number; explanation?: string })[] = [];
        const cards: FlashcardItem[] = [];
        const blkParent = new Map<string, string>();
        const blkVer = new Map<string, number>();
        const pracParent = new Map<string, string>();
        const pIds: string[] = [];

        if (!currentChapter) {
            return {
                sections: secs,
                quizQuestions: quizzes,
                mainsQuestions: mains,
                pyqs: pyqList,
                flashcards: cards,
                blockParentMap: blkParent,
                blockVersionMap: blkVer,
                practiceParentMap: pracParent,
                unitParentIds: pIds,
            };
        }

        currentChapter.units.forEach((unit: StudyBookUnit, uIdx: number) => {
            const pId = unit.parentId;
            pIds.push(pId);

            const inlinePyqs: StudyPracticeItem[] = [];

            unit.blocks.forEach((blk) => {
                blkParent.set(blk.blockId, pId);
                blkVer.set(blk.blockId, blk.version ?? 1);
            });

            (unit.practice || []).forEach((pq: StudyPracticeItem) => {
                pracParent.set(pq.questionId, pId);

                const opts = [pq.optionA, pq.optionB, pq.optionC, pq.optionD].filter(
                    (x): x is string => Boolean(x && x.trim())
                );

                if (pq.kind === 'mcq') {
                    quizzes.push({
                        _id: pq.questionId,
                        questionText: pq.question,
                        question: pq.question,
                        statements: pq.statements || [],
                        options: opts,
                        correctOptionIndex: letterToOptionIndex(pq.answer),
                        explanation: pq.explanation || '',
                        sectionIndex: uIdx,
                        year: pq.year,
                    });
                } else if (pq.kind === 'pyq') {
                    if (pq.showInNotes) inlinePyqs.push(pq);
                    if (opts.length >= 2) {
                        pyqList.push({
                            id: pq.questionId,
                            question: pq.question,
                            questionText: pq.question,
                            year: pq.year || '',
                            outline: pq.explanation ? [pq.explanation] : [],
                            statements: pq.statements || [],
                            options: opts,
                            correctOptionIndex: letterToOptionIndex(pq.answer),
                            explanation: pq.explanation || '',
                            sectionIndex: uIdx,
                        } as unknown as PyqItem);
                    } else {
                        pyqList.push({
                            id: pq.questionId,
                            question: pq.question,
                            year: pq.year || '',
                            outline: pq.answer ? pq.answer.split('\n').filter(Boolean) : pq.explanation ? [pq.explanation] : [],
                            statements: pq.statements || [],
                            sectionIndex: uIdx,
                        } as PyqItem);
                    }
                } else if (pq.kind === 'mains') {
                    mains.push({
                        _id: pq.questionId,
                        questionText: pq.question,
                        approach: pq.answer || '',
                        modelAnswer: pq.explanation || pq.answer || '',
                        sectionIndex: uIdx,
                    });
                } else if (pq.kind === 'flashcard') {
                    cards.push({
                        id: pq.questionId,
                        front: pq.question,
                        back: pq.answer || pq.explanation || '',
                        sectionIndex: uIdx,
                    });
                }
            });

            const secTitle = unit.topic?.title || unit.title;
            secs.push({
                sectionId: pId,
                parentId: pId,
                titleEn: secTitle,
                shortTitleEn: secTitle.length > 26 ? `${secTitle.slice(0, 24)}…` : secTitle,
                timestampSeconds: unit.videoStartSeconds || 0,
                topicMeta: unit.topic,
                mainsQuestion: book?.bookType === 'ca_mains' ? (unit.question || unit.title) : undefined,
                gsPaper: unit.gsPaper,
                tags: unit.tags,
                inlinePyqs,
                blocks: unit.blocks.map((b) => ({
                    ...b,
                    htmlEn: b.html || b.htmlEn || '',
                    mediaUrl: b.media?.storedUrl || b.mediaUrl,
                })),
            });
        });

        return {
            sections: secs,
            quizQuestions: quizzes,
            mainsQuestions: mains,
            pyqs: pyqList,
            flashcards: cards,
            blockParentMap: blkParent,
            blockVersionMap: blkVer,
            practiceParentMap: pracParent,
            unitParentIds: pIds,
        };
    }, [currentChapter, book?.bookType]);

    // Default active practice tab based on what items exist in this chapter
    useEffect(() => {
        if (quizQuestions.length > 0) setMainPracticeTab('pre');
        else if (mainsQuestions.length > 0) setMainPracticeTab('mains');
        else if (pyqs.length > 0) setMainPracticeTab('pyq');
        else if (flashcards.length > 0) setMainPracticeTab('cards');
    }, [activeChapterId, quizQuestions.length, mainsQuestions.length, pyqs.length, flashcards.length]);

    // Scroll to requested topic if ?topic= was passed
    useEffect(() => {
        if (!initialTopicIdParam || sections.length === 0) return;
        const idx = sections.findIndex((s) => s.parentId === initialTopicIdParam);
        if (idx >= 0) {
            setTimeout(() => {
                document.getElementById(`sm-sec-${idx}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 120);
        }
    }, [initialTopicIdParam, sections]);

    // Load student annotations per parentId for the current chapter
    useEffect(() => {
        if (!isLoggedIn || !token || unitParentIds.length === 0) {
            setAnnotations(EMPTY_ANNOTATIONS);
            return;
        }
        let cancelled = false;
        fetch(
            `${API_URL}/api/study-books/annotations/query?parentIds=${encodeURIComponent(unitParentIds.join(','))}`,
            { headers: { Authorization: `Bearer ${token}` } }
        )
            .then((r) => r.json())
            .then((data) => {
                if (cancelled || !data.success || !data.data) return;
                const byParent = data.data as Record<string, Partial<ChapterAnnotationState>>;
                const merged: ChapterAnnotationState = {
                    highlights: [],
                    inlineNotes: [],
                    textBoxes: [],
                    inkStrokes: [],
                    recallProgress: {},
                    flashcardProgress: {},
                    mcqAnswers: {},
                    bookmarks: {},
                    lastVideoTime: 0,
                };
                Object.values(byParent).forEach((doc) => {
                    if (Array.isArray(doc.highlights)) merged.highlights.push(...doc.highlights);
                    if (Array.isArray(doc.inlineNotes)) merged.inlineNotes.push(...doc.inlineNotes);
                    if (Array.isArray(doc.textBoxes)) merged.textBoxes.push(...doc.textBoxes);
                    if (Array.isArray(doc.inkStrokes)) merged.inkStrokes.push(...doc.inkStrokes);
                    if (doc.mcqAnswers) Object.assign(merged.mcqAnswers, doc.mcqAnswers);
                    if (doc.bookmarks) Object.assign(merged.bookmarks, doc.bookmarks);
                });
                setAnnotations(merged);
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, [isLoggedIn, token, unitParentIds]);

    // Persist annotations partitioned back to each parentId (syncs shared topics cleanly!)
    const scheduleSaveAnnotations = useCallback(
        (nextState: ChapterAnnotationState) => {
            if (!isLoggedIn || !token || unitParentIds.length === 0) return;
            if (saveTimerRef.current) clearTimeout(saveTimerRef.current);

            saveTimerRef.current = setTimeout(async () => {
                const defaultParent = unitParentIds[0];
                const buckets = new Map<string, Partial<ChapterAnnotationState>>();
                const ensure = (pid: string) => {
                    if (!buckets.has(pid)) {
                        buckets.set(pid, {
                            highlights: [],
                            inlineNotes: [],
                            textBoxes: [],
                            inkStrokes: [],
                            mcqAnswers: {},
                            bookmarks: {},
                        });
                    }
                    return buckets.get(pid)!;
                };

                unitParentIds.forEach((id) => ensure(id));

                nextState.highlights.forEach((h) => {
                    const pid = blockParentMap.get(h.blockId) || defaultParent;
                    const ver = (h as { blockVersion?: number }).blockVersion ?? blockVersionMap.get(h.blockId) ?? 1;
                    ensure(pid).highlights!.push({ ...h, blockVersion: ver });
                });
                nextState.inlineNotes.forEach((n) => {
                    const pid = blockParentMap.get(n.blockId) || defaultParent;
                    const ver = (n as { blockVersion?: number }).blockVersion ?? blockVersionMap.get(n.blockId) ?? 1;
                    ensure(pid).inlineNotes!.push({ ...n, blockVersion: ver } as ChapterAnnotationState['inlineNotes'][number]);
                });
                nextState.textBoxes.forEach((t) => {
                    const pid = blockParentMap.get(t.blockId) || defaultParent;
                    const ver = (t as { blockVersion?: number }).blockVersion ?? blockVersionMap.get(t.blockId) ?? 1;
                    ensure(pid).textBoxes!.push({ ...t, blockVersion: ver } as TextBoxAnnotation);
                });
                nextState.inkStrokes.forEach((k) => {
                    const pid = blockParentMap.get(k.blockId) || defaultParent;
                    const ver = (k as { blockVersion?: number }).blockVersion ?? blockVersionMap.get(k.blockId) ?? 1;
                    ensure(pid).inkStrokes!.push({ ...k, blockVersion: ver } as ChapterAnnotationState['inkStrokes'][number]);
                });
                Object.entries(nextState.mcqAnswers || {}).forEach(([qId, ansIdx]) => {
                    const pid = practiceParentMap.get(qId) || defaultParent;
                    ensure(pid).mcqAnswers![qId] = ansIdx;
                });
                Object.entries(nextState.bookmarks || {}).forEach(([qId, bVal]) => {
                    const pid = practiceParentMap.get(qId) || defaultParent;
                    ensure(pid).bookmarks![qId] = bVal;
                });

                await Promise.all(
                    Array.from(buckets.entries()).map(([pid, payload]) =>
                        fetch(`${API_URL}/api/study-books/annotations/${encodeURIComponent(pid)}`, {
                            method: 'PUT',
                            headers: {
                                'Content-Type': 'application/json',
                                Authorization: `Bearer ${token}`,
                            },
                            body: JSON.stringify(payload),
                        }).catch(() => {})
                    )
                );

                if (currentChapter) {
                    const hasMarks =
                        nextState.highlights.length > 0 ||
                        nextState.inlineNotes.length > 0 ||
                        nextState.textBoxes.length > 0 ||
                        nextState.inkStrokes.length > 0;
                    setMarkedChaptersMap((prev) => ({ ...prev, [currentChapter.chapterId]: hasMarks }));
                }
            }, 600);
        },
        [isLoggedIn, token, unitParentIds, blockParentMap, blockVersionMap, practiceParentMap, currentChapter]
    );

    const updateAnnotations = useCallback(
        (updater: (prev: ChapterAnnotationState) => ChapterAnnotationState, undoAction?: () => void, skipUndo = false) => {
            setAnnotations((prev) => {
                const next = updater(prev);
                scheduleSaveAnnotations(next);
                return next;
            });
            if (!skipUndo && undoAction) {
                undoStackRef.current.push(undoAction);
                setUndoCount(undoStackRef.current.length);
            }
        },
        [scheduleSaveAnnotations]
    );

    const handleUndo = useCallback(() => {
        const fn = undoStackRef.current.pop();
        setUndoCount(undoStackRef.current.length);
        if (fn) {
            fn();
            showToast(hi ? 'पूर्ववत किया गया' : 'Undone', 1000);
        }
    }, [hi, showToast]);

    const handleSeekVideo = useCallback(
        (seconds: number) => {
            if (focusMode) setFocusMode(false);
            setSeekSignal((s) => ({ time: seconds, seq: (s?.seq || 0) + 1 }));
        },
        [focusMode]
    );

    const scrollToSection = useCallback(
        (sIdx: number) => {
            setActiveSectionIdx(sIdx);
            const el = document.getElementById(`sm-sec-${sIdx}`);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        },
        []
    );

    const getPracticeCountForSection = useCallback(
        (sIdx: number) => {
            const p = quizQuestions.filter((q) => (q.sectionIndex ?? 0) === sIdx).length;
            const m = mainsQuestions.filter((q) => (q.sectionIndex ?? 0) === sIdx).length;
            const y = pyqs.filter((q) => (q.sectionIndex ?? 0) === sIdx).length;
            const c = flashcards.filter((q) => (q.sectionIndex ?? 0) === sIdx).length;
            return p + m + y + c;
        },
        [quizQuestions, mainsQuestions, pyqs, flashcards]
    );

    // Chapter drawer adapter objects (reusing StudyChapterDrawer component)
    const drawerChapters = useMemo(
        () =>
            chapters.map((ch) => ({
                node: {
                    _id: ch.chapterId,
                    title: ch.title,
                    level: 'topic' as const,
                    order: ch.order,
                    videos: [],
                    isPublished: true,
                    isLocked: false,
                } as CourseNode,
                videoIndex: 0,
                title: ch.title,
                subtitle: `${ch.units.length} ${book?.bookType === 'ca_prelims' ? 'topics' : book?.bookType === 'ca_mains' ? 'questions' : 'sections'}`,
                durationSeconds: ch.durationSeconds,
            })),
        [chapters, book?.bookType]
    );

    const drawerRootCourse: CourseNode | null = book
        ? {
              _id: book.bookId,
              title: book.title,
              level: 'subject',
              order: 0,
              videos: [],
              isPublished: true,
              isLocked: false,
          }
        : null;

    const curChapterIdx = chapters.findIndex((c) => c.chapterId === currentChapter?.chapterId);
    const prevChapter = curChapterIdx > 0 ? chapters[curChapterIdx - 1] : null;
    const nextChapter = curChapterIdx >= 0 && curChapterIdx < chapters.length - 1 ? chapters[curChapterIdx + 1] : null;

    const backHref =
        book?.moduleType === 'ca_magazine'
            ? '/current-affairs'
            : book?.moduleType === 'resource'
            ? '/resources'
            : '/courses';
    const backLabel =
        book?.moduleType === 'ca_magazine'
            ? 'Current Affairs'
            : book?.moduleType === 'resource'
            ? 'Resources'
            : 'Video Courses';

    const handleSelectMode = (mode: AnnotationMode) => {
        if (layoutMode === 'laptop' && mmode === mode && activeTool && activeTool !== 'er') {
            setActiveTool(null);
            return;
        }
        setMmode(mode);
        const map: Record<AnnotationMode, ActiveTool> = {
            hl: 'mark',
            ul: 'mark',
            note: 'note',
            pen: 'pen',
            hpen: 'hpen',
        };
        setActiveTool(map[mode]);
    };

    const handleOpenUploadModal = (qText: string) => {
        setUploadModalQuestion(qText);
        setUploadFiles([]);
        setUploadMessage('');
    };

    const handleSubmitAnswerUpload = async () => {
        if (uploadFiles.length === 0 || !token) return;
        setUploadingAnswer(true);
        setUploadMessage('');
        try {
            const fd = new FormData();
            uploadFiles.forEach((f) => fd.append('answerSheets', f));
            fd.append('testTitle', `${currentChapter?.title || book?.title || 'Study Mains'} · ${uploadModalQuestion?.slice(0, 60) || ''}`);
            const res = await fetch(`${API_URL}/api/mts/submissions`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: fd,
            });
            const data = await res.json();
            if (data.success) {
                setUploadMessage('✓ Answer uploaded! Your mentor will evaluate it shortly.');
                setUploadFiles([]);
            } else {
                setUploadMessage(`⚠️ ${data.message || 'Upload failed'}`);
            }
        } catch {
            setUploadMessage('⚠️ Network error while uploading');
        } finally {
            setUploadingAnswer(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen grid place-items-center bg-[#F4F5F7]">
                <div className="text-center space-y-3">
                    <div className="w-10 h-10 border-4 border-[#163C68] border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-sm font-semibold text-gray-600">Loading Study Mode...</p>
                </div>
            </div>
        );
    }

    if (loadError || !book || !currentChapter) {
        return (
            <div className="min-h-screen grid place-items-center bg-[#F4F5F7] p-6">
                <div className="max-w-md w-full bg-white rounded-2xl p-6 text-center space-y-4 shadow-sm border border-gray-200">
                    <div className="text-3xl">📚</div>
                    <h1 className="text-lg font-bold text-[#163C68]">Study Book Not Found</h1>
                    <p className="text-sm text-gray-600">{loadError || 'This study book is either not published yet or does not exist.'}</p>
                    <div className="flex justify-center gap-3">
                        <Link
                            href="/courses"
                            className="inline-block px-5 py-2.5 rounded-xl bg-[#163C68] text-white text-sm font-semibold no-underline"
                        >
                            ← Back to Courses
                        </Link>
                        {isDraftPreview && (
                            <Link
                                href="/admin/study-books"
                                className="inline-block px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold no-underline"
                            >
                                Study Book Desk
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    const chapterTitle = currentChapter.title;
    const curSec = sections[activeSectionIdx] || sections[0];
    const curSecShort = curSec ? curSec.shortTitleEn : chapterTitle;

    const rootClasses = [
        'sm-root',
        layoutMode === 'laptop' ? 'laptop' : layoutMode === 'portrait' ? 'm-portrait' : 'm-land',
        theme !== 'day' ? `th-${theme}` : '',
        (focusMode || !hasVideo) && layoutMode === 'laptop' ? 'focus' : '',
        videoMin && layoutMode === 'portrait' ? 'vmin' : '',
        videoMax && layoutMode === 'portrait' ? 'vmax' : '',
        layoutMode !== 'laptop' && isEditing && !etbMinimized ? 'editing' : '',
        layoutMode !== 'laptop' && isEditing && etbMinimized ? 'etb-min' : '',
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={rootClasses}>
            {/* Admin Draft Preview Banner */}
            {isDraftPreview && (
                <div
                    style={{ gridColumn: '1 / -1' }}
                    className="bg-[#FEF3C7] border-b border-[#E9C46A] text-[#92400E] px-4 py-1.5 flex items-center justify-between text-xs font-semibold z-40"
                >
                    <span>
                        DRAFT PREVIEW · {book.title} (v{book.version}) — students cannot see unpublished draft edits until you press Publish Live.
                    </span>
                    <Link href="/admin/study-books" className="underline font-bold text-[#163C68]">
                        ← Return to Admin Desk
                    </Link>
                </div>
            )}

            {/* ─── TOP HEADER BAR (LAPTOP) ─── */}
            {layoutMode === 'laptop' && (
                <header className="sm-top">
                    <Link
                        href={backHref}
                        title={`Back to ${backLabel}`}
                        className="sm-hb ico text-[var(--sm-ink)] no-underline"
                    >
                        ←
                    </Link>

                    <button type="button" className="sm-crumb" onClick={() => setDrawerOpen(true)}>
                        <small>{book.title}</small>
                        <strong>{chapterTitle}</strong>
                    </button>

                    {sections.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setActivePop((p) => (p === 'sec' ? '' : 'sec'))}
                            className="flex items-center gap-1.5 h-[34px] px-3 rounded-full border border-[var(--sm-line)] bg-[var(--sm-chrome)] text-[13px] font-bold max-w-[200px] cursor-pointer"
                        >
                            <span className="w-2 h-2 rounded-full bg-orange-500 flex-none shadow-[0_0_0_3px_#FFE4CC]" />
                            <span className="truncate">{curSecShort}</span>
                            <span className="text-[11px] text-[var(--sm-mute)]">▾</span>
                        </button>
                    )}

                    {/* Search in Notes */}
                    <button
                        type="button"
                        className="sm-hb ico"
                        aria-pressed={searchOpen}
                        aria-label="Search in notes"
                        onClick={() => {
                            setSearchOpen((o) => !o);
                            if (searchOpen) setSearchQuery('');
                        }}
                    >
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                            <circle cx="11" cy="11" r="7" />
                            <path d="M20 20l-3.5-3.5" />
                        </svg>
                    </button>

                    {searchOpen && (
                        <div className="sm-srow">
                            <input
                                type="search"
                                autoFocus
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setActiveHitIdx(0);
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && searchCount > 0) {
                                        e.preventDefault();
                                        setActiveHitIdx((i) => (i + 1) % searchCount);
                                    }
                                }}
                                placeholder="Search in notes"
                            />
                            {searchQuery.trim().length >= 2 && (
                                <span>{searchCount > 0 ? `${activeHitIdx + 1}/${searchCount}` : '0'}</span>
                            )}
                            <button
                                type="button"
                                aria-label="Next match"
                                onClick={() => searchCount > 0 && setActiveHitIdx((i) => (i + 1) % searchCount)}
                            >
                                ▾
                            </button>
                        </div>
                    )}

                    {/* Display / Zoom / Theme */}
                    <button
                        type="button"
                        className="sm-hb ico"
                        aria-label="Zoom & Reading theme"
                        onClick={() => setActivePop((p) => (p === 'zoom' ? '' : 'zoom'))}
                    >
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                            <circle cx="11" cy="11" r="7" />
                            <path d="M20 20l-3.5-3.5M8 11h6M11 8v6" />
                        </svg>
                    </button>

                    {/* Download PDF */}
                    <button
                        type="button"
                        className="sm-hb ico"
                        aria-label="Download PDF"
                        onClick={() => setDownloadOpen(true)}
                    >
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                            <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
                        </svg>
                    </button>

                    {hasVideo && (
                        <button
                            type="button"
                            className="sm-hb"
                            aria-pressed={focusMode}
                            onClick={() => setFocusMode((f) => !f)}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                            </svg>
                            <span>{focusMode ? 'Show video & practice' : 'Expand notes'}</span>
                        </button>
                    )}

                    {/* Open Practice Drawer in Reading-only books */}
                    {!hasVideo && (
                        <button
                            type="button"
                            className="sm-hb"
                            onClick={() => setSheetOpen(true)}
                        >
                            <span>✓ Practice ({quizQuestions.length + mainsQuestions.length + pyqs.length})</span>
                        </button>
                    )}

                    <div className="flex-1" />

                    <button type="button" className="sm-hb" onClick={() => setDoubtReportMode('doubt')}>
                        <span>💬 Ask doubt</span>
                    </button>
                    <button type="button" className="sm-hb" onClick={() => setDoubtReportMode('report')}>
                        <span>⚑ Report error</span>
                    </button>
                </header>
            )}

            {/* ─── MOBILE PORTRAIT TOP VIDEO ─── */}
            {layoutMode === 'portrait' && hasVideo && (
                <div style={{ gridArea: 'tv' }}>
                    <StudyVideoPlayer
                        videoUrl={currentChapter.youtubeUrl || ''}
                        videoProvider="youtube"
                        chapterTitle={chapterTitle}
                        sections={sections}
                        activeSectionIdx={activeSectionIdx}
                        lang={lang}
                        layoutMode={layoutMode}
                        isMin={videoMin}
                        isMax={videoMax}
                        initialTime={annotations.lastVideoTime}
                        seekSignal={seekSignal}
                        onTimeUpdate={(t) => setVideoTime(t)}
                        onToggleMin={setVideoMin}
                        onToggleMax={setVideoMax}
                        onSelectSectionTime={handleSeekVideo}
                    />
                </div>
            )}

            {/* ─── MOBILE LANDSCAPE VIDEO OVERLAY ─── */}
            {layoutMode === 'land' && hasVideo && videoMax && (
                <StudyVideoPlayer
                    videoUrl={currentChapter.youtubeUrl || ''}
                    videoProvider="youtube"
                    chapterTitle={chapterTitle}
                    sections={sections}
                    activeSectionIdx={activeSectionIdx}
                    lang={lang}
                    layoutMode={layoutMode}
                    isMin={false}
                    isMax={true}
                    initialTime={annotations.lastVideoTime}
                    seekSignal={seekSignal}
                    onTimeUpdate={(t) => setVideoTime(t)}
                    onToggleMin={setVideoMin}
                    onToggleMax={setVideoMax}
                    onSelectSectionTime={handleSeekVideo}
                />
            )}

            {/* ─── MOBILE FLOATING SEARCH BAR ─── */}
            {layoutMode !== 'laptop' && searchOpen && (
                <div className="sm-srow">
                    <input
                        type="search"
                        autoFocus
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setActiveHitIdx(0);
                        }}
                        placeholder="Search in notes"
                    />
                    {searchQuery.trim().length >= 2 && (
                        <span>{searchCount > 0 ? `${activeHitIdx + 1}/${searchCount}` : '0'}</span>
                    )}
                    <button type="button" onClick={() => searchCount > 0 && setActiveHitIdx((i) => (i + 1) % searchCount)}>▾</button>
                    <button type="button" onClick={() => { setSearchOpen(false); setSearchQuery(''); }}>✕</button>
                </div>
            )}

            {/* ─── LEFT NOTES CANVAS ─── */}
            <main ref={rdRef} className="sm-rd">
                {layoutMode === 'laptop' && viewMode === 'notes' && !isEditing && (
                    <button
                        type="button"
                        onClick={() => {
                            setIsEditing(true);
                            setActiveTool('mark');
                        }}
                        className="fixed bottom-4 left-4 z-20 flex items-center gap-2 h-11 px-4 rounded-full bg-[var(--sm-ink)] text-[var(--sm-chrome)] font-semibold text-sm shadow-xl cursor-pointer"
                    >
                        <span>✎</span>
                        <span>Edit / Highlight</span>
                    </button>
                )}

                <StudyNotesCanvas
                    rdRef={rdRef}
                    chapterTitle={chapterTitle}
                    chapterKick={book.subtitle || `${book.title}${book.gsPaper ? ` · ${book.gsPaper}` : ''}`}
                    introHtml=""
                    sections={sections}
                    activeSectionIdx={activeSectionIdx}
                    layoutMode={layoutMode}
                    viewMode={viewMode}
                    theme={theme}
                    lang={lang}
                    focusMode={focusMode}
                    fitMode={fitMode}
                    manualScale={manualScale}
                    showPhoneMargin={showPhoneMargin}
                    searchQuery={searchQuery}
                    activeHitIndex={activeHitIdx}
                    onSearchMatchesCount={setSearchCount}
                    isEditing={isEditing}
                    activeTool={activeTool}
                    mmode={mmode}
                    activeColor={activeColor}
                    stylusDetected={stylusDetected}
                    stylusSim={false}
                    highlights={annotations.highlights}
                    inlineNotes={annotations.inlineNotes}
                    textBoxes={annotations.textBoxes}
                    inkStrokes={annotations.inkStrokes}
                    recallProgress={annotations.recallProgress}
                    onStylusDetected={() => setStylusDetected(true)}
                    onSeekVideo={handleSeekVideo}
                    onSetViewMode={setViewMode}
                    onScrollToSection={scrollToSection}
                    onOpenSubchapterPractice={(sIdx) => {
                        if (layoutMode === 'laptop' && !focusMode && hasVideo) {
                            setMainPracticeSec(sIdx);
                            setMainPracticeIdx(0);
                        } else {
                            setSheetPracticeSec(sIdx);
                            setSheetPracticeIdx(0);
                            setSheetOpen(true);
                        }
                    }}
                    onAddHighlights={(items) => {
                        updateAnnotations(
                            (prev) => ({ ...prev, highlights: [...prev.highlights, ...items] }),
                            () =>
                                updateAnnotations(
                                    (prev) => ({
                                        ...prev,
                                        highlights: prev.highlights.filter((h) => !items.some((i) => i.id === h.id)),
                                    }),
                                    undefined,
                                    true
                                )
                        );
                    }}
                    onEraseHighlight={(id) => {
                        const removed = annotations.highlights.find((h) => h.id === id);
                        if (!removed) return;
                        updateAnnotations(
                            (prev) => ({ ...prev, highlights: prev.highlights.filter((h) => h.id !== id) }),
                            () =>
                                updateAnnotations(
                                    (prev) => ({ ...prev, highlights: [...prev.highlights, removed] }),
                                    undefined,
                                    true
                                )
                        );
                    }}
                    onEraseInlineNote={(id) => {
                        const removed = annotations.inlineNotes.find((n) => n.id === id);
                        if (!removed) return;
                        updateAnnotations(
                            (prev) => ({ ...prev, inlineNotes: prev.inlineNotes.filter((n) => n.id !== id) }),
                            () =>
                                updateAnnotations(
                                    (prev) => ({ ...prev, inlineNotes: [...prev.inlineNotes, removed] }),
                                    undefined,
                                    true
                                )
                        );
                    }}
                    onRequestCreateTextBox={(blockId, dx, dy) => {
                        setTextBoxDialogState({ isOpen: true, isNew: true, blockId, dx, dy });
                    }}
                    onRequestEditTextBox={(tb) => {
                        setTextBoxDialogState({ isOpen: true, isNew: false, tb });
                    }}
                    onMoveTextBox={(id, blockId, dx, dy) => {
                        const prevBox = annotations.textBoxes.find((t) => t.id === id);
                        if (!prevBox) return;
                        updateAnnotations(
                            (prev) => ({
                                ...prev,
                                textBoxes: prev.textBoxes.map((t) => (t.id === id ? { ...t, blockId, dx, dy } : t)),
                            }),
                            () =>
                                updateAnnotations(
                                    (prev) => ({
                                        ...prev,
                                        textBoxes: prev.textBoxes.map((t) => (t.id === id ? prevBox : t)),
                                    }),
                                    undefined,
                                    true
                                )
                        );
                    }}
                    onEraseTextBox={(id) => {
                        const removed = annotations.textBoxes.find((t) => t.id === id);
                        if (!removed) return;
                        updateAnnotations(
                            (prev) => ({ ...prev, textBoxes: prev.textBoxes.filter((t) => t.id !== id) }),
                            () =>
                                updateAnnotations(
                                    (prev) => ({ ...prev, textBoxes: [...prev.textBoxes, removed] }),
                                    undefined,
                                    true
                                )
                        );
                    }}
                    onAddInkStroke={(stroke) => {
                        updateAnnotations(
                            (prev) => ({ ...prev, inkStrokes: [...prev.inkStrokes, stroke] }),
                            () =>
                                updateAnnotations(
                                    (prev) => ({
                                        ...prev,
                                        inkStrokes: prev.inkStrokes.filter((s) => s.id !== stroke.id),
                                    }),
                                    undefined,
                                    true
                                )
                        );
                    }}
                    onEraseInkStroke={(id) => {
                        const removed = annotations.inkStrokes.find((s) => s.id === id);
                        if (!removed) return;
                        updateAnnotations(
                            (prev) => ({ ...prev, inkStrokes: prev.inkStrokes.filter((s) => s.id !== id) }),
                            () =>
                                updateAnnotations(
                                    (prev) => ({ ...prev, inkStrokes: [...prev.inkStrokes, removed] }),
                                    undefined,
                                    true
                                )
                        );
                    }}
                    onUpdateRecallAnswer={(key, value) => {
                        updateAnnotations(
                            (prev) => ({
                                ...prev,
                                recallProgress: { ...prev.recallProgress, [key]: value },
                            }),
                            undefined,
                            true
                        );
                    }}
                    onShowPhoneMargin={() => setShowPhoneMargin(true)}
                    onScaledUpdate={setActualScale}
                    prevChapter={prevChapter ? { id: prevChapter.chapterId, title: prevChapter.title } : null}
                    nextChapter={nextChapter ? { id: nextChapter.chapterId, title: nextChapter.title } : null}
                    onSelectChapter={(chId) => {
                        setActiveChapterId(chId);
                        rdRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    getPracticeCountForSection={getPracticeCountForSection}
                />
            </main>

            {/* ─── LAPTOP RIGHT SIDE PANEL (VIDEO + PRACTICE) ─── */}
            {layoutMode === 'laptop' && hasVideo && (
                <aside className="sm-side">
                    <StudyVideoPlayer
                        videoUrl={currentChapter.youtubeUrl || ''}
                        videoProvider="youtube"
                        chapterTitle={chapterTitle}
                        sections={sections}
                        activeSectionIdx={activeSectionIdx}
                        lang={lang}
                        layoutMode={layoutMode}
                        isMin={videoMin}
                        isMax={videoMax}
                        initialTime={annotations.lastVideoTime}
                        seekSignal={seekSignal}
                        onTimeUpdate={(t) => setVideoTime(t)}
                        onToggleMin={setVideoMin}
                        onToggleMax={setVideoMax}
                        onSelectSectionTime={handleSeekVideo}
                    />
                    <StudyPracticePanel
                        sections={sections}
                        lang={lang}
                        tab={mainPracticeTab}
                        secFilter={mainPracticeSec}
                        idx={mainPracticeIdx}
                        isSheet={false}
                        isMentorshipUnlocked={true}
                        quizQuestions={quizQuestions}
                        mainsQuestions={mainsQuestions}
                        pyqs={pyqs}
                        flashcards={flashcards}
                        mcqAnswers={annotations.mcqAnswers}
                        flashcardProgress={annotations.flashcardProgress}
                        bookmarks={annotations.bookmarks}
                        onChangeTab={setMainPracticeTab}
                        onChangeSecFilter={setMainPracticeSec}
                        onChangeIdx={setMainPracticeIdx}
                        onSelectMcqOption={(qId, optIdx) => {
                            updateAnnotations((prev) => ({
                                ...prev,
                                mcqAnswers: { ...prev.mcqAnswers, [qId]: optIdx },
                            }));
                        }}
                        onToggleBookmark={(qId) => {
                            updateAnnotations((prev) => ({
                                ...prev,
                                bookmarks: { ...prev.bookmarks, [qId]: !prev.bookmarks[qId] },
                            }));
                        }}
                        onRateFlashcard={(cardId, rating) => {
                            updateAnnotations((prev) => ({
                                ...prev,
                                flashcardProgress: { ...prev.flashcardProgress, [cardId]: rating },
                            }));
                        }}
                        onOpenUploadModal={handleOpenUploadModal}
                        onOpenDiscussionModal={() => showToast('Discussion video timestamps are embedded in chapter notes', 1800)}
                        onExpandToSheet={() => {
                            setSheetPracticeTab(mainPracticeTab);
                            setSheetPracticeSec(mainPracticeSec);
                            setSheetPracticeIdx(mainPracticeIdx);
                            setSheetOpen(true);
                        }}
                    />
                </aside>
            )}

            {/* ─── EDIT TOOLBAR ─── */}
            <StudyEditToolbar
                layoutMode={layoutMode}
                lang={lang}
                isEditing={isEditing}
                isMinimized={etbMinimized}
                activeTool={activeTool}
                mmode={mmode}
                activeColor={activeColor}
                stylusDetected={stylusDetected}
                canUndo={undoCount > 0}
                onSelectMode={handleSelectMode}
                onSelectColor={setActiveColor}
                onToggleEraser={() => setActiveTool((prev) => (prev === 'er' ? null : 'er'))}
                onUndo={handleUndo}
                onDone={() => {
                    setIsEditing(false);
                    setActiveTool(null);
                    setEtbMinimized(false);
                }}
                onMinimize={() => setEtbMinimized(true)}
                onExpand={() => setEtbMinimized(false)}
                onShowMobileBar={() => {
                    setIsEditing(false);
                    setActiveTool(null);
                }}
                onOpenMobileSections={() => setActivePop('sec')}
                sectionLabel={curSecShort.split(' ')[0]}
            />

            {/* ─── MOBILE BOTTOM BAR ─── */}
            {layoutMode !== 'laptop' && (
                <nav
                    style={{ gridArea: 'bb', background: 'var(--sm-chrome)', borderTop: '1px solid var(--sm-line)' }}
                    className="flex items-center gap-1 px-1.5 py-1"
                    aria-label="Notes navigation"
                >
                    <button
                        type="button"
                        onClick={() => {
                            if (viewMode !== 'notes') setViewMode('notes');
                            setIsEditing(true);
                            setActiveTool('mark');
                        }}
                        className="flex-1 h-[50px] rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M4 20l4-1 10-10-3-3L5 16l-1 4z" />
                        </svg>
                        <span className="text-[11px] font-semibold text-[var(--sm-mute)]">Edit</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActivePop((p) => (p === 'sec' ? '' : 'sec'))}
                        className="flex-1 h-[50px] rounded-xl bg-[#FFF4E6] text-[#7A3A05] flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                    >
                        <span className="text-[13px] font-bold flex items-center gap-1">
                            <i className="w-1.5 h-1.5 rounded-full bg-orange-500 block" />
                            {curSecShort.split(' ')[0]} ▾
                        </span>
                        <span className="text-[10.5px] font-semibold opacity-80">Section</span>
                    </button>

                    {layoutMode === 'land' && hasVideo && (
                        <button
                            type="button"
                            onClick={() => setVideoMax(true)}
                            className="flex-1 h-[50px] rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                        >
                            <span className="text-sm font-bold">▶</span>
                            <span className="text-[10.5px] font-semibold text-[var(--sm-mute)]">{formatTime(videoTime)}</span>
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => setSheetOpen(true)}
                        className="flex-1 h-[50px] rounded-xl bg-[var(--sm-acc)] text-white flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 11l3 3 8-8" />
                            <path d="M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2h9" />
                        </svg>
                        <span className="text-[11px] font-semibold">Practice</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActivePop((p) => (p === 'more' ? '' : 'more'))}
                        className="flex-1 h-[50px] rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                    >
                        <span className="text-base font-bold leading-none">•••</span>
                        <span className="text-[11px] font-semibold text-[var(--sm-mute)]">More</span>
                    </button>
                </nav>
            )}

            {/* ─── POPOVERS ─── */}
            {activePop && (
                <div className="fixed inset-0 z-30" onClick={() => setActivePop('')}>
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute rounded-2xl shadow-2xl border border-[var(--sm-line)] p-2 max-h-[70%] overflow-auto"
                        style={{
                            background: 'var(--sm-chrome)',
                            color: 'var(--sm-ink)',
                            ...(layoutMode === 'laptop'
                                ? { right: 16, top: 62, width: 350 }
                                : { left: 8, right: 8, bottom: 66 }),
                        }}
                    >
                        {activePop === 'sec' && (
                            <div className="flex flex-col gap-1">
                                {layoutMode !== 'laptop' && (
                                    <div className="flex items-center justify-between gap-2 px-2 py-2 border-b border-[var(--sm-line)]">
                                        <span className="text-xs font-semibold text-[var(--sm-mute)] truncate">{chapterTitle}</span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setActivePop('');
                                                setDrawerOpen(true);
                                            }}
                                            className="px-3 py-1.5 rounded-full bg-[var(--sm-soft)] text-xs font-bold cursor-pointer"
                                        >
                                            ☰ All chapters
                                        </button>
                                    </div>
                                )}
                                {sections.map((s, sIdx) => (
                                    <button
                                        key={s.sectionId || sIdx}
                                        type="button"
                                        onClick={() => {
                                            setActivePop('');
                                            scrollToSection(sIdx);
                                        }}
                                        className={`flex justify-between items-center text-left px-3 py-2.5 rounded-lg text-sm cursor-pointer ${
                                            activeSectionIdx === sIdx ? 'bg-[var(--sm-soft)] font-bold' : 'hover:bg-[var(--sm-soft)]'
                                        }`}
                                    >
                                        <span>{s.titleEn}</span>
                                        {s.timestampSeconds > 0 && (
                                            <span className="text-xs font-mono text-[var(--sm-mute)]">{formatTime(s.timestampSeconds)}</span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}

                        {activePop === 'zoom' && (
                            <div className="p-2 flex flex-col gap-3">
                                <div className="text-xs font-bold text-[var(--sm-mute)] uppercase">Zoom</div>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="range"
                                        min={40}
                                        max={200}
                                        value={Math.round(actualScale * 100)}
                                        onChange={(e) => {
                                            setFitMode(false);
                                            setManualScale(Number(e.target.value) / 100);
                                        }}
                                        className="flex-1"
                                    />
                                    <span className="text-xs font-bold w-10 text-right">{Math.round(actualScale * 100)}%</span>
                                    <button
                                        type="button"
                                        onClick={() => setFitMode(true)}
                                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                                            fitMode ? 'bg-[var(--sm-ink)] text-[var(--sm-chrome)]' : 'border-[var(--sm-line)]'
                                        }`}
                                    >
                                        Fit
                                    </button>
                                </div>

                                <div className="text-xs font-bold text-[var(--sm-mute)] uppercase">Reading mode</div>
                                <div className="flex gap-1 p-1 rounded-xl bg-[var(--sm-soft)]">
                                    {([['day', 'Day'], ['sepia', 'Sepia'], ['night', 'Night']] as const).map(([th, lbl]) => (
                                        <button
                                            key={th}
                                            type="button"
                                            onClick={() => setTheme(th)}
                                            className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                                                theme === th ? 'bg-[var(--sm-chrome)] shadow-xs' : 'text-[var(--sm-mute)]'
                                            }`}
                                        >
                                            {lbl}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activePop === 'more' && (
                            <div className="flex flex-col gap-1">
                                <button type="button" onClick={() => setActivePop('zoom')} className="flex justify-between px-3 py-2.5 rounded-lg text-sm hover:bg-[var(--sm-soft)] cursor-pointer">
                                    <span>Display: zoom &amp; day/night</span><span>›</span>
                                </button>
                                <button type="button" onClick={() => { setActivePop(''); setSearchOpen(true); }} className="flex justify-between px-3 py-2.5 rounded-lg text-sm hover:bg-[var(--sm-soft)] cursor-pointer">
                                    <span>Search in notes</span><span>›</span>
                                </button>
                                <button type="button" onClick={() => { setActivePop(''); setDownloadOpen(true); }} className="flex justify-between px-3 py-2.5 rounded-lg text-sm hover:bg-[var(--sm-soft)] cursor-pointer">
                                    <span>Download PDF</span><span>›</span>
                                </button>
                                <button type="button" onClick={() => { setActivePop(''); setDoubtReportMode('doubt'); }} className="flex justify-between px-3 py-2.5 rounded-lg text-sm hover:bg-[var(--sm-soft)] cursor-pointer">
                                    <span>Ask doubt</span><span>›</span>
                                </button>
                                <button type="button" onClick={() => { setActivePop(''); setDoubtReportMode('report'); }} className="flex justify-between px-3 py-2.5 rounded-lg text-sm hover:bg-[var(--sm-soft)] cursor-pointer">
                                    <span>Report error</span><span>›</span>
                                </button>
                                <Link href={backHref} className="px-3 py-2.5 rounded-lg text-sm font-semibold text-[var(--sm-acc)] hover:bg-[var(--sm-soft)]">
                                    ← Back to {backLabel}
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ─── EXPANDED PRACTICE SHEET ─── */}
            {sheetOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/45 flex items-end md:items-center justify-center"
                    onClick={() => setSheetOpen(false)}
                >
                    <div
                        role="dialog"
                        aria-label="Practice"
                        onClick={(e) => e.stopPropagation()}
                        className="w-full h-[92%] md:w-[min(900px,92%)] md:h-[88%] rounded-t-[18px] md:rounded-2xl flex flex-col overflow-hidden shadow-2xl"
                        style={{ background: 'var(--sm-chrome)', color: 'var(--sm-ink)' }}
                    >
                        <StudyPracticePanel
                            sections={sections}
                            lang={lang}
                            tab={sheetPracticeTab}
                            secFilter={sheetPracticeSec}
                            idx={sheetPracticeIdx}
                            isSheet={true}
                            isMentorshipUnlocked={true}
                            quizQuestions={quizQuestions}
                            mainsQuestions={mainsQuestions}
                            pyqs={pyqs}
                            flashcards={flashcards}
                            mcqAnswers={annotations.mcqAnswers}
                            flashcardProgress={annotations.flashcardProgress}
                            bookmarks={annotations.bookmarks}
                            onChangeTab={setSheetPracticeTab}
                            onChangeSecFilter={setSheetPracticeSec}
                            onChangeIdx={setSheetPracticeIdx}
                            onSelectMcqOption={(qId, optIdx) => {
                                updateAnnotations((prev) => ({
                                    ...prev,
                                    mcqAnswers: { ...prev.mcqAnswers, [qId]: optIdx },
                                }));
                            }}
                            onToggleBookmark={(qId) => {
                                updateAnnotations((prev) => ({
                                    ...prev,
                                    bookmarks: { ...prev.bookmarks, [qId]: !prev.bookmarks[qId] },
                                }));
                            }}
                            onRateFlashcard={(cardId, rating) => {
                                updateAnnotations((prev) => ({
                                    ...prev,
                                    flashcardProgress: { ...prev.flashcardProgress, [cardId]: rating },
                                }));
                            }}
                            onOpenUploadModal={handleOpenUploadModal}
                            onOpenDiscussionModal={() => showToast('Discussion points are inline inside notes', 1800)}
                            onCloseSheet={() => setSheetOpen(false)}
                        />
                    </div>
                </div>
            )}

            {/* ─── CHAPTER DRAWER ─── */}
            <StudyChapterDrawer
                isOpen={drawerOpen}
                rootCourse={drawerRootCourse}
                chapters={drawerChapters}
                activeNodeId={currentChapter.chapterId}
                activeVideoIndex={0}
                sections={sections}
                activeSectionIdx={activeSectionIdx}
                markedChaptersMap={markedChaptersMap}
                lang={lang}
                onClose={() => setDrawerOpen(false)}
                onSelectChapter={(node) => {
                    setActiveChapterId(node._id);
                    rdRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onSelectSection={scrollToSection}
            />

            {/* ─── DIALOGS ─── */}
            <TextBoxDialog
                isOpen={textBoxDialogState.isOpen}
                initialText={textBoxDialogState.tb?.text || ''}
                isNew={textBoxDialogState.isNew}
                lang={lang}
                onClose={() => setTextBoxDialogState({ isOpen: false, isNew: true })}
                onSave={(val) => {
                    if (textBoxDialogState.isNew && textBoxDialogState.blockId !== undefined) {
                        const newTb: TextBoxAnnotation = {
                            id: `tb_${Date.now()}`,
                            blockId: textBoxDialogState.blockId,
                            dx: textBoxDialogState.dx || 40,
                            dy: textBoxDialogState.dy || 0,
                            text: val,
                        };
                        updateAnnotations(
                            (prev) => ({ ...prev, textBoxes: [...prev.textBoxes, newTb] }),
                            () =>
                                updateAnnotations(
                                    (prev) => ({ ...prev, textBoxes: prev.textBoxes.filter((t) => t.id !== newTb.id) }),
                                    undefined,
                                    true
                                )
                        );
                    } else if (textBoxDialogState.tb) {
                        const targetTb = textBoxDialogState.tb;
                        updateAnnotations(
                            (prev) => ({
                                ...prev,
                                textBoxes: prev.textBoxes.map((t) =>
                                    t.id === targetTb.id ? { ...t, text: val } : t
                                ),
                            }),
                            () =>
                                updateAnnotations(
                                    (prev) => ({
                                        ...prev,
                                        textBoxes: prev.textBoxes.map((t) => (t.id === targetTb.id ? targetTb : t)),
                                    }),
                                    undefined,
                                    true
                                )
                        );
                    }
                    setTextBoxDialogState({ isOpen: false, isNew: true });
                }}
                onDelete={
                    textBoxDialogState.tb
                        ? () => {
                              const removed = textBoxDialogState.tb!;
                              updateAnnotations(
                                  (prev) => ({
                                      ...prev,
                                      textBoxes: prev.textBoxes.filter((t) => t.id !== removed.id),
                                  }),
                                  () =>
                                      updateAnnotations(
                                          (prev) => ({ ...prev, textBoxes: [...prev.textBoxes, removed] }),
                                          undefined,
                                          true
                                      )
                              );
                              setTextBoxDialogState({ isOpen: false, isNew: true });
                          }
                        : undefined
                }
            />

            <DoubtOrReportDialog
                mode={doubtReportMode}
                courseId={book.bookId}
                chapterId={currentChapter.chapterId}
                chapterTitle={chapterTitle}
                sections={sections}
                activeSectionIdx={activeSectionIdx}
                videoTime={videoTime}
                lang={lang}
                token={token}
                isLoggedIn={isLoggedIn}
                onClose={() => setDoubtReportMode(null)}
            />

            <DownloadPdfDialog
                isOpen={downloadOpen}
                courseTitle={book.title}
                chapterTitle={chapterTitle}
                chapterKick={book.subtitle}
                introHtml=""
                sections={sections}
                viewMode={viewMode}
                pdfFiles={[]}
                lang={lang}
                highlights={annotations.highlights}
                inlineNotes={annotations.inlineNotes}
                textBoxes={annotations.textBoxes}
                inkStrokes={annotations.inkStrokes}
                onClose={() => setDownloadOpen(false)}
            />

            {/* Answer Upload Modal */}
            {uploadModalQuestion && (
                <div className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4" onClick={() => setUploadModalQuestion(null)}>
                    <div
                        role="dialog"
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-[440px] rounded-2xl p-4 flex flex-col gap-3 shadow-2xl"
                        style={{ background: 'var(--sm-chrome)', color: 'var(--sm-ink)' }}
                    >
                        <div className="flex justify-between items-center">
                            <h3 className="text-base font-bold m-0">Upload handwritten answer</h3>
                            <button type="button" onClick={() => setUploadModalQuestion(null)} className="w-8 h-8 rounded-lg bg-[var(--sm-soft)] cursor-pointer">✕</button>
                        </div>
                        <p className="text-xs font-medium text-[var(--sm-mute)] bg-[var(--sm-soft)] p-2.5 rounded-lg m-0">{uploadModalQuestion}</p>
                        <input
                            type="file"
                            multiple
                            accept="application/pdf,image/*"
                            onChange={(e) => setUploadFiles(Array.from(e.target.files || []))}
                            className="text-xs"
                        />
                        {uploadMessage && <p className="text-xs font-semibold m-0">{uploadMessage}</p>}
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setUploadModalQuestion(null)} className="h-9 px-3 rounded-lg border border-[var(--sm-line)] text-xs font-semibold cursor-pointer">
                                Close
                            </button>
                            <button
                                type="button"
                                disabled={uploadingAnswer || uploadFiles.length === 0}
                                onClick={handleSubmitAnswerUpload}
                                className="h-9 px-4 rounded-lg bg-[var(--sm-acc)] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                            >
                                {uploadingAnswer ? 'Uploading...' : 'Submit for Evaluation'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {toastMsg && <div className="sm-toast">{toastMsg}</div>}
        </div>
    );
}
