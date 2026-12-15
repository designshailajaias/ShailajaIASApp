'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState, useCallback, memo } from 'react';
import {
    StudySection,
    StudySectionExtended,
    StudyBlock,
    StudyTheme,
    StudyLang,
    StudyViewMode,
    StudyLayoutMode,
    HighlightAnnotation,
    InlineNoteAnnotation,
    TextBoxAnnotation,
    InkStrokeAnnotation,
    ActiveTool,
    AnnotationMode,
    formatTime,
} from './types';
import {
    applyBlockDecorations,
    wordAtPoint,
    buildOrderedRange,
    rangeToBlockHighlights,
    nearestBlockForY,
    WordRef,
} from './annotationHelpers';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

function resolveMediaSrc(url?: string): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
    return `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

interface StudyBlockViewProps {
    block: StudyBlock;
    lang: StudyLang;
    highlights: HighlightAnnotation[];
    inlineNotes: InlineNoteAnnotation[];
    searchQuery: string;
    isUpdated?: boolean;
    onSeekVideo?: (seconds: number) => void;
}

const EMPTY_HIGHLIGHTS: HighlightAnnotation[] = [];
const EMPTY_INLINE_NOTES: InlineNoteAnnotation[] = [];

const StudyBlockView = memo(function StudyBlockView({
    block,
    lang,
    highlights,
    inlineNotes,
    searchQuery,
    isUpdated,
    onSeekVideo,
}: StudyBlockViewProps) {
    const ref = useRef<HTMLDivElement>(null);
    const prevSigRef = useRef<string>('');
    const mediaSrc = resolveMediaSrc(block.mediaUrl || block.media?.storedUrl);
    const isMediaBlock = (block.type === 'image' || block.type === 'map' || block.type === 'page') && Boolean(mediaSrc);
    const canonicalHtml = (lang === 'hi' && block.htmlHi) ? block.htmlHi : (block.htmlEn || block.html || '');

    const sig = `${canonicalHtml}\x00${highlights.map((h) => `${h.id}:${h.startOffset}-${h.endOffset}:${h.style}:${h.color}`).join(',')}\x00${inlineNotes.map((n) => `${n.id}:${n.offset}:${n.text}`).join(',')}\x00${searchQuery}`;

    useLayoutEffect(() => {
        if (isMediaBlock || !ref.current) return;
        // Skip resetting innerHTML if this block's rendered decorations did not change
        // (crucial during active highlight/underline drag previews so start/end Text nodes stay attached)
        if (prevSigRef.current === sig) return;
        prevSigRef.current = sig;
        applyBlockDecorations(ref.current, canonicalHtml, highlights, inlineNotes, searchQuery);
    }, [sig, canonicalHtml, highlights, inlineNotes, searchQuery, isMediaBlock]);

    if (isMediaBlock) {
        return (
            <figure data-block-id={block.blockId} className="sm-block sm-media-fig">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaSrc} alt={block.caption || block.media?.caption || 'Study visual'} loading="lazy" />
                {(block.caption || block.media?.caption) && (
                    <figcaption className="sm-media-cap">
                        {block.caption || block.media?.caption}
                        {isUpdated && (
                            <span
                                className="sm-updated-badge"
                                title={block.updatedOn ? `Updated on ${block.updatedOn}` : 'Block updated since your annotation'}
                            >
                                Updated{block.updatedOn ? ` · ${block.updatedOn}` : ''}
                            </span>
                        )}
                    </figcaption>
                )}
            </figure>
        );
    }

    if (block.type === 'heading' && block.videoStart) {
        return (
            <div className="sm-h4-ts">
                <div ref={ref} data-block-id={block.blockId} className="sm-block" />
                {isUpdated && (
                    <span
                        className="sm-updated-badge"
                        title={block.updatedOn ? `Updated on ${block.updatedOn}` : 'Block updated since your annotation'}
                    >
                        Updated{block.updatedOn ? ` · ${block.updatedOn}` : ''}
                    </span>
                )}
                <button
                    type="button"
                    className="tc"
                    onClick={() => onSeekVideo?.(block.videoStartSeconds || 0)}
                >
                    ▶ {block.videoStart}
                </button>
            </div>
        );
    }

    return (
        <div className="sm-block-wrap">
            <div
                ref={ref}
                data-block-id={block.blockId}
                className="sm-block"
            />
            {isUpdated && (
                <span
                    className="sm-updated-badge"
                    title={block.updatedOn ? `Updated on ${block.updatedOn}` : 'Block updated since your annotation'}
                >
                    Updated{block.updatedOn ? ` · ${block.updatedOn}` : ''}
                </span>
            )}
        </div>
    );
});

interface StudyNotesCanvasProps {
    rdRef: React.RefObject<HTMLDivElement>;
    chapterTitle: string;
    chapterKick: string;
    introHtml: string;
    sections: StudySection[];
    activeSectionIdx: number;
    layoutMode: StudyLayoutMode;
    viewMode: StudyViewMode;
    theme: StudyTheme;
    lang: StudyLang;
    focusMode: boolean;
    fitMode: boolean;
    manualScale: number;
    showPhoneMargin: boolean;
    searchQuery: string;
    activeHitIndex: number;
    onSearchMatchesCount: (count: number) => void;
    // Annotation & Pen state
    isEditing: boolean;
    activeTool: ActiveTool;
    mmode: AnnotationMode;
    activeColor: string;
    stylusDetected: boolean;
    stylusSim: boolean;
    highlights: HighlightAnnotation[];
    inlineNotes: InlineNoteAnnotation[];
    textBoxes: TextBoxAnnotation[];
    inkStrokes: InkStrokeAnnotation[];
    recallProgress: Record<string, string>;
    // Callbacks
    onSeekVideo: (seconds: number) => void;
    onOpenSubchapterPractice: (secIdx: number) => void;
    onSetViewMode: (v: StudyViewMode) => void;
    onScrollToSection: (secIdx: number) => void;
    onStylusDetected: () => void;
    onAddHighlights: (items: HighlightAnnotation[]) => void;
    onEraseHighlight: (annId: string) => void;
    onEraseInlineNote: (annId: string) => void;
    onRequestCreateTextBox: (blockId: string, dx: number, dy: number) => void;
    onRequestEditTextBox: (tb: TextBoxAnnotation) => void;
    onMoveTextBox: (id: string, blockId: string, dx: number, dy: number) => void;
    onEraseTextBox: (id: string) => void;
    onAddInkStroke: (stroke: InkStrokeAnnotation) => void;
    onEraseInkStroke: (id: string) => void;
    onUpdateRecallAnswer: (key: string, value: string) => void;
    onShowPhoneMargin: () => void;
    onScaledUpdate?: (actualScale: number) => void;
    prevChapter?: { id: string; title: string } | null;
    nextChapter?: { id: string; title: string } | null;
    onSelectChapter?: (chapterId: string) => void;
    getPracticeCountForSection: (secIdx: number) => number;
}

function normalizeRecall(s: string): string {
    return s.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]/g, '');
}

export default function StudyNotesCanvas({
    rdRef,
    chapterTitle,
    chapterKick,
    introHtml,
    sections,
    activeSectionIdx,
    layoutMode,
    viewMode,
    theme,
    lang,
    focusMode,
    fitMode,
    manualScale,
    showPhoneMargin,
    searchQuery,
    activeHitIndex,
    onSearchMatchesCount,
    isEditing,
    activeTool,
    mmode,
    activeColor,
    stylusDetected,
    stylusSim,
    highlights,
    inlineNotes,
    textBoxes,
    inkStrokes,
    recallProgress,
    onSeekVideo,
    onOpenSubchapterPractice,
    onSetViewMode,
    onScrollToSection,
    onStylusDetected,
    onAddHighlights,
    onEraseHighlight,
    onEraseInlineNote,
    onRequestCreateTextBox,
    onRequestEditTextBox,
    onMoveTextBox,
    onEraseTextBox,
    onAddInkStroke,
    onEraseInkStroke,
    onUpdateRecallAnswer,
    onShowPhoneMargin,
    onScaledUpdate,
    prevChapter,
    nextChapter,
    onSelectChapter,
    getPracticeCountForSection,
}: StudyNotesCanvasProps) {
    const zoomerRef = useRef<HTMLDivElement>(null);
    const notesRef = useRef<HTMLElement>(null);
    const inkSvgRef = useRef<SVGSVGElement>(null);
    const [computedScale, setComputedScale] = useState(1);
    const [blockTops, setBlockTops] = useState<Record<string, number>>({});
    const [notesHeight, setNotesHeight] = useState(1200);
    const [previewRects, setPreviewRects] = useState<{ left: number; top: number; width: number; height: number }[]>([]);
    const [liveStrokePath, setLiveStrokePath] = useState<{ d: string; color: string; width: number; opacity: number } | null>(null);
    const [recallChecked, setRecallChecked] = useState<Record<number, 'check' | 'reveal' | null>>({});

    const hi = lang === 'hi';

    // Pre-index annotations per block with stable array identities
    const highlightsByBlock = useMemo(() => {
        const map = new Map<string, HighlightAnnotation[]>();
        for (const h of highlights) {
            const arr = map.get(h.blockId);
            if (arr) arr.push(h);
            else map.set(h.blockId, [h]);
        }
        return map;
    }, [highlights]);

    const inlineNotesByBlock = useMemo(() => {
        const map = new Map<string, InlineNoteAnnotation[]>();
        for (const n of inlineNotes) {
            const arr = map.get(n.blockId);
            if (arr) arr.push(n);
            else map.set(n.blockId, [n]);
        }
        return map;
    }, [inlineNotes]);

    const latestRef = useRef({
        activeTool,
        mmode,
        activeColor,
        blockTops,
        textBoxes,
        onAddHighlights,
        onAddInkStroke,
        onMoveTextBox,
        onRequestCreateTextBox,
    });
    latestRef.current = {
        activeTool,
        mmode,
        activeColor,
        blockTops,
        textBoxes,
        onAddHighlights,
        onAddInkStroke,
        onMoveTextBox,
        onRequestCreateTextBox,
    };

    // ─── Rigid 760px Fit Scaling ──────────────────────────────────────────────
    const computeScale = useCallback(() => {
        const rd = rdRef.current;
        if (!rd) return 1;
        if (!fitMode) return manualScale;
        const avail = rd.clientWidth - (layoutMode === 'laptop' ? 32 : 8);
        const targetW = layoutMode !== 'laptop' && !showPhoneMargin ? 676 : 760;
        let f = avail / targetW;
        if (layoutMode === 'laptop') {
            f = Math.min(f, focusMode ? 1.6 : 1.25);
        }
        return Math.max(0.2, f);
    }, [rdRef, fitMode, manualScale, layoutMode, showPhoneMargin, focusMode]);

    useEffect(() => {
        const update = () => {
            const s = computeScale();
            setComputedScale(s);
            onScaledUpdate?.(s);
        };
        update();
        const rd = rdRef.current;
        if (!rd) return;
        const ro = new ResizeObserver(() => update());
        ro.observe(rd);
        return () => ro.disconnect();
    }, [computeScale, rdRef, onScaledUpdate]);

    const [expandedMains, setExpandedMains] = useState<Record<string, boolean>>({});

    const minAnnotatedVersionByBlock = useMemo(() => {
        const map = new Map<string, number>();
        const record = (blockId: string, ver?: number) => {
            if (typeof ver !== 'number') return;
            const prev = map.get(blockId);
            if (prev === undefined || ver < prev) map.set(blockId, ver);
        };
        highlights.forEach((h) => record(h.blockId, (h as { blockVersion?: number }).blockVersion));
        inlineNotes.forEach((n) => record(n.blockId, (n as { blockVersion?: number }).blockVersion));
        textBoxes.forEach((t) => record(t.blockId, (t as { blockVersion?: number }).blockVersion));
        inkStrokes.forEach((k) => record(k.blockId, (k as { blockVersion?: number }).blockVersion));
        return map;
    }, [highlights, inlineNotes, textBoxes, inkStrokes]);

    const activeBlockIdSet = useMemo(() => {
        const ids = new Set<string>(['INTRO', 'root']);
        sections.forEach((s) => s.blocks.forEach((b) => ids.add(b.blockId)));
        return ids;
    }, [sections]);

    const orphanedNotes = useMemo(() => {
        const orphanNotes = inlineNotes.filter((n) => n.blockId && !activeBlockIdSet.has(n.blockId));
        const orphanBoxes = textBoxes.filter((t) => t.blockId && !activeBlockIdSet.has(t.blockId));
        return { orphanNotes, orphanBoxes };
    }, [inlineNotes, textBoxes, activeBlockIdSet]);

    // Measure block offsetTops inside the canonical 760px sheet so TextBoxes & Pen Ink stay locked to blocks
    const measureBlocks = useCallback(() => {
        const n = notesRef.current;
        if (!n) return;
        const tops: Record<string, number> = { root: 0 };
        n.querySelectorAll<HTMLElement>('[data-block-id]').forEach((el) => {
            if (el.dataset.blockId) {
                tops[el.dataset.blockId] = el.offsetTop;
            }
        });
        setBlockTops(tops);
        setNotesHeight(n.scrollHeight || 1200);
    }, []);

    useLayoutEffect(() => {
        measureBlocks();
    }, [sections, viewMode, lang, showPhoneMargin, measureBlocks]);

    useEffect(() => {
        const n = notesRef.current;
        if (!n) return;
        const ro = new ResizeObserver(() => measureBlocks());
        ro.observe(n);
        return () => ro.disconnect();
    }, [measureBlocks]);

    // Search match highlight tracking
    useEffect(() => {
        const n = notesRef.current;
        if (!n) return;
        const marks = Array.from(n.querySelectorAll<HTMLElement>('mark.sm-sr'));
        onSearchMatchesCount(marks.length);
        marks.forEach((m, i) => m.classList.toggle('cur', i === activeHitIndex));
        if (marks[activeHitIndex]) {
            marks[activeHitIndex].scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
    }, [searchQuery, activeHitIndex, sections, viewMode, lang, onSearchMatchesCount]);

    // ─── Canonical 760px Pointer Math & Gestures ──────────────────────────────
    const pageK = () => {
        const n = notesRef.current;
        if (!n) return { r: new DOMRect(), k: 1 };
        const r = n.getBoundingClientRect();
        return { r, k: 760 / (r.width || 760) };
    };

    const dragRef = useRef<{ id: number; start: WordRef; end: WordRef } | null>(null);
    const moveBoxRef = useRef<{ id: number; tb: TextBoxAnnotation; startX: number; startY: number; origDx: number; origTop: number; k: number; moved: boolean } | null>(null);
    const tapPendRef = useRef<{ id: number; x: number; y: number; px: number; py: number } | null>(null);
    const scrollRef = useRef<{ id?: number; two?: boolean; x: number; y: number; top: number; left: number } | null>(null);
    const touchesRef = useRef<Map<number, { x: number; y: number }>>(new Map());
    const inkDrawRef = useRef<{ id: number; tool: 'pen' | 'hpen'; color: string; width: number; pts: [number, number][] } | null>(null);

    const drawingActive = isEditing && Boolean(activeTool);

    const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
        // Auto-detect hardware device pen / stylus
        if (e.pointerType === 'pen' && !stylusDetected) {
            onStylusDetected();
        }

        if (!isEditing) return;
        const target = e.target as HTMLElement;
        const notesEl = notesRef.current;
        if (!notesEl) return;

        // 1. Dragging an existing Text Box
        const tbEl = target.closest<HTMLElement>('.tbox');
        if (tbEl && activeTool !== 'er') {
            const tbId = tbEl.dataset.tbId;
            const tb = textBoxes.find((x) => x.id === tbId);
            if (tb) {
                const { k } = pageK();
                const baseTop = (blockTops[tb.blockId] ?? 0) + tb.dy;
                moveBoxRef.current = {
                    id: e.pointerId,
                    tb,
                    startX: e.clientX,
                    startY: e.clientY,
                    origDx: tb.dx,
                    origTop: baseTop,
                    k,
                    moved: false,
                };
                e.preventDefault();
                return;
            }
        }

        // 2. Eraser Mode
        if (activeTool === 'er') {
            const tbTarget = target.closest<HTMLElement>('.tbox');
            if (tbTarget?.dataset.tbId) {
                onEraseTextBox(tbTarget.dataset.tbId);
                e.preventDefault();
                return;
            }
            const pathTarget = target.closest<SVGPathElement>('.sm-inkl path');
            if (pathTarget?.dataset.inkId) {
                onEraseInkStroke(pathTarget.dataset.inkId);
                e.preventDefault();
                return;
            }
            const inlineNoteTarget = target.closest<HTMLElement>('.unote');
            if (inlineNoteTarget?.dataset.annId) {
                onEraseInlineNote(inlineNoteTarget.dataset.annId);
                e.preventDefault();
                return;
            }
            const hlTarget = target.closest<HTMLElement>('.uhl, .uul');
            if (hlTarget?.dataset.annId) {
                onEraseHighlight(hlTarget.dataset.annId);
                e.preventDefault();
                return;
            }
            return;
        }

        if (!drawingActive) return;

        // 3. Touch 2-finger scroll arbitration
        if (e.pointerType === 'touch') {
            touchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (touchesRef.current.size >= 2) {
                dragRef.current = null;
                setPreviewRects([]);
                let sx = 0, sy = 0;
                touchesRef.current.forEach((p) => { sx += p.x; sy += p.y; });
                const n = touchesRef.current.size;
                if (rdRef.current) {
                    scrollRef.current = {
                        two: true,
                        x: sx / n,
                        y: sy / n,
                        top: rdRef.current.scrollTop,
                        left: rdRef.current.scrollLeft,
                    };
                }
                return;
            }
            // If physical stylus is paired, 1-finger touch scrolls smoothly instead of drawing accidentally
            if (stylusDetected && !stylusSim && (activeTool === 'pen' || activeTool === 'hpen')) {
                if (rdRef.current) {
                    scrollRef.current = {
                        id: e.pointerId,
                        x: e.clientX,
                        y: e.clientY,
                        top: rdRef.current.scrollTop,
                        left: rdRef.current.scrollLeft,
                    };
                }
                return;
            }
        }

        // 4. Pen / Marker Ink Drawing
        if (activeTool === 'pen' || activeTool === 'hpen') {
            const { r, k } = pageK();
            const px = (e.clientX - r.left) * k;
            const py = (e.clientY - r.top) * k;
            const isHighlighter = activeTool === 'hpen';
            const color = isHighlighter ? activeColor : '#1D4ED8';
            const width = isHighlighter ? 18 : 2.6;
            inkDrawRef.current = {
                id: e.pointerId,
                tool: activeTool,
                color,
                width,
                pts: [[px, py]],
            };
            setLiveStrokePath({
                d: `M${px.toFixed(1)} ${py.toFixed(1)}`,
                color,
                width,
                opacity: isHighlighter ? 0.45 : 1,
            });
            e.preventDefault();
            return;
        }

        // 5. Text Box placement tool
        if (activeTool === 'note') {
            if (target.closest('button, .tbtab, input, .tbox')) return;
            const { r, k } = pageK();
            tapPendRef.current = {
                id: e.pointerId,
                x: e.clientX,
                y: e.clientY,
                px: (e.clientX - r.left) * k,
                py: (e.clientY - r.top) * k,
            };
            if (e.pointerType !== 'mouse' && rdRef.current) {
                scrollRef.current = {
                    id: e.pointerId,
                    x: e.clientX,
                    y: e.clientY,
                    top: rdRef.current.scrollTop,
                    left: rdRef.current.scrollLeft,
                };
            }
            return;
        }

        // 6. Highlight / Underline word drag
        if (activeTool === 'mark') {
            const { r, k } = pageK();
            const inMargin = (e.clientX - r.left) * k > 656;
            const w = inMargin ? null : wordAtPoint(e.clientX, e.clientY, notesEl);
            if (!w) {
                if (e.pointerType !== 'mouse' && rdRef.current) {
                    scrollRef.current = {
                        id: e.pointerId,
                        x: e.clientX,
                        y: e.clientY,
                        top: rdRef.current.scrollTop,
                        left: rdRef.current.scrollLeft,
                    };
                }
                return;
            }
            dragRef.current = { id: e.pointerId, start: w, end: w };
            updatePreview(buildOrderedRange(w, w));
            e.preventDefault();
        }
    };

    const updatePreview = (range: Range, modeOverride?: AnnotationMode) => {
        const { r, k } = pageK();
        const curMmode = modeOverride ?? latestRef.current.mmode;
        const rects = Array.from(range.getClientRects())
            .filter((q) => q.width >= 1)
            .map((q) => {
                if (curMmode === 'ul') {
                    return {
                        left: (q.left - r.left) * k,
                        width: q.width * k,
                        top: (q.bottom - r.top) * k - 3,
                        height: 3,
                    };
                }
                return {
                    left: (q.left - r.left) * k,
                    width: q.width * k,
                    top: (q.top - r.top) * k,
                    height: q.height * k,
                };
            });
        setPreviewRects(rects);
    };

    useEffect(() => {
        const handleMove = (e: PointerEvent) => {
            // Dragging Text Box
            if (moveBoxRef.current && moveBoxRef.current.id === e.pointerId) {
                const m = moveBoxRef.current;
                const dx = e.clientX - m.startX;
                const dy = e.clientY - m.startY;
                if (!m.moved && Math.hypot(dx, dy) > 6) {
                    m.moved = true;
                }
                if (m.moved && notesRef.current) {
                    const nx = Math.max(4, Math.min(760 - 94, m.origDx + dx * m.k));
                    const ny = Math.max(4, m.origTop + dy * m.k);
                    const tbEl = notesRef.current.querySelector<HTMLElement>(`.tbox[data-tb-id="${m.tb.id}"]`);
                    if (tbEl) {
                        const w = Math.max(90, Math.min(210, 760 - nx - 6));
                        tbEl.style.left = `${nx}px`;
                        tbEl.style.top = `${ny}px`;
                        tbEl.style.width = `${w}px`;
                        tbEl.classList.add('moving');
                    }
                }
                return;
            }

            // Pen / Marker stroke drawing
            if (inkDrawRef.current && inkDrawRef.current.id === e.pointerId) {
                const { r, k } = pageK();
                const px = (e.clientX - r.left) * k;
                const py = (e.clientY - r.top) * k;
                inkDrawRef.current.pts.push([px, py]);
                const d = 'M' + inkDrawRef.current.pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');
                setLiveStrokePath({
                    d,
                    color: inkDrawRef.current.color,
                    width: inkDrawRef.current.width,
                    opacity: inkDrawRef.current.tool === 'hpen' ? 0.45 : 1,
                });
                return;
            }

            if (tapPendRef.current && tapPendRef.current.id === e.pointerId) {
                if (Math.hypot(e.clientX - tapPendRef.current.x, e.clientY - tapPendRef.current.y) > 8) {
                    tapPendRef.current = null;
                }
            }

            if (e.pointerType === 'touch' && touchesRef.current.has(e.pointerId)) {
                touchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
            }

            if (scrollRef.current && scrollRef.current.two && touchesRef.current.size >= 2 && rdRef.current) {
                let sx = 0, sy = 0;
                touchesRef.current.forEach((p) => { sx += p.x; sy += p.y; });
                const n = touchesRef.current.size;
                rdRef.current.scrollTop = scrollRef.current.top - (sy / n - scrollRef.current.y);
                rdRef.current.scrollLeft = scrollRef.current.left - (sx / n - scrollRef.current.x);
                return;
            }

            if (scrollRef.current && scrollRef.current.id === e.pointerId && rdRef.current) {
                rdRef.current.scrollTop = scrollRef.current.top - (e.clientY - scrollRef.current.y);
                rdRef.current.scrollLeft = scrollRef.current.left - (e.clientX - scrollRef.current.x);
                return;
            }

            if (dragRef.current && dragRef.current.id === e.pointerId && notesRef.current) {
                const w = wordAtPoint(e.clientX, e.clientY, notesRef.current);
                if (w) {
                    dragRef.current.end = w;
                    if (dragRef.current.start.node.isConnected && w.node.isConnected) {
                        updatePreview(buildOrderedRange(dragRef.current.start, w));
                    }
                }
            }
        };

        const handleEnd = (e: PointerEvent) => {
            const cur = latestRef.current;
            touchesRef.current.delete(e.pointerId);

            // Finalize TextBox drag
            if (moveBoxRef.current && moveBoxRef.current.id === e.pointerId) {
                const m = moveBoxRef.current;
                moveBoxRef.current = null;
                if (m.moved && notesRef.current) {
                    const tbEl = notesRef.current.querySelector<HTMLElement>(`.tbox[data-tb-id="${m.tb.id}"]`);
                    if (tbEl) {
                        tbEl.classList.remove('moving');
                        const finalLeft = parseFloat(tbEl.style.left) || m.origDx;
                        const finalTop = parseFloat(tbEl.style.top) || m.origTop;
                        const anchor = nearestBlockForY(notesRef.current, finalTop);
                        cur.onMoveTextBox(m.tb.id, anchor.blockId, finalLeft, finalTop - anchor.blockTop);
                    }
                }
            }

            // Finalize Ink Stroke anchored to nearest Block
            if (inkDrawRef.current && inkDrawRef.current.id === e.pointerId) {
                const ink = inkDrawRef.current;
                inkDrawRef.current = null;
                setLiveStrokePath(null);
                if (notesRef.current && ink.pts.length >= 1) {
                    const firstY = ink.pts[0][1];
                    const anchor = nearestBlockForY(notesRef.current, firstY);
                    const relPts: [number, number][] = ink.pts.map(([x, y]) => [
                        Number(x.toFixed(1)),
                        Number((y - anchor.blockTop).toFixed(1)),
                    ]);
                    cur.onAddInkStroke({
                        id: `ink_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                        blockId: anchor.blockId,
                        baseOffsetY: anchor.blockTop,
                        tool: ink.tool,
                        color: ink.color,
                        strokeWidth: ink.width,
                        points: relPts,
                    });
                }
            }

            // Finalize TextBox tap creation
            if (tapPendRef.current && tapPendRef.current.id === e.pointerId) {
                const p = tapPendRef.current;
                tapPendRef.current = null;
                if (e.type === 'pointerup' && cur.activeTool === 'note' && notesRef.current) {
                    const nx = Math.max(4, Math.min(p.px, 760 - 94));
                    const ny = Math.max(4, p.py - 10);
                    const anchor = nearestBlockForY(notesRef.current, ny);
                    cur.onRequestCreateTextBox(anchor.blockId, nx, ny - anchor.blockTop);
                }
            }

            if (scrollRef.current && (scrollRef.current.id === e.pointerId || (scrollRef.current.two && touchesRef.current.size < 2))) {
                scrollRef.current = null;
            }

            // Finalize Highlight / Underline
            if (dragRef.current && dragRef.current.id === e.pointerId && notesRef.current) {
                const { start, end } = dragRef.current;
                dragRef.current = null;
                setPreviewRects([]);
                if (cur.activeTool === 'mark' && start.node.isConnected && end.node.isConnected) {
                    const range = buildOrderedRange(start, end);
                    const items = rangeToBlockHighlights(
                        range,
                        notesRef.current,
                        cur.mmode === 'ul' ? 'ul' : 'hl',
                        cur.activeColor
                    );
                    if (items.length > 0) {
                        cur.onAddHighlights(items);
                    }
                }
            }
        };

        window.addEventListener('pointermove', handleMove, { passive: true });
        window.addEventListener('pointerup', handleEnd);
        window.addEventListener('pointercancel', handleEnd);
        return () => {
            window.removeEventListener('pointermove', handleMove);
            window.removeEventListener('pointerup', handleEnd);
            window.removeEventListener('pointercancel', handleEnd);
        };
    }, [rdRef]);

    const handleNotesClick = (e: React.MouseEvent<HTMLElement>) => {
        const target = e.target as HTMLElement;
        const tboxOrTab = target.closest<HTMLElement>('.tbox, .tbtab');
        if (tboxOrTab?.dataset.tbId) {
            const tb = textBoxes.find((x) => x.id === tboxOrTab.dataset.tbId);
            if (!tb) return;
            if (isEditing && activeTool === 'er') {
                onEraseTextBox(tb.id);
                return;
            }
            if (isEditing || tboxOrTab.classList.contains('tbtab')) {
                onRequestEditTextBox(tb);
            }
            return;
        }
    };

    // Determine CSS zoom vs transform fallback
    const supportsZoom = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('zoom', '1');
    const zoomStyle: React.CSSProperties = supportsZoom
        ? { zoom: computedScale }
        : {
            transform: `scale(${computedScale})`,
            transformOrigin: 'top left',
            height: `${notesHeight * computedScale}px`,
            width: `${760 * computedScale}px`,
        };

    const notesClasses = [
        'sm-notes',
        hi ? 'hi' : '',
        `th-${theme}`,
        isEditing ? 'edit-active' : '',
        drawingActive ? 'drawing' : '',
        isEditing && activeTool === 'er' ? 'erase-active' : '',
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className="sm-pad">
            <div ref={zoomerRef} className="sm-zoomer" style={zoomStyle}>
                <article
                    ref={notesRef}
                    className={notesClasses}
                    onPointerDown={handlePointerDown}
                    onClick={handleNotesClick}
                    onContextMenu={(e) => {
                        if (drawingActive) e.preventDefault();
                    }}
                >
                    <div className="sm-mlabel">{hi ? 'नोट्स' : 'Notes'}</div>

                    {viewMode === 'notes' ? (
                        <>
                            {chapterKick && <p className="kick">{chapterKick}</p>}
                            <h1>{chapterTitle}</h1>
                            {introHtml && (
                                <StudyBlockView
                                    key="INTRO"
                                    block={{ blockId: 'INTRO', type: 'html', htmlEn: introHtml, htmlHi: introHtml }}
                                    lang={lang}
                                    highlights={highlightsByBlock.get('INTRO') ?? EMPTY_HIGHLIGHTS}
                                    inlineNotes={inlineNotesByBlock.get('INTRO') ?? EMPTY_INLINE_NOTES}
                                    searchQuery={searchQuery}
                                />
                            )}

                            {sections.map((rawSec, sIdx) => {
                                const sec = rawSec as StudySectionExtended;
                                const secTitle = (hi && sec.titleHi) ? sec.titleHi : sec.titleEn;
                                const matchNum = secTitle.match(/^(\d+\.\d+)\s*(.*)$/);
                                const pracCount = getPracticeCountForSection(sIdx);
                                const isMainsQuestion = Boolean(sec.mainsQuestion);
                                const mainsKey = sec.parentId || sec.sectionId || String(sIdx);
                                const isMainsExpanded = Boolean(expandedMains[mainsKey]);
                                const topicThumbSrc = resolveMediaSrc(sec.topicMeta?.thumbnail?.storedUrl);

                                return (
                                    <section
                                        key={sec.sectionId || sIdx}
                                        id={`sm-sec-${sIdx}`}
                                        data-s={sIdx}
                                        className={`sm-sec ${sIdx === activeSectionIdx ? 'now' : ''}`}
                                    >
                                        <h2>
                                            {matchNum ? (
                                                <>
                                                    <span className="nb">{matchNum[1]}</span>
                                                    <span>{matchNum[2]}</span>
                                                </>
                                            ) : (
                                                <span>{secTitle}</span>
                                            )}
                                            <button
                                                type="button"
                                                className="tc"
                                                onClick={() => onSeekVideo(sec.timestampSeconds || 0)}
                                            >
                                                ▶ {formatTime(sec.timestampSeconds || 0)}
                                            </button>
                                        </h2>

                                        {/* CA Prelims Topic Metadata Strip */}
                                        {sec.topicMeta && (
                                            <div className="sm-ca-topic">
                                                <div className="sm-ca-pills">
                                                    {sec.topicMeta.month && <span className="sm-ca-pill">{sec.topicMeta.month}</span>}
                                                    {sec.topicMeta.subject && <span className="sm-ca-pill">{sec.topicMeta.subject}</span>}
                                                    {sec.topicMeta.category && <span className="sm-ca-pill">{sec.topicMeta.category}</span>}
                                                    {typeof sec.topicMeta.pyqScore === 'number' && sec.topicMeta.pyqScore > 0 && (
                                                        <span className="sm-ca-pill gold">PYQ Relevance · {sec.topicMeta.pyqScore}</span>
                                                    )}
                                                    {sec.topicMeta.source && (
                                                        sec.topicMeta.sourceUrl ? (
                                                            <a
                                                                href={sec.topicMeta.sourceUrl}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="sm-ca-pill underline"
                                                            >
                                                                {sec.topicMeta.source}
                                                            </a>
                                                        ) : (
                                                            <span className="sm-ca-pill">{sec.topicMeta.source}</span>
                                                        )
                                                    )}
                                                </div>
                                                {sec.topicMeta.inNews && (
                                                    <div className="sm-ca-innews">
                                                        <strong>In the News:</strong> {sec.topicMeta.inNews}
                                                    </div>
                                                )}
                                                {topicThumbSrc && (
                                                    /* eslint-disable-next-line @next/next/no-img-element */
                                                    <img
                                                        src={topicThumbSrc}
                                                        alt={sec.topicMeta.title}
                                                        style={{ maxHeight: 160, borderRadius: 8, objectFit: 'contain', alignSelf: 'flex-start' }}
                                                    />
                                                )}
                                            </div>
                                        )}

                                        {/* CA Mains Question Header + Collapsible Notes */}
                                        {isMainsQuestion && (
                                            <div className="sm-mains-q">
                                                <div className="sm-ca-pills">
                                                    {sec.gsPaper && <span className="sm-ca-pill">{sec.gsPaper}</span>}
                                                    {sec.tags?.map((t, ti) => (
                                                        <span key={ti} className="sm-ca-pill gold">{t}</span>
                                                    ))}
                                                </div>
                                                <p className="sm-mains-q-text">{sec.mainsQuestion}</p>
                                                <button
                                                    type="button"
                                                    className="sm-mains-toggle"
                                                    onClick={() =>
                                                        setExpandedMains((prev) => ({ ...prev, [mainsKey]: !prev[mainsKey] }))
                                                    }
                                                >
                                                    {isMainsExpanded ? '▾ Hide Model Answer Notes' : '▸ Show Model Answer Notes'}
                                                </button>
                                            </div>
                                        )}

                                        {(!isMainsQuestion || isMainsExpanded) && (
                                            <>
                                                {sec.blocks.map((blk) => {
                                                    const minVer = minAnnotatedVersionByBlock.get(blk.blockId);
                                                    const isUpdated = typeof minVer === 'number' && (blk.version ?? 1) > minVer;
                                                    return (
                                                        <StudyBlockView
                                                            key={blk.blockId}
                                                            block={blk}
                                                            lang={lang}
                                                            highlights={highlightsByBlock.get(blk.blockId) ?? EMPTY_HIGHLIGHTS}
                                                            inlineNotes={inlineNotesByBlock.get(blk.blockId) ?? EMPTY_INLINE_NOTES}
                                                            searchQuery={searchQuery}
                                                            isUpdated={isUpdated}
                                                            onSeekVideo={onSeekVideo}
                                                        />
                                                    );
                                                })}

                                                {sec.inlinePyqs && sec.inlinePyqs.length > 0 && (
                                                    <>
                                                        {sec.inlinePyqs.map((pyq) => (
                                                            <div key={pyq.questionId} className="sm-pyq-inline">
                                                                <div className="sm-pyq-inline-hdr">
                                                                    <span>Related UPSC PYQ</span>
                                                                    {pyq.year && <span>{pyq.year}</span>}
                                                                </div>
                                                                <div style={{ fontWeight: 600, marginBottom: 4 }}>{pyq.question}</div>
                                                                {pyq.statements && pyq.statements.length > 0 && (
                                                                    <ol style={{ margin: '4px 0 6px', paddingLeft: 18 }}>
                                                                        {pyq.statements.map((st, si) => <li key={si}>{st}</li>)}
                                                                    </ol>
                                                                )}
                                                                {pyq.answer && (
                                                                    <div style={{ fontSize: 12.5, color: '#92400E', marginTop: 4 }}>
                                                                        <strong>Key:</strong> {pyq.answer}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </>
                                                )}
                                            </>
                                        )}

                                        {pracCount > 0 && (
                                            <button
                                                type="button"
                                                className="sm-spb"
                                                onClick={() => onOpenSubchapterPractice(sIdx)}
                                            >
                                                <span>
                                                    {hi
                                                        ? `इस उप-अध्याय का अभ्यास करें · ${pracCount} प्रश्न`
                                                        : `Practise this ${sec.topicMeta ? 'topic' : isMainsQuestion ? 'question' : 'subchapter'} · ${pracCount} ${pracCount === 1 ? 'question' : 'questions'}`}
                                                </span>
                                                <span>→</span>
                                            </button>
                                        )}
                                    </section>
                                );
                            })}

                            {/* Preserve notes/textboxes from edited or soft-deleted blocks */}
                            {(orphanedNotes.orphanNotes.length > 0 || orphanedNotes.orphanBoxes.length > 0) && (
                                <aside className="sm-orphan-callout">
                                    <strong>Saved margin notes from earlier versions of edited blocks:</strong>
                                    <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                                        {orphanedNotes.orphanNotes.map((n) => (
                                            <li key={n.id}>Note ({n.blockId}): {n.text}</li>
                                        ))}
                                        {orphanedNotes.orphanBoxes.map((b) => (
                                            <li key={b.id}>Text box ({b.blockId}): {b.text}</li>
                                        ))}
                                    </ul>
                                </aside>
                            )}

                            {/* Previous / Next Chapter Navigation */}
                            {(prevChapter || nextChapter) && (
                                <div className="sm-endnav">
                                    {prevChapter ? (
                                        <button type="button" onClick={() => onSelectChapter?.(prevChapter.id)}>
                                            <small>← {hi ? 'पिछला अध्याय' : 'Previous chapter'}</small>
                                            {prevChapter.title}
                                        </button>
                                    ) : <div style={{ flex: 1 }} />}
                                    {nextChapter ? (
                                        <button type="button" onClick={() => onSelectChapter?.(nextChapter.id)}>
                                            <small>{hi ? 'अगला अध्याय' : 'Next chapter'} →</small>
                                            {nextChapter.title}
                                        </button>
                                    ) : <div style={{ flex: 1 }} />}
                                </div>
                            )}
                        </>
                    ) : (
                        /* SUMMARY & RECALL SHEET VIEWS */
                        <>
                            <p className="kick">
                                {chapterKick ? `${chapterKick} · ` : ''}
                                {viewMode === 'summary'
                                    ? (hi ? 'सारांश शीट' : 'Summary sheet')
                                    : (hi ? 'रिकॉल शीट' : 'Recall sheet')}
                            </p>
                            <h1>{chapterTitle}</h1>
                            <p className="sm-sumnote">
                                {viewMode === 'summary'
                                    ? (hi ? 'पूरे अध्याय का संक्षिप्त सारांश। प्रत्येक अनुभाग अपने पूर्ण नोट्स से जुड़ता है।' : 'The whole chapter in quick revision bullets. Each section links back to its full notes.')
                                    : (hi ? 'स्मृति से प्रत्येक रिक्त स्थान भरें, फिर जाँचें पर टैप करें।' : 'Fill each blank from memory, then tap Check. Reveal shows the answers.')}
                            </p>

                            {sections.map((sec, sIdx) => {
                                const secTitle = (hi && sec.titleHi) ? sec.titleHi : sec.titleEn;
                                const matchNum = secTitle.match(/^(\d+\.\d+)\s*(.*)$/);
                                const bullets = sec.summaryBullets || [];
                                const prompts = sec.recallPrompts || [];

                                return (
                                    <section key={sec.sectionId || sIdx} id={`sm-sec-${sIdx}`} className="sm-sec">
                                        <h2>
                                            {matchNum ? (
                                                <>
                                                    <span className="nb">{matchNum[1]}</span>
                                                    <span>{matchNum[2]}</span>
                                                </>
                                            ) : (
                                                <span>{secTitle}</span>
                                            )}
                                            <button type="button" className="tc" onClick={() => onSeekVideo(sec.timestampSeconds || 0)}>
                                                ▶ {formatTime(sec.timestampSeconds || 0)}
                                            </button>
                                        </h2>

                                        {viewMode === 'summary' ? (
                                            <>
                                                {bullets.length > 0 ? (
                                                    <ul className="sm-sum">
                                                        {bullets.map((b, bi) => <li key={bi}>{b}</li>)}
                                                    </ul>
                                                ) : (
                                                    <p className="sm-sumnote" style={{ fontSize: 14, margin: '8px 0' }}>
                                                        No summary bullets configured for this section yet.
                                                    </p>
                                                )}
                                                <button
                                                    type="button"
                                                    className="sm-full"
                                                    onClick={() => {
                                                        onSetViewMode('notes');
                                                        setTimeout(() => onScrollToSection(sIdx), 60);
                                                    }}
                                                >
                                                    {hi ? 'पूरा पढ़ें' : `Read ${sec.shortTitleEn.split(' ')[0]} in full`} →
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                {prompts.length > 0 ? (
                                                    <>
                                                        {prompts.map((promptText, pIdx) => {
                                                            const parts = promptText.split(/(\[\[.+?\]\])/g);
                                                            let blankIdx = 0;
                                                            return (
                                                                <p key={pIdx} className="rq">
                                                                    {parts.map((part, partIdx) => {
                                                                        const m = part.match(/^\[\[(.+?)\]\]$/);
                                                                        if (!m) return <React.Fragment key={partIdx}>{part}</React.Fragment>;
                                                                        const ans = m[1];
                                                                        const fieldId = `r${sIdx}_${pIdx}_${blankIdx++}`;
                                                                        const curVal = recallProgress[fieldId] || '';
                                                                        const mode = recallChecked[sIdx];
                                                                        const isCorrect = normalizeRecall(curVal) === normalizeRecall(ans);
                                                                        const showRightAns = mode === 'check' && curVal.trim() !== '' && !isCorrect;
                                                                        const cls =
                                                                            mode === 'reveal'
                                                                                ? 'rin ok'
                                                                                : mode === 'check' && curVal.trim()
                                                                                ? (isCorrect ? 'rin ok' : 'rin no')
                                                                                : 'rin';
                                                                        return (
                                                                            <React.Fragment key={partIdx}>
                                                                                <input
                                                                                    className={cls}
                                                                                    value={mode === 'reveal' && !isCorrect ? ans : curVal}
                                                                                    size={Math.max(6, ans.length + 2)}
                                                                                    aria-label="Blank"
                                                                                    autoComplete="off"
                                                                                    spellCheck={false}
                                                                                    onChange={(ev) => {
                                                                                        if (recallChecked[sIdx]) {
                                                                                            setRecallChecked((prev) => ({ ...prev, [sIdx]: null }));
                                                                                        }
                                                                                        onUpdateRecallAnswer(fieldId, ev.target.value);
                                                                                    }}
                                                                                />
                                                                                {showRightAns && <span className="ra">→ {ans}</span>}
                                                                            </React.Fragment>
                                                                        );
                                                                    })}
                                                                </p>
                                                            );
                                                        })}
                                                        <div className="rbtns">
                                                            <button
                                                                type="button"
                                                                className="pri"
                                                                onClick={() => setRecallChecked((prev) => ({ ...prev, [sIdx]: 'check' }))}
                                                            >
                                                                {hi ? 'जाँचें' : 'Check'}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    prompts.forEach((pt, pIdx) => {
                                                                        let bi = 0;
                                                                        pt.replace(/\[\[(.+?)\]\]/g, (_m, a) => {
                                                                            onUpdateRecallAnswer(`r${sIdx}_${pIdx}_${bi++}`, a);
                                                                            return '';
                                                                        });
                                                                    });
                                                                    setRecallChecked((prev) => ({ ...prev, [sIdx]: 'reveal' }));
                                                                }}
                                                            >
                                                                {hi ? 'उत्तर दिखाएँ' : 'Reveal'}
                                                            </button>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <p className="sm-sumnote" style={{ fontSize: 14, margin: '8px 0' }}>
                                                        No recall prompts configured for this section yet.
                                                    </p>
                                                )}
                                            </>
                                        )}
                                    </section>
                                );
                            })}
                        </>
                    )}

                    {/* Drag Highlight Preview Rects */}
                    {previewRects.map((pr, idx) => (
                        <div
                            key={idx}
                            className="hlprev"
                            style={{
                                left: `${pr.left}px`,
                                top: `${pr.top}px`,
                                width: `${pr.width}px`,
                                height: `${pr.height}px`,
                                background: mmode === 'ul' ? activeColor : `${activeColor}73`,
                            }}
                        />
                    ))}

                    {/* Anchored Text Boxes (760px canonical coordinates) */}
                    {viewMode === 'notes' &&
                        textBoxes.map((tb) => {
                            const top = (blockTops[tb.blockId] ?? 0) + tb.dy;
                            const w = tb.width || Math.max(90, Math.min(210, 760 - tb.dx - 6));
                            const isInMargin = tb.dx >= 640;
                            const collapseOnPhone = layoutMode !== 'laptop' && !showPhoneMargin && isInMargin;
                            return (
                                <React.Fragment key={tb.id}>
                                    <div
                                        data-tb-id={tb.id}
                                        className={`tbox ${w < 140 ? 'narrow' : ''}`}
                                        style={{
                                            left: `${tb.dx}px`,
                                            top: `${top}px`,
                                            width: `${w}px`,
                                            display: collapseOnPhone ? 'none' : undefined,
                                        }}
                                    >
                                        {tb.text}
                                    </div>
                                    {collapseOnPhone && (
                                        <button
                                            type="button"
                                            data-tb-id={tb.id}
                                            className="tbtab"
                                            style={{ top: `${top}px` }}
                                            aria-label="Your text in the margin"
                                            onClick={onShowPhoneMargin}
                                        >
                                            ✎
                                        </button>
                                    )}
                                </React.Fragment>
                            );
                        })}

                    {/* SVG Pen & Marker Ink Layer (760px canonical units, block-anchored) */}
                    {viewMode === 'notes' && (
                        <svg
                            ref={inkSvgRef}
                            className={`sm-inkl ${drawingActive && (activeTool === 'pen' || activeTool === 'hpen') ? 'on' : ''}`}
                            viewBox={`0 0 760 ${notesHeight}`}
                            preserveAspectRatio="none"
                            aria-hidden="true"
                        >
                            {inkStrokes.map((st) => {
                                const top = blockTops[st.blockId] ?? st.baseOffsetY ?? 0;
                                const d = 'M' + st.points.map(([x, dy]) => `${x} ${(top + dy).toFixed(1)}`).join(' L');
                                return (
                                    <path
                                        key={st.id}
                                        data-ink-id={st.id}
                                        d={d}
                                        fill="none"
                                        stroke={st.color}
                                        strokeWidth={st.strokeWidth}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        opacity={st.tool === 'hpen' ? 0.45 : 1}
                                        style={{ pointerEvents: activeTool === 'er' ? 'stroke' : 'none' }}
                                    />
                                );
                            })}
                            {liveStrokePath && (
                                <path
                                    d={liveStrokePath.d}
                                    fill="none"
                                    stroke={liveStrokePath.color}
                                    strokeWidth={liveStrokePath.width}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    opacity={liveStrokePath.opacity}
                                />
                            )}
                        </svg>
                    )}
                </article>
            </div>
        </div>
    );
}
