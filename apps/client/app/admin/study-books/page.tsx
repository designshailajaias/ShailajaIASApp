'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '../AuthContext';
import IconPicker from '@/components/admin/IconPicker';
import UniformIcon from '@/components/icons/UniformIcon';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

type ModuleType = 'course' | 'ca_magazine' | 'resource';

interface ValidationIssue {
    tab: string;
    row: number | string;
    column: string;
    reason: string;
}

interface StudyBookRow {
    _id: string;
    bookId: string;
    stage: 'draft' | 'published';
    bookType: 'textbook' | 'ca_prelims' | 'ca_mains';
    moduleType: ModuleType;
    title: string;
    subtitle?: string;
    category?: string;
    gsPaper?: string;
    subject?: string;
    iconKey?: string;
    version: number;
    isPublished?: boolean;
    publishedAt?: string;
    updatedAt?: string;
    chapterCount?: number;
    totalDurationSeconds?: number;
}

const MODULE_LABELS: Record<ModuleType, string> = {
    course: 'Video Course',
    ca_magazine: 'Current Affairs',
    resource: 'Free Resource',
};

const BOOK_TYPE_LABELS: Record<string, string> = {
    textbook: 'Textbook / Video Course',
    ca_prelims: 'CA Prelims Topics',
    ca_mains: 'CA Mains Q&A',
};

function formatDuration(secs?: number): string {
    if (!secs || secs <= 0) return 'Reading mode';
    const h = Math.floor(secs / 3600);
    const m = Math.round((secs % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m} min`;
}

export default function AdminStudyBooksPage() {
    const { token } = useAuth();
    const [books, setBooks] = useState<StudyBookRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterModule, setFilterModule] = useState<'all' | ModuleType>('all');

    // Upload / Import form state
    const [sourceMode, setSourceMode] = useState<'excel' | 'gsheet'>('excel');
    const [workbookFile, setWorkbookFile] = useState<File | null>(null);
    const [mediaZipFile, setMediaZipFile] = useState<File | null>(null);
    const [sheetUrl, setSheetUrl] = useState('');
    const [moduleType, setModuleType] = useState<ModuleType>('course');
    const [uploadScope, setUploadScope] = useState<'book' | 'chapter'>('book');
    const [category, setCategory] = useState('');
    const [gsPaper, setGsPaper] = useState('');
    const [subject, setSubject] = useState('');
    const [subtitle, setSubtitle] = useState('');
    const [iconKey, setIconKey] = useState('video-courses');

    const [importing, setImporting] = useState(false);
    const [importErrors, setImportErrors] = useState<ValidationIssue[]>([]);
    const [importWarnings, setImportWarnings] = useState<string[]>([]);
    const [statusBanner, setStatusBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

    // Edit metadata modal
    const [editingBook, setEditingBook] = useState<StudyBookRow | null>(null);
    const [editPatch, setEditPatch] = useState<{
        moduleType: ModuleType;
        category: string;
        gsPaper: string;
        subject: string;
        subtitle: string;
        iconKey: string;
    }>({
        moduleType: 'course',
        category: '',
        gsPaper: '',
        subject: '',
        subtitle: '',
        iconKey: 'video-courses',
    });
    const [savingMeta, setSavingMeta] = useState(false);
    const [publishingId, setPublishingId] = useState<string | null>(null);

    const fetchBooks = useCallback(async () => {
        if (!token) return;
        setLoading(true);
        try {
            const q = filterModule === 'all' ? 'includeDrafts=true' : `moduleType=${filterModule}&includeDrafts=true`;
            const res = await fetch(`${API_URL}/api/study-books?${q}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (data.success && Array.isArray(data.data)) {
                // Group by bookId, preferring draft row for latest state while tracking whether a published version exists
                const byBook = new Map<string, { draft?: StudyBookRow; published?: StudyBookRow }>();
                for (const row of data.data as StudyBookRow[]) {
                    const entry = byBook.get(row.bookId) || {};
                    if (row.stage === 'draft') entry.draft = row;
                    else entry.published = row;
                    byBook.set(row.bookId, entry);
                }
                const merged: StudyBookRow[] = [];
                byBook.forEach(({ draft, published }) => {
                    const base = draft || published;
                    if (!base) return;
                    merged.push({
                        ...base,
                        isPublished: Boolean(published),
                        publishedAt: published?.publishedAt || base.publishedAt,
                    });
                });
                setBooks(merged);
            }
        } catch {
            setStatusBanner({ type: 'err', text: 'Failed to load study books' });
        } finally {
            setLoading(false);
        }
    }, [token, filterModule]);

    useEffect(() => {
        fetchBooks();
    }, [fetchBooks]);

    const handleImport = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) return;
        if (sourceMode === 'excel' && !workbookFile) {
            setStatusBanner({ type: 'err', text: 'Please select a .xlsx workbook file to upload.' });
            return;
        }
        if (sourceMode === 'gsheet' && !sheetUrl.trim()) {
            setStatusBanner({ type: 'err', text: 'Please paste a Google Sheet URL.' });
            return;
        }

        setImporting(true);
        setImportErrors([]);
        setImportWarnings([]);
        setStatusBanner(null);

        try {
            const fd = new FormData();
            if (sourceMode === 'excel' && workbookFile) {
                fd.append('workbook', workbookFile);
                if (mediaZipFile) fd.append('mediaZip', mediaZipFile);
            } else {
                fd.append('sheetUrl', sheetUrl.trim());
            }
            fd.append('moduleType', moduleType);
            fd.append('uploadScope', uploadScope);
            if (category.trim()) fd.append('category', category.trim());
            if (gsPaper.trim()) fd.append('gsPaper', gsPaper.trim());
            if (subject.trim()) fd.append('subject', subject.trim());
            if (subtitle.trim()) fd.append('subtitle', subtitle.trim());
            if (iconKey.trim()) fd.append('iconKey', iconKey.trim());

            const res = await fetch(`${API_URL}/api/study-books/import`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: fd,
            });
            const data = await res.json();

            if (!res.ok || !data.success) {
                setImportErrors(Array.isArray(data.errors) ? data.errors : []);
                setImportWarnings(Array.isArray(data.warnings) ? data.warnings : []);
                setStatusBanner({
                    type: 'err',
                    text: data.message || 'Workbook validation failed — fix the rows below and re-upload.',
                });
                return;
            }

            setImportWarnings(Array.isArray(data.data?.warnings) ? data.data.warnings : []);
            const c = data.data?.counts;
            setStatusBanner({
                type: 'ok',
                text: `Imported draft (${c?.books || 1} book, ${c?.chapters || 0} chapters, ${c?.blocks || 0} blocks, ${c?.practice || 0} practice items). Preview it before publishing!`,
            });
            setWorkbookFile(null);
            setMediaZipFile(null);
            await fetchBooks();
        } catch {
            setStatusBanner({ type: 'err', text: 'Network error while importing workbook' });
        } finally {
            setImporting(false);
        }
    };

    const handlePublish = async (bookId: string) => {
        if (!token) return;
        setPublishingId(bookId);
        setStatusBanner(null);
        try {
            const res = await fetch(`${API_URL}/api/study-books/${encodeURIComponent(bookId)}/publish`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (data.success) {
                setStatusBanner({ type: 'ok', text: `Published "${bookId}" live to students.` });
                await fetchBooks();
            } else {
                setStatusBanner({ type: 'err', text: data.message || 'Publish failed' });
            }
        } catch {
            setStatusBanner({ type: 'err', text: 'Network error while publishing' });
        } finally {
            setPublishingId(null);
        }
    };

    const openEditModal = (b: StudyBookRow) => {
        setEditingBook(b);
        setEditPatch({
            moduleType: b.moduleType || 'course',
            category: b.category || '',
            gsPaper: b.gsPaper || '',
            subject: b.subject || '',
            subtitle: b.subtitle || '',
            iconKey: b.iconKey || 'video-courses',
        });
    };

    const handleSaveMeta = async () => {
        if (!editingBook || !token) return;
        setSavingMeta(true);
        try {
            const res = await fetch(`${API_URL}/api/study-books/${encodeURIComponent(editingBook.bookId)}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(editPatch),
            });
            const data = await res.json();
            if (data.success) {
                setEditingBook(null);
                setStatusBanner({ type: 'ok', text: 'Updated study book metadata.' });
                await fetchBooks();
            } else {
                setStatusBanner({ type: 'err', text: data.message || 'Update failed' });
            }
        } catch {
            setStatusBanner({ type: 'err', text: 'Network error updating metadata' });
        } finally {
            setSavingMeta(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#163C68]">Study Mode Content Desk</h1>
                    <p className="text-sm text-gray-600 mt-0.5">
                        Import and publish Study Mode workbooks for Video Courses, Current Affairs Magazines & Videos, and Free Resources. (Toppers&apos; Copies stay on the PDF uploader under Resources.)
                    </p>
                </div>
            </div>

            {statusBanner && (
                <div
                    className={`rounded-xl px-4 py-3 text-sm font-medium border ${
                        statusBanner.type === 'ok'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-red-50 border-red-200 text-red-800'
                    }`}
                >
                    {statusBanner.text}
                </div>
            )}

            {/* Import Card */}
            <form
                onSubmit={handleImport}
                className="bg-white rounded-2xl border border-[#E5E7EB] p-5 md:p-6 shadow-sm space-y-5"
            >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
                    <div>
                        <h2 className="text-base font-bold text-[#163C68]">Upload Study-Mode Workbook (Draft Stage)</h2>
                        <p className="text-xs text-gray-500">
                            Supports Textbook / Video Course, CA Prelims Topics, and CA Mains Q&amp;A schemas. Imports go to Draft first for previewing.
                        </p>
                    </div>
                    <div className="inline-flex rounded-lg border border-gray-200 p-0.5 bg-[#FAFAF8]">
                        <button
                            type="button"
                            onClick={() => setSourceMode('excel')}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                                sourceMode === 'excel' ? 'bg-[#163C68] text-white' : 'text-gray-600'
                            }`}
                        >
                            .xlsx + Media Zip
                        </button>
                        <button
                            type="button"
                            onClick={() => setSourceMode('gsheet')}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                                sourceMode === 'gsheet' ? 'bg-[#163C68] text-white' : 'text-gray-600'
                            }`}
                        >
                            Google Sheet Link
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Target Module *</label>
                        <select
                            value={moduleType}
                            onChange={(e) => {
                                const next = e.target.value as ModuleType;
                                setModuleType(next);
                                if (next === 'ca_magazine') setIconKey('ca-magazines');
                                else if (next === 'resource') setIconKey('res-books');
                                else setIconKey('video-courses');
                            }}
                            className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm bg-white"
                        >
                            <option value="course">Video Courses (Foundation / Revision / Marathon)</option>
                            <option value="ca_magazine">Current Affairs (Magazines / CA Video / BtP)</option>
                            <option value="resource">Resources (Books / Class Notes / PYQs)</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Upload Scope</label>
                        <select
                            value={uploadScope}
                            onChange={(e) => setUploadScope(e.target.value as 'book' | 'chapter')}
                            className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm bg-white"
                        >
                            <option value="book">Full Book (soft-delete removed chapters)</option>
                            <option value="chapter">Single Chapter Update (preserve sibling chapters)</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Category / Sub-section</label>
                        <input
                            type="text"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            placeholder={
                                moduleType === 'course'
                                    ? 'foundation | revision | prelims-marathon | mains-marathon | essay'
                                    : moduleType === 'ca_magazine'
                                    ? 'magazine | ca-video | between-the-pages'
                                    : 'books | notes | pyqs'
                            }
                            className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Subject</label>
                        <input
                            type="text"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            placeholder="e.g., Indian Polity, Economy, Monthly CA"
                            className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">GS Paper</label>
                        <input
                            type="text"
                            value={gsPaper}
                            onChange={(e) => setGsPaper(e.target.value)}
                            placeholder="GS-I | GS-II | GS-III | GS-IV | Essay | Prelims"
                            className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Card Subtitle</label>
                        <input
                            type="text"
                            value={subtitle}
                            onChange={(e) => setSubtitle(e.target.value)}
                            placeholder="Optional short tagline shown on cards"
                            className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm"
                        />
                    </div>
                </div>

                {sourceMode === 'excel' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Workbook (.xlsx) *</label>
                            <input
                                type="file"
                                accept=".xlsx,.xls"
                                onChange={(e) => setWorkbookFile(e.target.files?.[0] || null)}
                                className="w-full text-sm file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#163C68]/10 file:text-[#163C68] file:font-semibold"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                                Media Bundle (.zip, optional — supplements Drive links)
                            </label>
                            <input
                                type="file"
                                accept=".zip"
                                onChange={(e) => setMediaZipFile(e.target.files?.[0] || null)}
                                className="w-full text-sm file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#D29713]/15 file:text-[#92400E] file:font-semibold"
                            />
                        </div>
                    </div>
                ) : (
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Google Sheet URL (must be shared so Anyone with the link can view) *
                        </label>
                        <input
                            type="url"
                            value={sheetUrl}
                            onChange={(e) => setSheetUrl(e.target.value)}
                            placeholder="https://docs.google.com/spreadsheets/d/..."
                            className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm"
                        />
                    </div>
                )}

                <div className="flex flex-wrap items-end justify-between gap-4 pt-2 border-t border-gray-100">
                    <div className="flex-1 min-w-[260px]">
                        <IconPicker
                            value={iconKey}
                            onChange={setIconKey}
                            token={token}
                            allowUpload
                            label="Uniform Blue & Gold Icon"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={importing}
                        className="h-10 px-5 rounded-xl bg-[#163C68] text-white text-sm font-semibold hover:bg-[#122f52] disabled:opacity-50 cursor-pointer"
                    >
                        {importing ? 'Validating & Importing Draft...' : 'Validate & Import Draft'}
                    </button>
                </div>
            </form>

            {/* Validation Errors */}
            {importErrors.length > 0 && (
                <div className="bg-white rounded-2xl border border-red-200 p-5 shadow-sm">
                    <h3 className="text-sm font-bold text-red-700 mb-3">
                        Workbook Validation Errors ({importErrors.length})
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left border-collapse">
                            <thead>
                                <tr className="bg-red-50 text-red-800 border-b border-red-200">
                                    <th className="py-2 px-3">Tab</th>
                                    <th className="py-2 px-3">Row</th>
                                    <th className="py-2 px-3">Column</th>
                                    <th className="py-2 px-3">Issue</th>
                                </tr>
                            </thead>
                            <tbody>
                                {importErrors.map((err, i) => (
                                    <tr key={i} className="border-b border-red-100">
                                        <td className="py-2 px-3 font-mono font-semibold">{err.tab}</td>
                                        <td className="py-2 px-3 font-mono">{err.row}</td>
                                        <td className="py-2 px-3 font-mono">{err.column}</td>
                                        <td className="py-2 px-3 text-red-700">{err.reason}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Media / Parse Warnings */}
            {importWarnings.length > 0 && (
                <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4 text-xs text-amber-900 space-y-1">
                    <div className="font-bold">Warnings ({importWarnings.length})</div>
                    {importWarnings.map((w, i) => (
                        <div key={i}>• {w}</div>
                    ))}
                </div>
            )}

            {/* Books Table / List */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-base font-bold text-[#163C68]">Imported Study Books</h2>
                    <div className="flex flex-wrap gap-1.5">
                        {(['all', 'course', 'ca_magazine', 'resource'] as const).map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => setFilterModule(tab)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                                    filterModule === tab
                                        ? 'bg-[#163C68] text-white'
                                        : 'bg-[#FAFAF8] text-gray-600 border border-gray-200'
                                }`}
                            >
                                {tab === 'all' ? 'All Modules' : MODULE_LABELS[tab]}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="py-10 text-center text-sm text-gray-500">Loading study books...</div>
                ) : books.length === 0 ? (
                    <div className="py-10 text-center text-sm text-gray-500 border border-dashed border-gray-200 rounded-xl">
                        No study books imported yet. Upload a workbook above to create your first Draft.
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {books.map((book) => (
                            <div
                                key={book.bookId}
                                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                            >
                                <div className="flex items-start gap-3.5 min-w-0">
                                    <div className="w-11 h-11 rounded-xl bg-[#FAFAF8] border border-gray-200 flex items-center justify-center flex-none">
                                        <UniformIcon iconKey={book.iconKey || 'video-courses'} size={24} />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-bold text-[#163C68] text-sm truncate">
                                                {book.title}
                                            </span>
                                            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                                                {book.bookId}
                                            </span>
                                            <span
                                                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                                    book.isPublished
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                                                }`}
                                            >
                                                {book.isPublished ? `Published · v${book.version}` : 'Draft only'}
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-gray-500">
                                            <span className="font-semibold text-gray-700">
                                                {MODULE_LABELS[book.moduleType]}
                                            </span>
                                            <span>·</span>
                                            <span>{BOOK_TYPE_LABELS[book.bookType] || book.bookType}</span>
                                            {book.category && (
                                                <>
                                                    <span>·</span>
                                                    <span>{book.category}</span>
                                                </>
                                            )}
                                            {book.subject && (
                                                <>
                                                    <span>·</span>
                                                    <span>{book.subject}</span>
                                                </>
                                            )}
                                            <span>·</span>
                                            <span>{book.chapterCount ?? 0} chapters</span>
                                            <span>·</span>
                                            <span>{formatDuration(book.totalDurationSeconds)}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 flex-none">
                                    <Link
                                        href={`/study/${encodeURIComponent(book.bookId)}?preview=draft`}
                                        className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-[#163C68] hover:bg-gray-50 no-underline"
                                    >
                                        Preview Draft
                                    </Link>
                                    {book.isPublished && (
                                        <Link
                                            href={`/study/${encodeURIComponent(book.bookId)}`}
                                            className="px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/50 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 no-underline"
                                        >
                                            Open Live
                                        </Link>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => openEditModal(book)}
                                        className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                                    >
                                        Edit Meta
                                    </button>
                                    <button
                                        type="button"
                                        disabled={publishingId === book.bookId}
                                        onClick={() => handlePublish(book.bookId)}
                                        className="px-3.5 py-1.5 rounded-lg bg-[#D29713] text-white text-xs font-semibold hover:bg-[#b8820f] disabled:opacity-50 cursor-pointer"
                                    >
                                        {publishingId === book.bookId ? 'Publishing...' : 'Publish Live'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Edit Metadata Modal */}
            {editingBook && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-bold text-[#163C68]">
                                Edit Study Book Metadata · {editingBook.title}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setEditingBook(null)}
                                className="text-gray-400 hover:text-gray-600 text-lg cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Module Type</label>
                                <select
                                    value={editPatch.moduleType}
                                    onChange={(e) =>
                                        setEditPatch((p) => ({ ...p, moduleType: e.target.value as ModuleType }))
                                    }
                                    className="w-full h-9 px-2.5 rounded-lg border border-gray-200 text-sm bg-white"
                                >
                                    <option value="course">Video Course</option>
                                    <option value="ca_magazine">Current Affairs</option>
                                    <option value="resource">Free Resource</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Category</label>
                                <input
                                    type="text"
                                    value={editPatch.category}
                                    onChange={(e) => setEditPatch((p) => ({ ...p, category: e.target.value }))}
                                    className="w-full h-9 px-2.5 rounded-lg border border-gray-200 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Subject</label>
                                <input
                                    type="text"
                                    value={editPatch.subject}
                                    onChange={(e) => setEditPatch((p) => ({ ...p, subject: e.target.value }))}
                                    className="w-full h-9 px-2.5 rounded-lg border border-gray-200 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">GS Paper</label>
                                <input
                                    type="text"
                                    value={editPatch.gsPaper}
                                    onChange={(e) => setEditPatch((p) => ({ ...p, gsPaper: e.target.value }))}
                                    className="w-full h-9 px-2.5 rounded-lg border border-gray-200 text-sm"
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Subtitle</label>
                                <input
                                    type="text"
                                    value={editPatch.subtitle}
                                    onChange={(e) => setEditPatch((p) => ({ ...p, subtitle: e.target.value }))}
                                    className="w-full h-9 px-2.5 rounded-lg border border-gray-200 text-sm"
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <IconPicker
                                    value={editPatch.iconKey}
                                    onChange={(iconKey) => setEditPatch((p) => ({ ...p, iconKey }))}
                                    token={token}
                                    label="Uniform Icon"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setEditingBook(null)}
                                className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={savingMeta}
                                onClick={handleSaveMeta}
                                className="px-4 py-2 rounded-lg bg-[#163C68] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
                            >
                                {savingMeta ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
