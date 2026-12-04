'use client';

import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useStudentAuth } from '@/contexts/StudentAuthContext';
import { useAuthorization } from '@/hooks/useAuthorization';
import '@/public/fonts/study-fonts.css';
import '@/components/study-mode/study-mode.css';
import {
    CourseNode,
    VideoItem,
    FetchedQuiz,
    FetchedMpt,
    MainsQuestionItem,
    StudyLayoutMode,
    StudyViewMode,
    StudyTheme,
    StudyLang,
    PracticeTab,
    ActiveTool,
    AnnotationMode,
    HighlightAnnotation,
    TextBoxAnnotation,
    ChapterAnnotationState,
    extractYouTubeId,
    formatTime,
} from '@/components/study-mode/types';
import { buildSectionsForVideo } from '@/components/study-mode/annotationHelpers';
import StudyNotesCanvas from '@/components/study-mode/StudyNotesCanvas';
import StudyVideoPlayer from '@/components/study-mode/StudyVideoPlayer';
import StudyPracticePanel from '@/components/study-mode/StudyPracticePanel';
import StudyEditToolbar from '@/components/study-mode/StudyEditToolbar';
import StudyChapterDrawer from '@/components/study-mode/StudyChapterDrawer';
import {
    TextBoxDialog,
    DoubtOrReportDialog,
    DownloadPdfDialog,
} from '@/components/study-mode/StudyDialogs';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface FlatChapter {
    node: CourseNode;
    videoIndex: number;
    title: string;
    subtitle: string;
    durationSeconds?: number;
}

function flattenChapters(node: CourseNode, breadcrumb: string[] = []): FlatChapter[] {
    const out: FlatChapter[] = [];
    const videos = node.videos || [];
    const subLabel = breadcrumb.length > 0 ? breadcrumb.join(' › ') : node.title;

    if (videos.length > 0) {
        videos.forEach((v, idx) => {
            out.push({
                node,
                videoIndex: idx,
                title: v.title || node.title,
                subtitle: videos.length > 1 ? `${node.title} · Part ${idx + 1}` : subLabel,
                durationSeconds: v.durationSeconds,
            });
        });
    }

    if (node.children && node.children.length > 0) {
        const nextCrumb = node.level === 'course' ? [] : [...breadcrumb, node.title];
        for (const child of node.children) {
            out.push(...flattenChapters(child, nextCrumb));
        }
    }
    return out;
}

export default function CourseStudyModePage() {
    const params = useParams();
    const courseId = params?.id as string;
    const { token, isLoggedIn } = useStudentAuth();
    const auth = useAuthorization();

    // Course & Chapter state
    const [rootCourse, setRootCourse] = useState<CourseNode | null>(null);
    const [chapters, setChapters] = useState<FlatChapter[]>([]);
    const [activeNode, setActiveNode] = useState<CourseNode | null>(null);
    const [activeVideoIndex, setActiveVideoIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    // Practice fetched data
    const [quizData, setQuizData] = useState<FetchedQuiz | null>(null);
    const [mptData, setMptData] = useState<FetchedMpt | null>(null);

    // Study Mode UI state
    const [layoutMode, setLayoutMode] = useState<StudyLayoutMode>('laptop');
    const [viewMode, setViewMode] = useState<StudyViewMode>('notes');
    const [theme, setTheme] = useState<StudyTheme>('day');
    const [lang, setLang] = useState<StudyLang>('en');
    const [focusMode, setFocusMode] = useState(false);
    const [fitMode, setFitMode] = useState(true);
    const [manualScale, setManualScale] = useState(1);
    const [actualScale, setActualScale] = useState(1);
    const [showPhoneMargin, setShowPhoneMargin] = useState(false);

    // Search in notes
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchCount, setSearchCount] = useState(0);
    const [activeHitIdx, setActiveHitIdx] = useState(0);

    // Video state
    const [videoTime, setVideoTime] = useState(0);
    const [videoMin, setVideoMin] = useState(false);
    const [videoMax, setVideoMax] = useState(false);
    const [seekSignal, setSeekSignal] = useState<{ time: number; seq: number } | null>(null);

    // Practice panel state
    const [mainPracticeTab, setMainPracticeTab] = useState<PracticeTab>('pre');
    const [mainPracticeSec, setMainPracticeSec] = useState<number | null>(null);
    const [mainPracticeIdx, setMainPracticeIdx] = useState(0);
    const [sheetOpen, setSheetOpen] = useState(false);
    const [sheetPracticeTab, setSheetPracticeTab] = useState<PracticeTab>('pre');
    const [sheetPracticeSec, setSheetPracticeSec] = useState<number | null>(null);
    const [sheetPracticeIdx, setSheetPracticeIdx] = useState(0);

    // Popovers, Drawer, Modals
    const [activePop, setActivePop] = useState<'' | 'sec' | 'rev' | 'zoom' | 'more'>('');
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [doubtReportMode, setDoubtReportMode] = useState<'doubt' | 'report' | null>(null);
    const [downloadOpen, setDownloadOpen] = useState(false);
    const [discussionUrl, setDiscussionUrl] = useState<string | null>(null);
    const [uploadModalQuestion, setUploadModalQuestion] = useState<string | null>(null);
    const [uploadFiles, setUploadFiles] = useState<File[]>([]);
    const [uploadingAnswer, setUploadingAnswer] = useState(false);
    const [uploadMessage, setUploadMessage] = useState('');
    const [mentorshipInfoPrompt, setMentorshipInfoPrompt] = useState(false);

    // Annotation & Pen state
    const [isEditing, setIsEditing] = useState(false);
    const [etbMinimized, setEtbMinimized] = useState(false);
    const [activeTool, setActiveTool] = useState<ActiveTool>(null);
    const [mmode, setMmode] = useState<AnnotationMode>('hl');
    const [activeColor, setActiveColor] = useState('#FACC15');
    const [stylusDetected, setStylusDetected] = useState(false);
    const [annotations, setAnnotations] = useState<ChapterAnnotationState>({
        highlights: [],
        inlineNotes: [],
        textBoxes: [],
        inkStrokes: [],
        recallProgress: {},
        flashcardProgress: {},
        mcqAnswers: {},
        bookmarks: {},
        lastVideoTime: 0,
    });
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

    // Responsive Layout Detection (Laptop vs Phone Portrait vs Phone Landscape)
    useEffect(() => {
        const detectLayout = () => {
            const w = window.innerWidth;
            const h = window.innerHeight;
            if (w >= 900 && h >= 560) setLayoutMode('laptop');
            else if (h >= w) setLayoutMode('portrait');
            else setLayoutMode('land');
        };
        detectLayout();
        window.addEventListener('resize', detectLayout);
        window.addEventListener('orientationchange', detectLayout);
        return () => {
            window.removeEventListener('resize', detectLayout);
            window.removeEventListener('orientationchange', detectLayout);
        };
    }, []);

    // Fetch Course Tree
    useEffect(() => {
        if (!courseId) return;
        let cancelled = false;
        setIsLoading(true);
        fetch(`${API_URL}/api/courses/tree/${courseId}`)
            .then((r) => r.json())
            .then((data) => {
                if (cancelled) return;
                if (data.success && data.data) {
                    const root: CourseNode = data.data;
                    setRootCourse(root);
                    const flat = flattenChapters(root);
                    setChapters(flat);
                    if (flat.length > 0) {
                        setActiveNode(flat[0].node);
                        setActiveVideoIndex(flat[0].videoIndex);
                    } else {
                        setActiveNode(root);
                        setActiveVideoIndex(0);
                    }
                }
            })
            .catch((err) => console.error('Fetch course tree error:', err))
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [courseId]);

    // Fetch course annotation summary markers
    useEffect(() => {
        if (!courseId || !isLoggedIn || !token) return;
        fetch(`${API_URL}/api/study-annotations/course/${courseId}/summary`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((r) => r.json())
            .then((data) => {
                if (data.success && Array.isArray(data.data)) {
                    const map: Record<string, boolean> = {};
                    data.data.forEach((d: any) => {
                        if (d.hasMarkings) map[`${d.chapterId}_${d.videoIndex}`] = true;
                    });
                    setMarkedChaptersMap(map);
                }
            })
            .catch(() => {});
    }, [courseId, isLoggedIn, token]);

    // Resolve active video item
    const activeVideo: VideoItem | null = useMemo(() => {
        if (!activeNode) return null;
        if (activeNode.videos && activeNode.videos.length > 0) {
            return activeNode.videos[activeVideoIndex] || activeNode.videos[0];
        }
        return null;
    }, [activeNode, activeVideoIndex]);

    // Build structured Study Mode sections (with automatic fallback for legacy notesText)
    const sections = useMemo(
        () => buildSectionsForVideo(activeVideo, activeNode?.title || rootCourse?.title || 'Lecture Notes'),
        [activeVideo, activeNode, rootCourse]
    );

    // Fetch Quiz & Mains Practice Test for active video
    useEffect(() => {
        if (activeVideo?.prelimsQuizId) {
            fetch(`${API_URL}/api/quizzes/${activeVideo.prelimsQuizId}`)
                .then((r) => r.json())
                .then((d) => setQuizData(d.success ? d.data : null))
                .catch(() => setQuizData(null));
        } else {
            setQuizData(null);
        }

        if (activeVideo?.mainsPracticeTestId) {
            fetch(`${API_URL}/api/mpt/${activeVideo.mainsPracticeTestId}`)
                .then((r) => r.json())
                .then((d) => setMptData(d.success ? d.data : null))
                .catch(() => setMptData(null));
        } else {
            setMptData(null);
        }
    }, [activeVideo?.prelimsQuizId, activeVideo?.mainsPracticeTestId]);

    // Fetch saved annotations for active chapter + videoIndex
    useEffect(() => {
        if (!activeNode?._id) return;
        undoStackRef.current = [];
        setUndoCount(0);

        if (!isLoggedIn || !token) {
            setAnnotations({
                highlights: [],
                inlineNotes: [],
                textBoxes: [],
                inkStrokes: [],
                recallProgress: {},
                flashcardProgress: {},
                mcqAnswers: {},
                bookmarks: {},
                lastVideoTime: 0,
            });
            setVideoTime(0);
            return;
        }

        fetch(`${API_URL}/api/study-annotations/${activeNode._id}?videoIndex=${activeVideoIndex}`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((r) => r.json())
            .then((d) => {
                if (d.success && d.data) {
                    setAnnotations({
                        highlights: d.data.highlights || [],
                        inlineNotes: d.data.inlineNotes || [],
                        textBoxes: d.data.textBoxes || [],
                        inkStrokes: d.data.inkStrokes || [],
                        recallProgress: d.data.recallProgress || {},
                        flashcardProgress: d.data.flashcardProgress || {},
                        mcqAnswers: d.data.mcqAnswers || {},
                        bookmarks: d.data.bookmarks || {},
                        lastVideoTime: d.data.lastVideoTime || 0,
                    });
                    setVideoTime(d.data.lastVideoTime || 0);
                }
            })
            .catch(() => {});
    }, [activeNode?._id, activeVideoIndex, isLoggedIn, token]);

    // Debounced auto-save to MongoDB
    const scheduleSave = useCallback(
        (nextState: ChapterAnnotationState, silent = false) => {
            if (!isLoggedIn || !token || !activeNode?._id) {
                if (!silent) showToast('Saved locally (Sign in to sync across devices)', 2200);
                return;
            }
            if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
            saveTimerRef.current = setTimeout(async () => {
                try {
                    await fetch(`${API_URL}/api/study-annotations/${activeNode._id}`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({
                            courseId: rootCourse?._id || courseId,
                            videoIndex: activeVideoIndex,
                            ...nextState,
                        }),
                    });
                    if (!silent) showToast(hi ? 'सहेजा गया ✓' : 'Saved ✓', 1200);
                    const hasAny =
                        nextState.highlights.length +
                            nextState.inlineNotes.length +
                            nextState.textBoxes.length +
                            nextState.inkStrokes.length >
                        0;
                    setMarkedChaptersMap((prev) => ({
                        ...prev,
                        [`${activeNode._id}_${activeVideoIndex}`]: hasAny,
                    }));
                } catch {
                    if (!silent) showToast('Save failed — check connection', 2000);
                }
            }, 450);
        },
        [isLoggedIn, token, activeNode?._id, rootCourse?._id, courseId, activeVideoIndex, hi, showToast]
    );

    const updateAnnotations = useCallback(
        (updater: (prev: ChapterAnnotationState) => ChapterAnnotationState, undoFn?: () => void, silent = false) => {
            if (undoFn) {
                undoStackRef.current.push(undoFn);
                setUndoCount(undoStackRef.current.length);
            }
            setAnnotations((prev) => {
                const next = updater(prev);
                scheduleSave(next, silent);
                return next;
            });
        },
        [scheduleSave]
    );

    // Active subchapter derived from video playback time
    const activeSectionIdx = useMemo(() => {
        let idx = 0;
        sections.forEach((s, i) => {
            if (videoTime >= (s.timestampSeconds || 0)) idx = i;
        });
        return idx;
    }, [sections, videoTime]);

    // Practice lists
    const quizQuestions = quizData?.questions || [];
    const mainsQuestions: MainsQuestionItem[] = useMemo(() => {
        if (mptData?.questions && mptData.questions.length > 0) return mptData.questions;
        if (activeVideo?.mainsQuestionText) {
            return [
                {
                    questionText: activeVideo.mainsQuestionText,
                    modelAnswer: activeVideo.mainsModelAnswer || 'No model answer provided yet.',
                    sectionIndex: 0,
                },
            ];
        }
        return [];
    }, [mptData, activeVideo]);
    const pyqs = activeVideo?.pyqs || [];
    const flashcards = activeVideo?.flashcards || [];

    const getPracticeCountForSection = useCallback(
        (secIdx: number) => {
            const p1 = quizQuestions.filter((q) => (q.sectionIndex ?? 0) === secIdx).length;
            const p2 = mainsQuestions.filter((q) => (q.sectionIndex ?? 0) === secIdx).length;
            const p3 = pyqs.filter((q) => (q.sectionIndex ?? 0) === secIdx).length;
            const p4 = flashcards.filter((c) => (c.sectionIndex ?? 0) === secIdx).length;
            return p1 + p2 + p3 + p4;
        },
        [quizQuestions, mainsQuestions, pyqs, flashcards]
    );

    // Navigation helpers
    const scrollToSection = (secIdx: number) => {
        const el = document.getElementById(`sm-sec-${secIdx}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const handleSeekVideo = (seconds: number) => {
        setSeekSignal({ time: seconds, seq: Date.now() });
        setVideoMin(false);
        if (layoutMode === 'laptop' && focusMode) setFocusMode(false);
        if (layoutMode === 'land') setVideoMax(true);
    };

    // Undo & Keyboard Shortcuts
    const handleUndo = useCallback(() => {
        const fn = undoStackRef.current.pop();
        if (fn) {
            fn();
            setUndoCount(undoStackRef.current.length);
            showToast(hi ? 'वापस लिया गया ✓' : 'Undone ✓', 1000);
        }
    }, [hi, showToast]);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (drawerOpen) { setDrawerOpen(false); return; }
                if (videoMax) { setVideoMax(false); return; }
                if (activePop) { setActivePop(''); return; }
                if (sheetOpen) { setSheetOpen(false); return; }
                if (isEditing) { setIsEditing(false); setActiveTool(null); return; }
                return;
            }
            if (!isEditing || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                handleUndo();
                return;
            }
            const k = e.key.toLowerCase();
            if (k === 'h') { setMmode('hl'); setActiveTool('mark'); }
            else if (k === 'u') { setMmode('ul'); setActiveTool('mark'); }
            else if (k === 't' || k === 'n') { setMmode('note'); setActiveTool('note'); }
            else if (k === 'p') { setMmode('pen'); setActiveTool('pen'); }
            else if (k === 'e') { setActiveTool((prev) => (prev === 'er' ? null : 'er')); }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [drawerOpen, videoMax, activePop, sheetOpen, isEditing, handleUndo]);

    // Tool selection
    const handleSelectMode = (mode: AnnotationMode) => {
        if (layoutMode === 'laptop' && mmode === mode && activeTool && activeTool !== 'er') {
            setActiveTool(null);
            return;
        }
        setMmode(mode);
        const toolMap: Record<AnnotationMode, ActiveTool> = {
            hl: 'mark',
            ul: 'mark',
            note: 'note',
            pen: 'pen',
            hpen: 'hpen',
        };
        const nextTool = toolMap[mode];
        setActiveTool(nextTool);
        if (mode === 'pen' || mode === 'hpen') {
            showToast(hi ? 'पेन या माउस से लिखें' : 'Draw with stylus or pointer', 2200);
        } else if (mode === 'note') {
            showToast(hi ? 'खाली जगह पर टैप करें · बॉक्स को खींचकर ले जाएँ' : 'Tap anywhere to add text · drag box to move', 2200);
        } else {
            showToast(hi ? 'शब्दों पर ड्रैग करें · दो उँगलियों से स्क्रॉल' : 'Drag across words · two fingers scroll', 2200);
        }
    };

    // Mentorship check for Upload & Discussion Video
    const isMentorshipUnlocked = !auth.isPracticeLockedForVideo(activeVideo || undefined, rootCourse?._id);

    const handleOpenUploadModal = (qText: string) => {
        if (!isMentorshipUnlocked) {
            setMentorshipInfoPrompt(true);
            return;
        }
        setUploadModalQuestion(qText);
        setUploadFiles([]);
        setUploadMessage('');
    };

    const handleOpenDiscussionModal = (type: 'prelims' | 'mains') => {
        if (!isMentorshipUnlocked) {
            setMentorshipInfoPrompt(true);
            return;
        }
        const rawUrl =
            type === 'prelims'
                ? activeVideo?.prelimsDiscussionVideoUrl
                : activeVideo?.mainsDiscussionVideoUrl;
        if (!rawUrl) {
            showToast('No discussion video linked yet', 2000);
            return;
        }
        const yt = extractYouTubeId(rawUrl);
        setDiscussionUrl(yt ? `https://www.youtube.com/embed/${yt}?autoplay=1&rel=0` : rawUrl);
    };

    const handleSubmitAnswerUpload = async () => {
        if (uploadFiles.length === 0 || !token) return;
        setUploadingAnswer(true);
        setUploadMessage('');
        try {
            const fd = new FormData();
            uploadFiles.forEach((f) => fd.append('answerSheets', f));
            fd.append('testTitle', `${activeNode?.title || 'Course Mains'} · ${uploadModalQuestion?.slice(0, 60) || ''}`);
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

    // Prev / Next Chapter indices
    const currentChapterIdx = chapters.findIndex(
        (c) => c.node._id === activeNode?._id && c.videoIndex === activeVideoIndex
    );
    const prevCh = currentChapterIdx > 0 ? chapters[currentChapterIdx - 1] : null;
    const nextCh =
        currentChapterIdx >= 0 && currentChapterIdx < chapters.length - 1
            ? chapters[currentChapterIdx + 1]
            : null;

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#E6E9EE] flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#1E3A5F]" />
                    <span className="text-sm font-semibold text-slate-600">Loading Study Mode...</span>
                </div>
            </div>
        );
    }

    const chapterTitle = activeVideo?.title || activeNode?.title || rootCourse?.title || 'Course Notes';
    const chapterKick = (hi && activeVideo?.chapterKickHi) ? activeVideo.chapterKickHi : (activeVideo?.chapterKickEn || '');
    const introHtml = (hi && activeVideo?.introHtmlHi) ? activeVideo.introHtmlHi : (activeVideo?.introHtmlEn || '');
    const curSec = sections[activeSectionIdx];
    const curSecShort = curSec ? ((hi && curSec.shortTitleHi) ? curSec.shortTitleHi : curSec.shortTitleEn) : 'Notes';

    const notesHighlightAdd = (items: HighlightAnnotation[]) => {
        const addedIds = new Set(items.map((x) => x.id));
        updateAnnotations(
            (prev) => ({ ...prev, highlights: [...prev.highlights, ...items] }),
            () => updateAnnotations((prev) => ({ ...prev, highlights: prev.highlights.filter((h) => !addedIds.has(h.id)) }), undefined, true)
        );
    };

    return (
        <div
            className={`sm-root m-${layoutMode} ${focusMode && layoutMode === 'laptop' ? 'focus' : ''}`}
            data-sm-theme={theme === 'night' ? 'night' : 'light'}
        >
            {/* ─── LAPTOP TOP HEADER ─── */}
            {layoutMode === 'laptop' && (
                <header className="sm-hd">
                    <Link
                        href="/courses"
                        title="Back to Video Courses"
                        className="sm-hb ico text-[var(--sm-ink)] no-underline"
                    >
                        ←
                    </Link>

                    <button type="button" className="sm-crumb" onClick={() => setDrawerOpen(true)}>
                        <small>{rootCourse?.title || 'Video Course'}</small>
                        <strong>{chapterTitle}</strong>
                    </button>

                    {/* Subchapter Dropdown Pill */}
                    {sections.length > 0 && (
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setActivePop((p) => (p === 'sec' ? '' : 'sec'))}
                                className="flex items-center gap-1.5 h-[34px] px-3 rounded-full border border-[var(--sm-line)] bg-[var(--sm-chrome)] text-[13px] font-bold max-w-[200px] cursor-pointer"
                            >
                                <span className="w-2 h-2 rounded-full bg-orange-500 flex-none shadow-[0_0_0_3px_#FFE4CC]" />
                                <span className="truncate">{curSecShort}</span>
                                <span className="text-[11px] text-[var(--sm-mute)]">▾</span>
                            </button>
                        </div>
                    )}

                    {/* Notes | Summary | Recall Switcher */}
                    <div className="sm-vseg" role="tablist">
                        {([['notes', hi ? 'नोट्स' : 'Notes'], ['summary', hi ? 'सारांश' : 'Summary'], ['recall', hi ? 'रिकॉल' : 'Recall']] as const).map(
                            ([v, lbl]) => (
                                <button
                                    key={v}
                                    type="button"
                                    aria-pressed={viewMode === v}
                                    onClick={() => {
                                        setViewMode(v);
                                        if (v !== 'notes') setIsEditing(false);
                                    }}
                                >
                                    {lbl}
                                </button>
                            )
                        )}
                    </div>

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
                                placeholder={hi ? 'नोट्स में खोजें' : 'Search in notes'}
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

                    {/* Expand / Focus Notes */}
                    <button
                        type="button"
                        className="sm-hb"
                        aria-pressed={focusMode}
                        onClick={() => setFocusMode((f) => !f)}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                        </svg>
                        <span>{hi ? (focusMode ? 'वीडियो दिखाएँ' : 'नोट्स बड़ा करें') : (focusMode ? 'Show video' : 'Expand notes')}</span>
                    </button>

                    <div className="flex-1" />

                    {/* Ask Doubt & Report Error */}
                    <button type="button" className="sm-hb" onClick={() => setDoubtReportMode('doubt')}>
                        <span>💬 {hi ? 'संदेह पूछें' : 'Ask doubt'}</span>
                    </button>
                    <button type="button" className="sm-hb" onClick={() => setDoubtReportMode('report')}>
                        <span>⚑ {hi ? 'त्रुटि बताएँ' : 'Report error'}</span>
                    </button>

                    <select
                        value={lang}
                        onChange={(e) => setLang(e.target.value as StudyLang)}
                        aria-label="Language"
                        className="h-9 rounded-[9px] border border-[var(--sm-line)] bg-[var(--sm-chrome)] text-[12.5px] font-semibold px-2"
                    >
                        <option value="en">English</option>
                        <option value="hi">हिंदी</option>
                    </select>
                </header>
            )}

            {/* ─── MOBILE PORTRAIT TOP VIDEO ─── */}
            {layoutMode === 'portrait' && (
                <div style={{ gridArea: 'tv' }}>
                    <StudyVideoPlayer
                        videoUrl={activeVideo?.videoUrl || ''}
                        videoProvider={activeVideo?.videoProvider || 'youtube'}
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
            {layoutMode === 'land' && videoMax && (
                <StudyVideoPlayer
                    videoUrl={activeVideo?.videoUrl || ''}
                    videoProvider={activeVideo?.videoProvider || 'youtube'}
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
                        placeholder={hi ? 'नोट्स में खोजें' : 'Search in notes'}
                    />
                    {searchQuery.trim().length >= 2 && (
                        <span>{searchCount > 0 ? `${activeHitIdx + 1}/${searchCount}` : '0'}</span>
                    )}
                    <button type="button" onClick={() => searchCount > 0 && setActiveHitIdx((i) => (i + 1) % searchCount)}>▾</button>
                    <button type="button" onClick={() => { setSearchOpen(false); setSearchQuery(''); }}>✕</button>
                </div>
            )}

            {/* ─── LEFT NOTES CANVAS (100% RIGID 760px RESPONSIVE) ─── */}
            <main ref={rdRef} className="sm-rd" aria-label="Notes">
                {layoutMode !== 'laptop' && sections.length > 0 && (
                    <nav className="sm-strip" aria-label="Subchapters">
                        <button
                            type="button"
                            onClick={() => scrollToSection(activeSectionIdx)}
                            className="flex-none h-8 px-2.5 rounded-full bg-[#FFF4E6] border border-[#F3D9A4] text-[#7A3A05] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                            <i className="w-1.5 h-1.5 rounded-full bg-orange-500 block" />
                            {hi ? 'अभी चल रहा है' : 'Now playing'}
                        </button>
                        {sections.map((s, sIdx) => (
                            <button
                                key={s.sectionId || sIdx}
                                type="button"
                                onClick={() => scrollToSection(sIdx)}
                                className={`flex-none h-8 px-3 rounded-full border text-xs font-semibold cursor-pointer ${
                                    sIdx === activeSectionIdx
                                        ? 'bg-[var(--sm-ink)] text-[var(--sm-chrome)] border-[var(--sm-ink)]'
                                        : 'bg-[var(--sm-chrome)] border-[var(--sm-line)]'
                                }`}
                            >
                                {(hi && s.shortTitleHi) ? s.shortTitleHi : s.shortTitleEn}
                            </button>
                        ))}
                    </nav>
                )}

                {viewMode !== 'notes' && layoutMode !== 'laptop' && (
                    <div className="sticky top-0 z-10 flex items-center gap-2 px-3 py-1 bg-[var(--sm-bg)]/90 backdrop-blur-sm">
                        <button
                            type="button"
                            onClick={() => setViewMode('notes')}
                            className="h-7 px-2.5 rounded-full border border-[var(--sm-line)] bg-[var(--sm-chrome)] text-xs font-semibold cursor-pointer"
                        >
                            ← {hi ? 'पूरे नोट्स' : 'Full notes'}
                        </button>
                        <strong className="text-xs">
                            {viewMode === 'summary' ? (hi ? 'सारांश शीट' : 'Summary sheet') : (hi ? 'रिकॉल शीट' : 'Recall sheet')}
                        </strong>
                    </div>
                )}

                <StudyNotesCanvas
                    rdRef={rdRef}
                    chapterTitle={chapterTitle}
                    chapterKick={chapterKick}
                    introHtml={introHtml}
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
                    onSeekVideo={handleSeekVideo}
                    onOpenSubchapterPractice={(secIdx) => {
                        if (layoutMode === 'laptop') {
                            if (focusMode) setFocusMode(false);
                            setMainPracticeTab('pre');
                            setMainPracticeSec(secIdx);
                            setMainPracticeIdx(0);
                        } else {
                            setSheetPracticeTab('pre');
                            setSheetPracticeSec(secIdx);
                            setSheetPracticeIdx(0);
                            setSheetOpen(true);
                        }
                    }}
                    onSetViewMode={setViewMode}
                    onScrollToSection={scrollToSection}
                    onStylusDetected={() => {
                        setStylusDetected(true);
                        showToast(hi ? 'स्टाइलस मिला · पेन और मार्कर जोड़े गए' : 'Stylus detected · Pen & Marker ready', 2400);
                    }}
                    onAddHighlights={notesHighlightAdd}
                    onEraseHighlight={(annId) => {
                        const removed = annotations.highlights.find((h) => h.id === annId);
                        if (!removed) return;
                        updateAnnotations(
                            (prev) => ({ ...prev, highlights: prev.highlights.filter((h) => h.id !== annId) }),
                            () => updateAnnotations((prev) => ({ ...prev, highlights: [...prev.highlights, removed] }), undefined, true)
                        );
                    }}
                    onEraseInlineNote={(annId) => {
                        const removed = annotations.inlineNotes.find((n) => n.id === annId);
                        if (!removed) return;
                        updateAnnotations(
                            (prev) => ({ ...prev, inlineNotes: prev.inlineNotes.filter((n) => n.id !== annId) }),
                            () => updateAnnotations((prev) => ({ ...prev, inlineNotes: [...prev.inlineNotes, removed] }), undefined, true)
                        );
                    }}
                    onRequestCreateTextBox={(blockId, dx, dy) => {
                        setTextBoxDialogState({ isOpen: true, isNew: true, blockId, dx, dy });
                    }}
                    onRequestEditTextBox={(tb) => {
                        setTextBoxDialogState({ isOpen: true, isNew: false, tb });
                    }}
                    onMoveTextBox={(id, blockId, dx, dy) => {
                        const old = annotations.textBoxes.find((x) => x.id === id);
                        if (!old) return;
                        updateAnnotations(
                            (prev) => ({
                                ...prev,
                                textBoxes: prev.textBoxes.map((x) => (x.id === id ? { ...x, blockId, dx, dy } : x)),
                            }),
                            () =>
                                updateAnnotations(
                                    (prev) => ({
                                        ...prev,
                                        textBoxes: prev.textBoxes.map((x) => (x.id === id ? old : x)),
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
                            () => updateAnnotations((prev) => ({ ...prev, textBoxes: [...prev.textBoxes, removed] }), undefined, true)
                        );
                    }}
                    onAddInkStroke={(stroke) => {
                        updateAnnotations(
                            (prev) => ({ ...prev, inkStrokes: [...prev.inkStrokes, stroke] }),
                            () =>
                                updateAnnotations(
                                    (prev) => ({ ...prev, inkStrokes: prev.inkStrokes.filter((s) => s.id !== stroke.id) }),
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
                            () => updateAnnotations((prev) => ({ ...prev, inkStrokes: [...prev.inkStrokes, removed] }), undefined, true)
                        );
                    }}
                    onUpdateRecallAnswer={(key, value) => {
                        updateAnnotations((prev) => ({
                            ...prev,
                            recallProgress: { ...prev.recallProgress, [key]: value },
                        }), undefined, true);
                    }}
                    onShowPhoneMargin={() => setShowPhoneMargin(true)}
                    onScaledUpdate={setActualScale}
                    prevChapter={prevCh ? { id: `${prevCh.node._id}_${prevCh.videoIndex}`, title: prevCh.title } : null}
                    nextChapter={nextCh ? { id: `${nextCh.node._id}_${nextCh.videoIndex}`, title: nextCh.title } : null}
                    onSelectChapter={(compositeId) => {
                        const [nid, vIdx] = compositeId.split('_');
                        const found = chapters.find((c) => c.node._id === nid && String(c.videoIndex) === vIdx);
                        if (found) {
                            setActiveNode(found.node);
                            setActiveVideoIndex(found.videoIndex);
                            rdRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                    }}
                    getPracticeCountForSection={getPracticeCountForSection}
                />
            </main>

            {/* ─── LAPTOP RIGHT SIDE PANEL (VIDEO + PRACTICE) ─── */}
            {layoutMode === 'laptop' && (
                <aside className="sm-side">
                    <StudyVideoPlayer
                        videoUrl={activeVideo?.videoUrl || ''}
                        videoProvider={activeVideo?.videoProvider || 'youtube'}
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
                        isMentorshipUnlocked={isMentorshipUnlocked}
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
                        onOpenDiscussionModal={handleOpenDiscussionModal}
                        onExpandToSheet={() => {
                            setSheetPracticeTab(mainPracticeTab);
                            setSheetPracticeSec(mainPracticeSec);
                            setSheetPracticeIdx(mainPracticeIdx);
                            setSheetOpen(true);
                        }}
                    />
                </aside>
            )}

            {/* ─── FLOATING PEN BUTTON (LAPTOP VIEW MODE) ─── */}
            {layoutMode === 'laptop' && viewMode === 'notes' && !isEditing && (
                <button
                    type="button"
                    onClick={() => {
                        setIsEditing(true);
                        setEtbMinimized(false);
                        setActiveTool('mark');
                    }}
                    aria-label="Edit notes & pen"
                    className="sm-pen"
                >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 20l4-1 10-10-3-3L5 16l-1 4z" />
                        <path d="M13 6l3 3" />
                    </svg>
                </button>
            )}

            {/* ─── EDIT TOOLBAR (LAPTOP FLOATING OR MOBILE BOTTOM) ─── */}
            <StudyEditToolbar
                layoutMode={layoutMode}
                lang={lang}
                isEditing={isEditing && viewMode === 'notes'}
                isMinimized={etbMinimized}
                activeTool={activeTool}
                mmode={mmode}
                activeColor={activeColor}
                stylusDetected={stylusDetected}
                canUndo={undoCount > 0}
                onSelectMode={handleSelectMode}
                onSelectColor={(hex) => {
                    setActiveColor(hex);
                    if (mmode === 'note' || mmode === 'pen') {
                        setMmode('hl');
                        setActiveTool('mark');
                    }
                }}
                onToggleEraser={() => setActiveTool((prev) => (prev === 'er' ? null : 'er'))}
                onUndo={handleUndo}
                onDone={() => {
                    setIsEditing(false);
                    setEtbMinimized(false);
                    setActiveTool(null);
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
            {layoutMode !== 'laptop' && !(isEditing && viewMode === 'notes') && (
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
                        <span className="text-[11px] font-semibold text-[var(--sm-mute)]">{hi ? 'एडिट' : 'Edit'}</span>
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
                        <span className="text-[10.5px] font-semibold opacity-80">{hi ? 'खंड' : 'Section'}</span>
                    </button>

                    {layoutMode === 'land' && (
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
                        onClick={() => setActivePop((p) => (p === 'rev' ? '' : 'rev'))}
                        className="flex-1 h-[50px] rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M4 4h12a4 4 0 014 4v12H8a4 4 0 01-4-4z" />
                            <path d="M8 9h8M8 13h5" />
                        </svg>
                        <span className="text-[11px] font-semibold text-[var(--sm-mute)]">{hi ? 'दोहराएँ' : 'Revise'}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setSheetOpen(true)}
                        className="flex-1 h-[50px] rounded-xl bg-[var(--sm-acc)] text-white flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 11l3 3 8-8" />
                            <path d="M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2h9" />
                        </svg>
                        <span className="text-[11px] font-semibold">{hi ? 'अभ्यास' : 'Practice'}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActivePop((p) => (p === 'more' ? '' : 'more'))}
                        className="flex-1 h-[50px] rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                    >
                        <span className="text-base font-bold leading-none">•••</span>
                        <span className="text-[11px] font-semibold text-[var(--sm-mute)]">{hi ? 'और' : 'More'}</span>
                    </button>
                </nav>
            )}

            {/* ─── POPOVERS (SECTIONS, ZOOM/THEME, REVISE, MORE) ─── */}
            {activePop && (
                <div
                    className="fixed inset-0 z-30"
                    onClick={() => setActivePop('')}
                >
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
                                            onClick={() => { setActivePop(''); setDrawerOpen(true); }}
                                            className="px-3 py-1.5 rounded-full bg-[var(--sm-soft)] text-xs font-bold cursor-pointer"
                                        >
                                            ☰ {hi ? 'सभी अध्याय' : 'All chapters'}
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
                                        className={`flex justify-between items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-left cursor-pointer ${
                                            sIdx === activeSectionIdx ? 'bg-[#FFF4E6] text-[#7A3A05] font-bold' : 'hover:bg-[var(--sm-soft)]'
                                        }`}
                                    >
                                        <span>{(hi && s.titleHi) ? s.titleHi : s.titleEn}</span>
                                        <span className="text-xs font-mono text-[var(--sm-mute)]">{formatTime(s.timestampSeconds || 0)}</span>
                                    </button>
                                ))}
                            </div>
                        )}

                        {activePop === 'rev' && (
                            <div className="flex flex-col gap-1">
                                {([['notes', hi ? 'पूरे नोट्स' : 'Full notes'], ['summary', hi ? 'सारांश शीट' : 'Summary sheet'], ['recall', hi ? 'रिकॉल शीट' : 'Recall sheet']] as const).map(
                                    ([v, lbl]) => (
                                        <button
                                            key={v}
                                            type="button"
                                            onClick={() => {
                                                setViewMode(v);
                                                if (v !== 'notes') setIsEditing(false);
                                                setActivePop('');
                                            }}
                                            className={`flex justify-between items-center px-3 py-2.5 rounded-lg text-sm cursor-pointer ${
                                                viewMode === v ? 'bg-[var(--sm-soft)] font-bold' : 'hover:bg-[var(--sm-soft)]'
                                            }`}
                                        >
                                            <span>{lbl}</span>
                                            <span>{viewMode === v ? '●' : '›'}</span>
                                        </button>
                                    )
                                )}
                            </div>
                        )}

                        {activePop === 'zoom' && (
                            <div className="p-2 flex flex-col gap-3">
                                <div className="text-xs font-bold text-[var(--sm-mute)] uppercase">{hi ? 'ज़ूम' : 'Zoom'}</div>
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

                                {layoutMode !== 'laptop' && (
                                    <div className="flex items-center justify-between text-sm">
                                        <span>{hi ? 'मार्जिन दिखाएँ' : 'Show margin'}</span>
                                        <button
                                            type="button"
                                            onClick={() => setShowPhoneMargin((m) => !m)}
                                            className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                                                showPhoneMargin ? 'bg-[var(--sm-acc)] text-white' : 'bg-[var(--sm-soft)]'
                                            }`}
                                        >
                                            {showPhoneMargin ? 'ON' : 'OFF'}
                                        </button>
                                    </div>
                                )}

                                <div className="text-xs font-bold text-[var(--sm-mute)] uppercase">{hi ? 'पढ़ने का मोड' : 'Reading mode'}</div>
                                <div className="flex gap-1 p-1 rounded-xl bg-[var(--sm-soft)]">
                                    {([['day', hi ? 'दिन' : 'Day'], ['sepia', hi ? 'सेपिया' : 'Sepia'], ['night', hi ? 'रात' : 'Night']] as const).map(
                                        ([th, lbl]) => (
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
                                        )
                                    )}
                                </div>
                            </div>
                        )}

                        {activePop === 'more' && (
                            <div className="flex flex-col gap-1">
                                <button type="button" onClick={() => setActivePop('zoom')} className="flex justify-between px-3 py-2.5 rounded-lg text-sm hover:bg-[var(--sm-soft)] cursor-pointer">
                                    <span>Display: zoom, margin, day/night</span><span>›</span>
                                </button>
                                <button type="button" onClick={() => { setActivePop(''); setSearchOpen(true); }} className="flex justify-between px-3 py-2.5 rounded-lg text-sm hover:bg-[var(--sm-soft)] cursor-pointer">
                                    <span>{hi ? 'नोट्स में खोजें' : 'Search in notes'}</span><span>›</span>
                                </button>
                                <button type="button" onClick={() => { setActivePop(''); setDownloadOpen(true); }} className="flex justify-between px-3 py-2.5 rounded-lg text-sm hover:bg-[var(--sm-soft)] cursor-pointer">
                                    <span>{hi ? 'PDF डाउनलोड करें' : 'Download PDF'}</span><span>›</span>
                                </button>
                                <button type="button" onClick={() => { setActivePop(''); setDoubtReportMode('doubt'); }} className="flex justify-between px-3 py-2.5 rounded-lg text-sm hover:bg-[var(--sm-soft)] cursor-pointer">
                                    <span>{hi ? 'संदेह पूछें' : 'Ask doubt'}</span><span>›</span>
                                </button>
                                <button type="button" onClick={() => { setActivePop(''); setDoubtReportMode('report'); }} className="flex justify-between px-3 py-2.5 rounded-lg text-sm hover:bg-[var(--sm-soft)] cursor-pointer">
                                    <span>{hi ? 'त्रुटि बताएँ' : 'Report error'}</span><span>›</span>
                                </button>
                                <div className="flex items-center justify-between px-3 py-2 border-t border-[var(--sm-line)] mt-1">
                                    <span className="text-sm">{hi ? 'भाषा' : 'Language'}</span>
                                    <div className="flex gap-1 bg-[var(--sm-soft)] p-0.5 rounded-lg">
                                        <button type="button" onClick={() => setLang('en')} className={`px-2 py-1 rounded text-xs font-bold cursor-pointer ${lang === 'en' ? 'bg-[var(--sm-chrome)]' : ''}`}>English</button>
                                        <button type="button" onClick={() => setLang('hi')} className={`px-2 py-1 rounded text-xs font-bold cursor-pointer ${lang === 'hi' ? 'bg-[var(--sm-chrome)]' : ''}`}>हिंदी</button>
                                    </div>
                                </div>
                                <Link href="/courses" className="px-3 py-2.5 rounded-lg text-sm font-semibold text-[var(--sm-acc)] hover:bg-[var(--sm-soft)]">
                                    ← Back to Video Courses
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ─── EXPANDED PRACTICE SHEET (MOBILE / LARGE MODAL) ─── */}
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
                            isMentorshipUnlocked={isMentorshipUnlocked}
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
                            onOpenDiscussionModal={handleOpenDiscussionModal}
                            onCloseSheet={() => setSheetOpen(false)}
                        />
                    </div>
                </div>
            )}

            {/* ─── CHAPTER DRAWER ─── */}
            <StudyChapterDrawer
                isOpen={drawerOpen}
                rootCourse={rootCourse}
                chapters={chapters}
                activeNodeId={activeNode?._id || ''}
                activeVideoIndex={activeVideoIndex}
                sections={sections}
                activeSectionIdx={activeSectionIdx}
                markedChaptersMap={markedChaptersMap}
                lang={lang}
                onClose={() => setDrawerOpen(false)}
                onSelectChapter={(node, vIdx) => {
                    setActiveNode(node);
                    setActiveVideoIndex(vIdx);
                    setViewMode('notes');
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
                        const oldTb = textBoxDialogState.tb;
                        updateAnnotations(
                            (prev) => ({
                                ...prev,
                                textBoxes: prev.textBoxes.map((t) => (t.id === oldTb.id ? { ...t, text: val } : t)),
                            }),
                            () =>
                                updateAnnotations(
                                    (prev) => ({
                                        ...prev,
                                        textBoxes: prev.textBoxes.map((t) => (t.id === oldTb.id ? oldTb : t)),
                                    }),
                                    undefined,
                                    true
                                )
                        );
                    }
                    setTextBoxDialogState({ isOpen: false, isNew: true });
                }}
                onDelete={() => {
                    if (textBoxDialogState.tb) {
                        const removed = textBoxDialogState.tb;
                        updateAnnotations(
                            (prev) => ({ ...prev, textBoxes: prev.textBoxes.filter((t) => t.id !== removed.id) }),
                            () =>
                                updateAnnotations(
                                    (prev) => ({ ...prev, textBoxes: [...prev.textBoxes, removed] }),
                                    undefined,
                                    true
                                )
                        );
                    }
                    setTextBoxDialogState({ isOpen: false, isNew: true });
                }}
            />

            <DoubtOrReportDialog
                mode={doubtReportMode}
                courseId={rootCourse?._id || courseId}
                chapterId={activeNode?._id || courseId}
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
                courseTitle={rootCourse?.title}
                chapterTitle={chapterTitle}
                chapterKick={chapterKick}
                introHtml={introHtml}
                sections={sections}
                viewMode={viewMode}
                pdfFiles={activeVideo?.pdfFiles || []}
                lang={lang}
                highlights={annotations.highlights}
                inlineNotes={annotations.inlineNotes}
                textBoxes={annotations.textBoxes}
                inkStrokes={annotations.inkStrokes}
                onClose={() => setDownloadOpen(false)}
            />

            {/* Mentorship Gate Modal */}
            {mentorshipInfoPrompt && (
                <div className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4" onClick={() => setMentorshipInfoPrompt(false)}>
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-[420px] rounded-2xl p-5 space-y-3 shadow-2xl"
                        style={{ background: 'var(--sm-chrome)', color: 'var(--sm-ink)' }}
                    >
                        <h3 className="text-base font-bold m-0">Mentorship students only</h3>
                        <p className="text-sm text-[var(--sm-mute)] m-0">
                            Answer sheet upload and faculty discussion videos are unlocked for enrolled Mentorship &amp; Course students.
                        </p>
                        <div className="flex justify-end gap-2 pt-1">
                            <button type="button" onClick={() => setMentorshipInfoPrompt(false)} className="h-9 px-4 rounded-lg border border-[var(--sm-line)] text-sm font-semibold cursor-pointer">
                                Close
                            </button>
                            <Link href="/mentorship" className="h-9 px-4 rounded-lg bg-[var(--sm-acc)] text-white text-sm font-semibold flex items-center">
                                Explore Mentorship →
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            {/* Answer Sheet Upload Modal */}
            {uploadModalQuestion !== null && (
                <div className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4" onClick={() => setUploadModalQuestion(null)}>
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-[440px] rounded-2xl p-5 space-y-3 shadow-2xl"
                        style={{ background: 'var(--sm-chrome)', color: 'var(--sm-ink)' }}
                    >
                        <div className="flex justify-between items-center">
                            <h3 className="text-base font-bold m-0">Upload handwritten answer</h3>
                            <button type="button" onClick={() => setUploadModalQuestion(null)} className="w-8 h-8 rounded-lg bg-[var(--sm-soft)] cursor-pointer">✕</button>
                        </div>
                        <p className="text-xs text-[var(--sm-mute)] m-0">{uploadModalQuestion}</p>
                        <input
                            type="file"
                            accept="image/*,application/pdf"
                            multiple
                            onChange={(e) => setUploadFiles(Array.from(e.target.files || []).slice(0, 10))}
                            className="text-xs w-full"
                        />
                        {uploadMessage && <p className="text-xs font-semibold m-0">{uploadMessage}</p>}
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setUploadModalQuestion(null)} className="h-9 px-4 rounded-lg border border-[var(--sm-line)] text-sm font-semibold cursor-pointer">
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={uploadFiles.length === 0 || uploadingAnswer}
                                onClick={handleSubmitAnswerUpload}
                                className="h-9 px-4 rounded-lg bg-[var(--sm-acc)] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
                            >
                                {uploadingAnswer ? 'Uploading...' : 'Submit'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Discussion Video Modal */}
            {discussionUrl && (
                <div className="fixed inset-0 z-[85] bg-black/80 flex items-center justify-center p-4" onClick={() => setDiscussionUrl(null)}>
                    <div className="w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end mb-2">
                            <button type="button" onClick={() => setDiscussionUrl(null)} className="text-white text-xl font-bold cursor-pointer">✕</button>
                        </div>
                        <div className="relative pb-[56.25%] h-0 rounded-xl overflow-hidden bg-black">
                            <iframe
                                src={discussionUrl}
                                className="absolute inset-0 w-full h-full border-0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Notification */}
            {toastMsg && <div className="sm-toast">{toastMsg}</div>}
        </div>
    );
}
