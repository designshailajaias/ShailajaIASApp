'use client';

import React, { useState } from 'react';
import type {
    VideoItem,
    StudySection,
    StudyBlock,
    PyqItem,
    FlashcardItem,
} from '@/components/study-mode/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface StudyModeEditorProps {
    nodeId: string;
    videoIndex: number;
    video: VideoItem;
    token: string | null;
    onUpdateField: (field: keyof VideoItem, value: any) => void;
    onImportedReload: () => void;
}

export default function StudyModeEditor({
    nodeId,
    videoIndex,
    video,
    token,
    onUpdateField,
    onImportedReload,
}: StudyModeEditorProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [activeSubTab, setActiveSubTab] = useState<'sections' | 'pyqs' | 'cards' | 'meta'>('sections');
    const [showImportModal, setShowImportModal] = useState(false);
    const [importTab, setImportTab] = useState<'excel' | 'gsheet'>('excel');
    const [sheetFile, setSheetFile] = useState<File | null>(null);
    const [sheetUrl, setSheetUrl] = useState('');
    const [importing, setImporting] = useState(false);
    const [importMsg, setImportMsg] = useState('');
    const [importErr, setImportErr] = useState('');

    const sections: StudySection[] = video.studySections || [];
    const pyqs: PyqItem[] = video.pyqs || [];
    const flashcards: FlashcardItem[] = video.flashcards || [];

    const handleAddSection = () => {
        const nextIdx = sections.length;
        const newSec: StudySection = {
            sectionId: `sec${nextIdx}`,
            timestampSeconds: nextIdx * 300,
            shortTitleEn: `${nextIdx + 1}.1 Subchapter`,
            titleEn: `${nextIdx + 1}.1 New Subchapter`,
            blocks: [
                {
                    blockId: `BLK-${Date.now().toString().slice(-4)}`,
                    type: 'paragraph',
                    htmlEn: '<p>Write subchapter notes here...</p>',
                },
            ],
            summaryBullets: [],
            recallPrompts: [],
        };
        onUpdateField('studySections', [...sections, newSec]);
    };

    const updateSection = (idx: number, patch: Partial<StudySection>) => {
        const next = [...sections];
        next[idx] = { ...next[idx], ...patch };
        onUpdateField('studySections', next);
    };

    const removeSection = (idx: number) => {
        onUpdateField('studySections', sections.filter((_, i) => i !== idx));
    };

    const addBlock = (secIdx: number) => {
        const sec = sections[secIdx];
        const newBlk: StudyBlock = {
            blockId: `BLK-${Date.now().toString().slice(-5)}`,
            type: 'paragraph',
            htmlEn: '<p></p>',
        };
        updateSection(secIdx, { blocks: [...(sec.blocks || []), newBlk] });
    };

    const updateBlock = (secIdx: number, blkIdx: number, patch: Partial<StudyBlock>) => {
        const sec = sections[secIdx];
        const nextBlocks = [...(sec.blocks || [])];
        nextBlocks[blkIdx] = { ...nextBlocks[blkIdx], ...patch };
        updateSection(secIdx, { blocks: nextBlocks });
    };

    const removeBlock = (secIdx: number, blkIdx: number) => {
        const sec = sections[secIdx];
        updateSection(secIdx, { blocks: (sec.blocks || []).filter((_, i) => i !== blkIdx) });
    };

    const handleImportSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) return;
        setImportErr('');
        setImportMsg('');

        if (importTab === 'excel' && !sheetFile) {
            setImportErr('Please select an .xlsx workbook');
            return;
        }
        if (importTab === 'gsheet' && !sheetUrl.trim()) {
            setImportErr('Please enter a public Google Sheet URL');
            return;
        }

        setImporting(true);
        try {
            const fd = new FormData();
            fd.append('videoIndex', String(videoIndex));
            if (importTab === 'excel' && sheetFile) {
                fd.append('file', sheetFile);
            } else {
                fd.append('sheetUrl', sheetUrl.trim());
            }

            const res = await fetch(`${API_URL}/api/courses/${nodeId}/import-study-sheet`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: fd,
            });
            const data = await res.json();
            if (data.success) {
                const s = data.summary || {};
                setImportMsg(
                    `Imported ${s.sections || 0} sections, ${s.mcqs || 0} MCQs, ${s.mains || 0} Mains, ${s.pyqs || 0} PYQs, ${s.flashcards || 0} Flashcards!`
                );
                onImportedReload();
                setTimeout(() => {
                    setShowImportModal(false);
                    setImportMsg('');
                    setSheetFile(null);
                }, 1600);
            } else {
                setImportErr(data.message || 'Import failed');
            }
        } catch {
            setImportErr('Network error while importing study book');
        } finally {
            setImporting(false);
        }
    };

    return (
        <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/40 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h4 className="font-bold text-gray-900 text-xs flex items-center gap-2">
                        📘 Study Mode Book Content (Sections, Summary, Recall, PYQs &amp; Cards)
                    </h4>
                    <p className="text-[11px] text-gray-600">
                        {sections.length} Subchapter(s) · {pyqs.length} PYQs · {flashcards.length} Flashcards
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            setImportErr('');
                            setImportMsg('');
                            setShowImportModal(true);
                        }}
                        className="px-2.5 py-1.5 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                    >
                        📥 Import Study Book (Excel / GSheet)
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsExpanded((x) => !x)}
                        className="px-2.5 py-1.5 bg-white border border-teal-300 text-teal-800 rounded-lg text-[11px] font-bold cursor-pointer"
                    >
                        {isExpanded ? 'Hide Editor ▲' : 'Edit Study Sections ▼'}
                    </button>
                </div>
            </div>

            {isExpanded && (
                <div className="bg-white rounded-xl border border-teal-100 p-4 space-y-4">
                    {/* Sub-tabs */}
                    <div className="flex gap-2 border-b border-gray-100 pb-2">
                        {([
                            ['sections', `Subchapters & Notes (${sections.length})`],
                            ['pyqs', `PYQs (${pyqs.length})`],
                            ['cards', `Flashcards (${flashcards.length})`],
                            ['meta', 'Chapter Intro & Hindi'],
                        ] as const).map(([key, label]) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setActiveSubTab(key)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                                    activeSubTab === key
                                        ? 'bg-[#1E3A5F] text-white'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    {activeSubTab === 'meta' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Chapter Label (EN)</label>
                                <input
                                    type="text"
                                    value={video.chapterKickEn || ''}
                                    onChange={(e) => onUpdateField('chapterKickEn', e.target.value)}
                                    placeholder="e.g. Chapter 3"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Chapter Label (HI)</label>
                                <input
                                    type="text"
                                    value={video.chapterKickHi || ''}
                                    onChange={(e) => onUpdateField('chapterKickHi', e.target.value)}
                                    placeholder="e.g. अध्याय 3"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Intro Paragraph (EN HTML)</label>
                                <textarea
                                    rows={3}
                                    value={video.introHtmlEn || ''}
                                    onChange={(e) => onUpdateField('introHtmlEn', e.target.value)}
                                    placeholder="<p>Chapter overview...</p>"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-mono"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Intro Paragraph (HI HTML)</label>
                                <textarea
                                    rows={3}
                                    value={video.introHtmlHi || ''}
                                    onChange={(e) => onUpdateField('introHtmlHi', e.target.value)}
                                    placeholder="<p>अध्याय परिचय...</p>"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-mono"
                                />
                            </div>
                        </div>
                    )}

                    {activeSubTab === 'sections' && (
                        <div className="space-y-4">
                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={handleAddSection}
                                    className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold cursor-pointer"
                                >
                                    + Add Subchapter
                                </button>
                            </div>

                            {sections.map((sec, sIdx) => (
                                <div key={sIdx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-bold text-[#1E3A5F]">
                                            Subchapter #{sIdx + 1} (ID: {sec.sectionId})
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => removeSection(sIdx)}
                                            className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                                        >
                                            Remove
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                        <input
                                            type="text"
                                            value={sec.titleEn}
                                            onChange={(e) => updateSection(sIdx, { titleEn: e.target.value })}
                                            placeholder="Full Title EN (e.g. 3.1 Origins)"
                                            className="px-2.5 py-1.5 border border-gray-300 rounded text-xs bg-white"
                                        />
                                        <input
                                            type="text"
                                            value={sec.shortTitleEn}
                                            onChange={(e) => updateSection(sIdx, { shortTitleEn: e.target.value })}
                                            placeholder="Short Chip EN (e.g. 3.1 Origins)"
                                            className="px-2.5 py-1.5 border border-gray-300 rounded text-xs bg-white"
                                        />
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-[11px] font-semibold text-gray-600">Timestamp (sec):</span>
                                            <input
                                                type="number"
                                                min={0}
                                                value={sec.timestampSeconds || 0}
                                                onChange={(e) => updateSection(sIdx, { timestampSeconds: Number(e.target.value) || 0 })}
                                                className="w-24 px-2 py-1.5 border border-gray-300 rounded text-xs bg-white"
                                            />
                                        </div>
                                    </div>

                                    {/* Blocks inside section */}
                                    <div className="space-y-2 pl-2 border-l-2 border-teal-300">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[11px] font-bold text-gray-700">Content Blocks ({sec.blocks?.length || 0})</span>
                                            <button
                                                type="button"
                                                onClick={() => addBlock(sIdx)}
                                                className="px-2 py-1 bg-white border border-gray-300 rounded text-[11px] font-semibold cursor-pointer"
                                            >
                                                + Add Block
                                            </button>
                                        </div>
                                        {(sec.blocks || []).map((blk, bIdx) => (
                                            <div key={bIdx} className="p-2 bg-white border border-gray-200 rounded-lg space-y-1.5">
                                                <div className="flex items-center gap-2">
                                                    <input
                                                        type="text"
                                                        value={blk.blockId}
                                                        onChange={(e) => updateBlock(sIdx, bIdx, { blockId: e.target.value })}
                                                        placeholder="Block ID"
                                                        className="w-28 px-2 py-1 border border-gray-200 rounded text-[11px] font-mono"
                                                    />
                                                    <select
                                                        value={blk.type}
                                                        onChange={(e) => updateBlock(sIdx, bIdx, { type: e.target.value as StudyBlock['type'] })}
                                                        className="px-2 py-1 border border-gray-200 rounded text-[11px]"
                                                    >
                                                        <option value="paragraph">Paragraph</option>
                                                        <option value="heading3">Subheading (H3)</option>
                                                        <option value="list">Bullet List</option>
                                                        <option value="ordered_list">Numbered List</option>
                                                        <option value="box">Callout Box</option>
                                                        <option value="grid2">2-Col Grid</option>
                                                        <option value="html">Raw HTML</option>
                                                    </select>
                                                    <div className="flex-1" />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeBlock(sIdx, bIdx)}
                                                        className="text-red-500 text-xs font-bold cursor-pointer"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                                <textarea
                                                    rows={2}
                                                    value={blk.htmlEn}
                                                    onChange={(e) => updateBlock(sIdx, bIdx, { htmlEn: e.target.value })}
                                                    placeholder="English HTML content (e.g. <p>...</p>)"
                                                    className="w-full px-2 py-1 border border-gray-200 rounded text-xs font-mono"
                                                />
                                            </div>
                                        ))}
                                    </div>

                                    {/* Summary & Recall quick inputs */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-[11px] font-semibold text-gray-600 mb-1">Summary Bullets (1 per line)</label>
                                            <textarea
                                                rows={2}
                                                value={(sec.summaryBullets || []).join('\n')}
                                                onChange={(e) =>
                                                    updateSection(sIdx, {
                                                        summaryBullets: e.target.value.split('\n').filter((l) => l.trim() !== ''),
                                                    })
                                                }
                                                className="w-full px-2 py-1 border border-gray-300 rounded text-xs bg-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                                                Recall Blanks (use [[answer]] syntax, 1 per line)
                                            </label>
                                            <textarea
                                                rows={2}
                                                value={(sec.recallPrompts || []).join('\n')}
                                                onChange={(e) =>
                                                    updateSection(sIdx, {
                                                        recallPrompts: e.target.value.split('\n').filter((l) => l.trim() !== ''),
                                                    })
                                                }
                                                placeholder="The uprising began in [[1967]] at [[Naxalbari]]."
                                                className="w-full px-2 py-1 border border-gray-300 rounded text-xs bg-white"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeSubTab === 'pyqs' && (
                        <div className="space-y-3">
                            <button
                                type="button"
                                onClick={() =>
                                    onUpdateField('pyqs', [
                                        ...pyqs,
                                        { id: `pyq_${Date.now()}`, sectionIndex: 0, year: '2022', question: '', outline: [] },
                                    ])
                                }
                                className="px-3 py-1.5 bg-teal-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                            >
                                + Add PYQ
                            </button>
                            {pyqs.map((p, i) => (
                                <div key={i} className="p-3 border border-gray-200 rounded-lg space-y-2">
                                    <div className="flex gap-2 items-center">
                                        <input
                                            type="text"
                                            value={p.year}
                                            onChange={(e) => {
                                                const next = [...pyqs];
                                                next[i] = { ...p, year: e.target.value };
                                                onUpdateField('pyqs', next);
                                            }}
                                            placeholder="Year"
                                            className="w-20 px-2 py-1 border rounded text-xs"
                                        />
                                        <input
                                            type="number"
                                            min={0}
                                            value={p.sectionIndex}
                                            onChange={(e) => {
                                                const next = [...pyqs];
                                                next[i] = { ...p, sectionIndex: Number(e.target.value) || 0 };
                                                onUpdateField('pyqs', next);
                                            }}
                                            placeholder="Sec #"
                                            className="w-20 px-2 py-1 border rounded text-xs"
                                        />
                                        <div className="flex-1" />
                                        <button
                                            type="button"
                                            onClick={() => onUpdateField('pyqs', pyqs.filter((_, idx) => idx !== i))}
                                            className="text-red-600 text-xs font-bold cursor-pointer"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                    <textarea
                                        rows={2}
                                        value={p.question}
                                        onChange={(e) => {
                                            const next = [...pyqs];
                                            next[i] = { ...p, question: e.target.value };
                                            onUpdateField('pyqs', next);
                                        }}
                                        placeholder="PYQ Question..."
                                        className="w-full px-2 py-1 border rounded text-xs"
                                    />
                                    <textarea
                                        rows={2}
                                        value={(p.outline || []).join('\n')}
                                        onChange={(e) => {
                                            const next = [...pyqs];
                                            next[i] = { ...p, outline: e.target.value.split('\n').filter(Boolean) };
                                            onUpdateField('pyqs', next);
                                        }}
                                        placeholder="Answer outline points (1 per line)"
                                        className="w-full px-2 py-1 border rounded text-xs"
                                    />
                                </div>
                            ))}
                        </div>
                    )}

                    {activeSubTab === 'cards' && (
                        <div className="space-y-3">
                            <button
                                type="button"
                                onClick={() =>
                                    onUpdateField('flashcards', [
                                        ...flashcards,
                                        { id: `card_${Date.now()}`, sectionIndex: 0, front: '', back: '' },
                                    ])
                                }
                                className="px-3 py-1.5 bg-teal-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                            >
                                + Add Flashcard
                            </button>
                            {flashcards.map((c, i) => (
                                <div key={i} className="p-3 border border-gray-200 rounded-lg space-y-2">
                                    <div className="flex gap-2 items-center">
                                        <span className="text-xs font-bold">Sec Index:</span>
                                        <input
                                            type="number"
                                            min={0}
                                            value={c.sectionIndex}
                                            onChange={(e) => {
                                                const next = [...flashcards];
                                                next[i] = { ...c, sectionIndex: Number(e.target.value) || 0 };
                                                onUpdateField('flashcards', next);
                                            }}
                                            className="w-20 px-2 py-1 border rounded text-xs"
                                        />
                                        <div className="flex-1" />
                                        <button
                                            type="button"
                                            onClick={() => onUpdateField('flashcards', flashcards.filter((_, idx) => idx !== i))}
                                            className="text-red-600 text-xs font-bold cursor-pointer"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            type="text"
                                            value={c.front}
                                            onChange={(e) => {
                                                const next = [...flashcards];
                                                next[i] = { ...c, front: e.target.value };
                                                onUpdateField('flashcards', next);
                                            }}
                                            placeholder="Card Front (Question)"
                                            className="px-2 py-1.5 border rounded text-xs"
                                        />
                                        <input
                                            type="text"
                                            value={c.back}
                                            onChange={(e) => {
                                                const next = [...flashcards];
                                                next[i] = { ...c, back: e.target.value };
                                                onUpdateField('flashcards', next);
                                            }}
                                            placeholder="Card Back (Answer)"
                                            className="px-2 py-1.5 border rounded text-xs"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Import Modal */}
            {showImportModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl space-y-4">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                            <div>
                                <h3 className="text-base font-bold text-gray-900">📘 Import Study Book</h3>
                                <p className="text-xs text-gray-500">
                                    Import Chapters, Blocks, MCQs, Mains, Summary, Recall, PYQs &amp; Cards.
                                </p>
                            </div>
                            <button type="button" onClick={() => setShowImportModal(false)} className="text-lg font-bold text-gray-400">×</button>
                        </div>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setImportTab('excel')}
                                className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                                    importTab === 'excel' ? 'bg-[#1E3A5F] text-white' : 'bg-slate-100 text-slate-700'
                                }`}
                            >
                                Upload Excel (.xlsx)
                            </button>
                            <button
                                type="button"
                                onClick={() => setImportTab('gsheet')}
                                className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                                    importTab === 'gsheet' ? 'bg-[#1E3A5F] text-white' : 'bg-slate-100 text-slate-700'
                                }`}
                            >
                                Google Sheet URL
                            </button>
                        </div>

                        <form onSubmit={handleImportSubmit} className="space-y-4">
                            {importTab === 'excel' ? (
                                <input
                                    type="file"
                                    accept=".xlsx,.xls"
                                    onChange={(e) => setSheetFile(e.target.files?.[0] || null)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-slate-50"
                                />
                            ) : (
                                <input
                                    type="url"
                                    value={sheetUrl}
                                    onChange={(e) => setSheetUrl(e.target.value)}
                                    placeholder="https://docs.google.com/spreadsheets/d/..."
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                                />
                            )}

                            <div className="p-2.5 bg-teal-50 border border-teal-200 rounded-lg text-[11px] text-teal-900 leading-relaxed">
                                <strong>Supported Sheet Tabs:</strong> Chapters, Blocks, MCQs, Mains, Summary, Recall, PYQs, Cards, Media
                            </div>

                            {importErr && <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded-lg">{importErr}</div>}
                            {importMsg && <div className="p-2.5 bg-emerald-50 text-emerald-700 text-xs rounded-lg">{importMsg}</div>}

                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    disabled={importing}
                                    className="flex-1 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-sm font-bold disabled:opacity-50 cursor-pointer"
                                >
                                    {importing ? 'Importing...' : 'Import Study Content'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowImportModal(false)}
                                    className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold cursor-pointer"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
