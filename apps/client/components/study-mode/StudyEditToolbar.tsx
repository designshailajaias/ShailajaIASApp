'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
    StudyLang,
    StudyLayoutMode,
    ActiveTool,
    AnnotationMode,
    HIGHLIGHT_COLORS,
} from './types';

interface StudyEditToolbarProps {
    layoutMode: StudyLayoutMode;
    lang: StudyLang;
    isEditing: boolean;
    isMinimized: boolean;
    activeTool: ActiveTool;
    mmode: AnnotationMode;
    activeColor: string;
    stylusDetected: boolean;
    canUndo: boolean;
    onSelectMode: (mode: AnnotationMode) => void;
    onSelectColor: (hex: string) => void;
    onToggleEraser: () => void;
    onUndo: () => void;
    onDone: () => void;
    onMinimize: () => void;
    onExpand: () => void;
    onShowMobileBar?: () => void;
    onOpenMobileSections?: () => void;
    sectionLabel?: string;
}

export default function StudyEditToolbar({
    layoutMode,
    lang,
    isEditing,
    isMinimized,
    activeTool,
    mmode,
    activeColor,
    stylusDetected,
    canUndo,
    onSelectMode,
    onSelectColor,
    onToggleEraser,
    onUndo,
    onDone,
    onMinimize,
    onExpand,
    onShowMobileBar,
    onOpenMobileSections,
    sectionLabel,
}: StudyEditToolbarProps) {
    const [showPicker, setShowPicker] = useState(false);
    const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const hi = lang === 'hi';

    // Reset floating position when layout changes
    useEffect(() => {
        if (layoutMode !== 'laptop') setPos(null);
    }, [layoutMode]);

    if (!isEditing) return null;

    const isModePressed = (m: AnnotationMode) => mmode === m && Boolean(activeTool) && activeTool !== 'er';

    const modes: { id: AnnotationMode; label: string; keyHint?: string; icon: React.ReactNode }[] = [
        {
            id: 'hl',
            label: hi ? 'हाइलाइट' : 'Highlight',
            keyHint: 'H',
            icon: (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 15l-4 4h5l2-2M14 4l6 6-8 8-6-6z" />
                </svg>
            ),
        },
        {
            id: 'ul',
            label: hi ? 'रेखांकन' : 'Underline',
            keyHint: 'U',
            icon: (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 4v7a6 6 0 0012 0V4M5 21h14" />
                </svg>
            ),
        },
        {
            id: 'note',
            label: hi ? 'टेक्स्ट' : 'Text Box',
            keyHint: 'T',
            icon: (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 5h14M12 5v14M9 19h6" />
                </svg>
            ),
        },
        {
            id: 'pen',
            label: stylusDetected ? (hi ? 'पेन ✓' : 'Pen ✓') : 'Pen',
            keyHint: 'P',
            icon: (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 20l4-1 10-10-3-3L5 16l-1 4z" />
                </svg>
            ),
        },
        {
            id: 'hpen',
            label: 'Marker',
            icon: (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 21h6M5 17l10-10 3 3-10 10H5z" />
                </svg>
            ),
        },
    ];

    const eraserIcon = (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 21h10M4.5 14.5l9-9 6 6-6.5 6.5H8z" />
        </svg>
    );

    const undoIcon = (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 14L4 9l5-5" />
            <path d="M4 9h11a5 5 0 010 10h-3" />
        </svg>
    );

    const doneIcon = (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12l5 5L20 7" />
        </svg>
    );

    // Minimized laptop floating circle button
    if (layoutMode === 'laptop' && isMinimized) {
        return (
            <button
                type="button"
                onClick={onExpand}
                aria-label="Open editing toolbar"
                className="sm-pen"
                style={{
                    background: '#172033',
                    boxShadow: activeTool ? '0 0 0 3px #93C5FD, 0 8px 22px rgba(0,0,0,0.35)' : undefined,
                }}
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 20l4-1 10-10-3-3L5 16l-1 4z" />
                    <path d="M13 6l3 3" />
                </svg>
                {activeTool && mmode !== 'note' && mmode !== 'pen' && activeTool !== 'er' && (
                    <span
                        className="absolute left-3.5 right-3.5 bottom-2.5 h-1 rounded-full"
                        style={{ background: activeColor }}
                    />
                )}
            </button>
        );
    }

    // Laptop horizontal floating bar (bottom-center of notes column)
    if (layoutMode === 'laptop') {
        const defaultStyle: React.CSSProperties = pos
            ? { left: `${pos.left}px`, top: `${pos.top}px` }
            : { left: '16px', bottom: '16px' };

        return (
            <div
                ref={barRef}
                role="toolbar"
                aria-label="Annotation tools"
                className="sm-etb"
                style={defaultStyle}
            >
                <div className="flex items-center gap-0.5 flex-wrap">
                    {modes.map((m) => (
                        <button
                            key={m.id}
                            type="button"
                            aria-pressed={isModePressed(m.id)}
                            title={m.keyHint ? `${m.label} (${m.keyHint})` : m.label}
                            onPointerDown={(e) => e.preventDefault()}
                            onClick={() => onSelectMode(m.id)}
                        >
                            {m.icon}
                            <span>{m.label}</span>
                        </button>
                    ))}

                    <span className="w-[1px] h-7 bg-[#3A4558] mx-1" />

                    {/* Color Swatches */}
                    <div className={`flex items-center gap-0.5 ${(mmode === 'note' || mmode === 'pen') ? 'opacity-40' : ''}`}>
                        {HIGHLIGHT_COLORS.map((c) => (
                            <button
                                key={c.hex}
                                type="button"
                                aria-label={c.labelEn}
                                title={hi ? c.labelHi : c.labelEn}
                                aria-pressed={activeColor === c.hex}
                                onPointerDown={(e) => e.preventDefault()}
                                onClick={() => onSelectColor(c.hex)}
                                style={{ minWidth: 34, width: 34 }}
                            >
                                <span
                                    className="w-4 h-4 rounded-full block"
                                    style={{
                                        background: c.hex,
                                        boxShadow: activeColor === c.hex ? '0 0 0 2px #172033, 0 0 0 4px #fff' : undefined,
                                    }}
                                />
                            </button>
                        ))}
                    </div>

                    <span className="w-[1px] h-7 bg-[#3A4558] mx-1" />

                    <button
                        type="button"
                        aria-pressed={activeTool === 'er'}
                        title="Eraser (E)"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={onToggleEraser}
                    >
                        {eraserIcon}
                        <span>{hi ? 'मिटाएँ' : 'Eraser'}</span>
                    </button>

                    <span className="w-[1px] h-7 bg-[#3A4558] mx-1" />

                    <button
                        type="button"
                        disabled={!canUndo}
                        title="Undo (Ctrl+Z)"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={onUndo}
                        className="disabled:opacity-40"
                    >
                        {undoIcon}
                        <span>{hi ? 'वापस' : 'Undo'}</span>
                    </button>

                    <button type="button" className="done" onClick={onDone}>
                        {doneIcon}
                        <span>{hi ? 'हो गया' : 'Done'}</span>
                    </button>

                    <button
                        type="button"
                        title="Minimize toolbar"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={onMinimize}
                        style={{ minWidth: 32, fontSize: 18, color: '#94A3B8' }}
                    >
                        –
                    </button>
                </div>
            </div>
        );
    }

    // Mobile / Tablet bottom bar edit mode
    const activeModeObj = modes.find((m) => m.id === mmode) || modes[0];
    return (
        <div role="toolbar" aria-label="Annotation tools" className="sm-etb relative">
            <div className="flex items-center gap-1 flex-1 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
                {onShowMobileBar && (
                    <button type="button" onClick={onShowMobileBar} aria-label="Show bottom navigation">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                            <path d="M15 18l-6-6 6-6" />
                        </svg>
                        <span>{hi ? 'बार' : 'Bar'}</span>
                    </button>
                )}

                {onOpenMobileSections && sectionLabel && (
                    <button
                        type="button"
                        onClick={onOpenMobileSections}
                        style={{ background: '#FFF4E6', color: '#7A3A05', minWidth: 56 }}
                    >
                        <span className="text-[12.5px] font-bold">{sectionLabel} ▾</span>
                    </button>
                )}

                {/* Active Mode + Picker Toggle */}
                <div className="flex items-stretch flex-none">
                    <button
                        type="button"
                        aria-pressed={Boolean(activeTool) && activeTool !== 'er'}
                        onClick={() => onSelectMode(mmode)}
                        style={{ minWidth: 64, borderRadius: '10px 0 0 10px' }}
                    >
                        {activeModeObj.icon}
                        <span
                            className="block w-4 h-[3px] rounded"
                            style={{ background: (mmode === 'note' || mmode === 'pen') ? 'transparent' : activeColor }}
                        />
                        <span>{activeModeObj.label}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setShowPicker((p) => !p)}
                        aria-label="Choose annotation tool and color"
                        style={{ minWidth: 24, width: 24, padding: 0, borderRadius: '0 10px 10px 0', background: 'rgba(255,255,255,0.1)' }}
                    >
                        ▾
                    </button>
                </div>

                <button
                    type="button"
                    aria-pressed={activeTool === 'er'}
                    onClick={onToggleEraser}
                >
                    {eraserIcon}
                    <span>{hi ? 'मिटाएँ' : 'Eraser'}</span>
                </button>
            </div>

            <div className="flex items-center gap-1 flex-none">
                <button type="button" disabled={!canUndo} onClick={onUndo} className="disabled:opacity-40">
                    {undoIcon}
                    <span>{hi ? 'वापस' : 'Undo'}</span>
                </button>
                <button type="button" className="done" onClick={onDone}>
                    {doneIcon}
                    <span>{hi ? 'हो गया' : 'Done'}</span>
                </button>
            </div>

            {/* Mobile Popover Picker */}
            {showPicker && (
                <div
                    className="absolute left-1.5 bottom-[calc(100%+6px)] p-2 rounded-xl bg-[#172033] shadow-2xl flex flex-col gap-2 z-30"
                    style={{ minWidth: 260 }}
                >
                    <div className="flex gap-1 overflow-x-auto">
                        {modes.map((m) => (
                            <button
                                key={m.id}
                                type="button"
                                aria-pressed={mmode === m.id}
                                onClick={() => {
                                    onSelectMode(m.id);
                                    setShowPicker(false);
                                }}
                                className="flex-1"
                            >
                                {m.icon}
                                <span>{m.label}</span>
                            </button>
                        ))}
                    </div>
                    <div className={`flex justify-around pt-1 border-t border-[#3A4558] ${(mmode === 'note' || mmode === 'pen') ? 'opacity-40' : ''}`}>
                        {HIGHLIGHT_COLORS.map((c) => (
                            <button
                                key={c.hex}
                                type="button"
                                aria-label={c.labelEn}
                                onClick={() => {
                                    onSelectColor(c.hex);
                                    setShowPicker(false);
                                }}
                            >
                                <span
                                    className="w-6 h-6 rounded-full block"
                                    style={{
                                        background: c.hex,
                                        boxShadow: activeColor === c.hex ? '0 0 0 2px #172033, 0 0 0 4px #fff' : undefined,
                                    }}
                                />
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
