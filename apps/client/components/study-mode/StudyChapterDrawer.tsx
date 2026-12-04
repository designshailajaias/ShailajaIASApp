'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CourseNode, StudyLang, StudySection, formatTime } from './types';

interface ChapterListItem {
    node: CourseNode;
    videoIndex: number;
    title: string;
    subtitle: string;
    durationSeconds?: number;
}

interface StudyChapterDrawerProps {
    isOpen: boolean;
    rootCourse: CourseNode | null;
    chapters: ChapterListItem[];
    activeNodeId: string;
    activeVideoIndex: number;
    sections: StudySection[];
    activeSectionIdx: number;
    markedChaptersMap: Record<string, boolean>;
    lang: StudyLang;
    onClose: () => void;
    onSelectChapter: (node: CourseNode, videoIndex: number) => void;
    onSelectSection: (secIdx: number) => void;
}

export default function StudyChapterDrawer({
    isOpen,
    rootCourse,
    chapters,
    activeNodeId,
    activeVideoIndex,
    sections,
    activeSectionIdx,
    markedChaptersMap,
    lang,
    onClose,
    onSelectChapter,
    onSelectSection,
}: StudyChapterDrawerProps) {
    const [search, setSearch] = useState('');
    const hi = lang === 'hi';

    if (!isOpen) return null;

    const q = search.trim().toLowerCase();
    const filtered = chapters.filter((ch, i) => {
        if (!q) return true;
        return (
            ch.title.toLowerCase().includes(q) ||
            ch.subtitle.toLowerCase().includes(q) ||
            String(i + 1) === q
        );
    });

    return (
        <div
            className="fixed inset-0 z-50 bg-black/45 animate-fade-in"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-label="All chapters"
                onClick={(e) => e.stopPropagation()}
                className="absolute left-0 top-0 bottom-0 w-full sm:w-[380px] flex flex-col shadow-2xl"
                style={{ background: 'var(--sm-chrome)', color: 'var(--sm-ink)' }}
            >
                {/* Header */}
                <div className="flex items-start gap-2 p-3.5 pb-2 border-b border-[var(--sm-line)]">
                    <div className="flex-1 min-w-0">
                        <Link
                            href="/courses"
                            className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[var(--sm-acc)] hover:underline mb-1"
                        >
                            ← {hi ? 'सभी कोर्स' : 'All Video Courses'}
                        </Link>
                        <h3 className="text-base font-bold truncate m-0">
                            {rootCourse?.title || (hi ? 'कोर्स अध्याय' : 'Course Chapters')}
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="w-9 h-9 rounded-[9px] bg-[var(--sm-soft)] grid place-items-center font-bold flex-none cursor-pointer"
                    >
                        ✕
                    </button>
                </div>

                {/* Search Box */}
                <div className="p-3 pb-2">
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={hi ? 'अध्याय खोजें...' : 'Search chapters...'}
                        className="w-full h-9.5 rounded-[10px] border border-[var(--sm-line)] bg-[var(--sm-bg)] px-3 text-sm outline-none"
                    />
                </div>

                {/* Chapters List */}
                <div className="flex-1 overflow-auto px-2 pb-6">
                    {filtered.length === 0 ? (
                        <p className="p-6 text-center text-sm text-[var(--sm-mute)]">
                            {hi ? 'कोई अध्याय नहीं मिला।' : 'No chapters match.'}
                        </p>
                    ) : (
                        filtered.map((ch, idx) => {
                            const isCurrent = ch.node._id === activeNodeId && ch.videoIndex === activeVideoIndex;
                            const hasMarks = Boolean(markedChaptersMap[`${ch.node._id}_${ch.videoIndex}`]);
                            return (
                                <div key={`${ch.node._id}_${ch.videoIndex}`}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onSelectChapter(ch.node, ch.videoIndex);
                                            onClose();
                                        }}
                                        className={`flex items-center gap-2.5 w-full px-2.5 py-2.5 rounded-[10px] text-left cursor-pointer transition-colors ${
                                            isCurrent ? 'bg-[var(--sm-soft)]' : 'hover:bg-[var(--sm-soft)]'
                                        }`}
                                    >
                                        <span
                                            className={`w-7 h-7 rounded-full border text-xs font-bold grid place-items-center flex-none ${
                                                isCurrent
                                                    ? 'bg-[var(--sm-ink)] text-[var(--sm-chrome)] border-[var(--sm-ink)]'
                                                    : 'bg-[var(--sm-bg)] border-[var(--sm-line)]'
                                            }`}
                                        >
                                            {idx + 1}
                                        </span>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[14px] font-semibold truncate">{ch.title}</div>
                                            <div className="text-[11.5px] text-[var(--sm-mute)] truncate">
                                                {ch.subtitle}
                                                {ch.durationSeconds ? ` · ${Math.round(ch.durationSeconds / 60)} min` : ''}
                                            </div>
                                        </div>
                                        {hasMarks && (
                                            <span
                                                title={hi ? 'आपके नोट्स' : 'Your saved markings'}
                                                className="w-2 h-2 rounded-full bg-red-600 flex-none"
                                            />
                                        )}
                                    </button>

                                    {/* Subchapters nested under current chapter */}
                                    {isCurrent && !q && sections.length > 0 && (
                                        <div className="flex flex-col pl-11 pb-2 gap-0.5">
                                            {sections.map((sec, sIdx) => (
                                                <button
                                                    key={sec.sectionId || sIdx}
                                                    type="button"
                                                    onClick={() => {
                                                        onSelectSection(sIdx);
                                                        onClose();
                                                    }}
                                                    className={`flex justify-between gap-2 py-1.5 px-2.5 rounded-lg text-[13px] text-left cursor-pointer ${
                                                        sIdx === activeSectionIdx
                                                            ? 'font-bold bg-[var(--sm-soft)]/70'
                                                            : 'hover:bg-[var(--sm-soft)]'
                                                    }`}
                                                >
                                                    <span className="truncate">
                                                        {(hi && sec.titleHi) ? sec.titleHi : sec.titleEn}
                                                    </span>
                                                    <span className="text-xs text-[var(--sm-mute)] flex-none font-mono">
                                                        {formatTime(sec.timestampSeconds || 0)}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}
