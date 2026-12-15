import * as XLSX from 'xlsx';
import { extractSpreadsheetId } from './sheetQueryService.js';
import type {
    StudyBookType,
    StudyBlockKind,
    StudyPracticeKind,
    StudyMediaKind,
} from '../models/StudyBook.js';

export interface ValidationIssue {
    tab: string;
    row: number;
    column: string;
    reason: string;
}

export interface ParsedBookRow {
    bookId: string;
    bookType: StudyBookType;
    title: string;
    edition: string;
    language: string;
    deskStatus: string;
}

export interface ParsedChapterRow {
    chapterId: string;
    bookId: string;
    order: number;
    title: string;
    youtubeUrl: string;
    videoDuration: string;
    durationSeconds: number;
}

export interface ParsedSubchapterRow {
    subchapterId: string;
    chapterId: string;
    bookId: string;
    order: number;
    title: string;
    videoStart: string;
    videoStartSeconds: number;
    question: string;
    gsPaper: string;
    tags: string[];
}

export interface ParsedTopicRow {
    topicId: string;
    month: string;
    subject: string;
    category: string;
    title: string;
    source: string;
    sourceUrl: string;
    inNews: string;
    pyqScore: number;
    thumbnailMediaId: string;
    status: string;
}

export interface ParsedPlacementRow {
    bookId: string;
    chapterId: string;
    order: number;
    topicId: string;
    videoStart: string;
    videoStartSeconds: number;
}

export interface ParsedBlockRow {
    blockId: string;
    parentId: string;
    order: number;
    type: StudyBlockKind;
    text: string;
    html: string;
    mediaId: string;
    caption: string;
    videoStart: string;
    videoStartSeconds?: number;
    version: number;
    updatedOn: string;
}

export interface ParsedPracticeRow {
    questionId: string;
    parentId: string;
    kind: StudyPracticeKind;
    year: string;
    question: string;
    statements: string[];
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    answer: string;
    explanation: string;
    showInNotes: boolean;
    order: number;
}

export interface ParsedMediaRow {
    mediaId: string;
    fileName: string;
    driveFileId: string;
    kind: StudyMediaKind;
    altText: string;
}

export interface ParsedStudyWorkbook {
    books: ParsedBookRow[];
    chapters: ParsedChapterRow[];
    subchapters: ParsedSubchapterRow[];
    topics: ParsedTopicRow[];
    placements: ParsedPlacementRow[];
    blocks: ParsedBlockRow[];
    practice: ParsedPracticeRow[];
    media: ParsedMediaRow[];
    errors: ValidationIssue[];
    warnings: string[];
}

const VALID_BOOK_TYPES = new Set<StudyBookType>(['textbook', 'ca_prelims', 'ca_mains']);
const VALID_BLOCK_TYPES = new Set<StudyBlockKind>([
    'heading',
    'paragraph',
    'bullet',
    'sub_bullet',
    'box',
    'table',
    'image',
    'map',
    'page',
]);
const VALID_PRACTICE_KINDS = new Set<StudyPracticeKind>(['mcq', 'pyq', 'mains']);
const VALID_MEDIA_KINDS = new Set<StudyMediaKind>(['image', 'thumbnail', 'map', 'page']);

export function parseTimestampToSeconds(val: unknown): number {
    if (typeof val === 'number' && !Number.isNaN(val)) return Math.max(0, Math.round(val));
    const s = String(val ?? '').trim();
    if (!s) return 0;
    if (/^\d+$/.test(s)) return parseInt(s, 10);
    const parts = s.split(':').map((p) => parseInt(p, 10));
    if (parts.some(Number.isNaN)) return 0;
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return 0;
}

function escapeHtml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

/**
 * Render inline **bold** and *italic* markup safely into HTML.
 */
export function renderInlineMarkdown(raw: string): string {
    const escaped = escapeHtml(raw);
    return escaped
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>');
}

/**
 * Parse a markdown pipe table into an HTML <table>.
 */
function renderPipeTableHtml(raw: string): string {
    const lines = raw
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
    if (lines.length === 0) return '';

    const parseCells = (line: string) =>
        line
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((c) => c.trim());

    const isSeparatorRow = (cells: string[]) =>
        cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));

    const headerCells = parseCells(lines[0]);
    let bodyStart = 1;
    if (lines.length > 1 && isSeparatorRow(parseCells(lines[1]))) {
        bodyStart = 2;
    }

    const thead = `<thead><tr>${headerCells.map((c) => `<th>${renderInlineMarkdown(c)}</th>`).join('')}</tr></thead>`;
    const bodyRows = lines.slice(bodyStart).map((line) => {
        const cells = parseCells(line);
        return `<tr>${cells.map((c) => `<td>${renderInlineMarkdown(c)}</td>`).join('')}</tr>`;
    });
    const tbody = `<tbody>${bodyRows.join('')}</tbody>`;
    return `<table class="sm-table">${thead}${tbody}</table>`;
}

export function renderBlockToHtml(type: StudyBlockKind, text: string, caption?: string): string {
    const t = (text || '').trim();
    switch (type) {
        case 'heading':
            return `<h3>${renderInlineMarkdown(t)}</h3>`;
        case 'paragraph':
            return `<p>${renderInlineMarkdown(t)}</p>`;
        case 'bullet':
            return `<ul class="sm-ul-sq"><li>${renderInlineMarkdown(t)}</li></ul>`;
        case 'sub_bullet':
            return `<ul class="sm-ul-sub"><li>${renderInlineMarkdown(t)}</li></ul>`;
        case 'box':
            return `<div class="box">${caption ? `<b>${escapeHtml(caption)}</b>` : ''}${renderInlineMarkdown(t)}</div>`;
        case 'table':
            return renderPipeTableHtml(t);
        default:
            return '';
    }
}

function normalizeHeader(h: unknown): string {
    return String(h ?? '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '');
}

function normalizeHeaderNoUnderscore(h: unknown): string {
    return String(h ?? '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
}

interface SheetRows {
    headers: Set<string>;
    rows: { rowNum: number; map: Record<string, string> }[];
}

function parseTabRows(rawRows: unknown[][]): SheetRows {
    const empty: SheetRows = { headers: new Set(), rows: [] };
    if (!rawRows || rawRows.length < 1) return empty;

    // Find first non-empty row as header
    let headerIdx = -1;
    for (let i = 0; i < rawRows.length; i++) {
        if (Array.isArray(rawRows[i]) && rawRows[i].some((c) => String(c ?? '').trim() !== '')) {
            headerIdx = i;
            break;
        }
    }
    if (headerIdx === -1) return empty;

    const rawHeaders = rawRows[headerIdx].map((c) => String(c ?? '').trim());
    const headerKeys = rawHeaders.map((h) => normalizeHeader(h));
    const headerKeysNoUnder = rawHeaders.map((h) => normalizeHeaderNoUnderscore(h));
    const headers = new Set<string>([...headerKeys.filter(Boolean), ...headerKeysNoUnder.filter(Boolean)]);

    const rows: { rowNum: number; map: Record<string, string> }[] = [];
    for (let i = headerIdx + 1; i < rawRows.length; i++) {
        const row = rawRows[i];
        if (!Array.isArray(row) || !row.some((c) => String(c ?? '').trim() !== '')) continue;
        const map: Record<string, string> = {};
        rawHeaders.forEach((_, colIdx) => {
            const k1 = headerKeys[colIdx];
            const k2 = headerKeysNoUnder[colIdx];
            const val = String(row[colIdx] ?? '').trim();
            if (k1) map[k1] = val;
            if (k2 && !map[k2]) map[k2] = val;
        });
        rows.push({ rowNum: i + 1, map });
    }

    return { headers, rows };
}

export function buildWorkbookFromTabs(tabs: Record<string, unknown[][]>): ParsedStudyWorkbook {
    const errors: ValidationIssue[] = [];
    const warnings: string[] = [];

    const findTab = (name: string): { actualName: string; data: SheetRows } => {
        const key = Object.keys(tabs).find((k) => k.trim().toLowerCase() === name.toLowerCase());
        if (!key) return { actualName: name, data: { headers: new Set(), rows: [] } };
        return { actualName: key, data: parseTabRows(tabs[key]) };
    };

    const bookTab = findTab('Book');
    const chaptersTab = findTab('Chapters');
    const subchaptersTab = findTab('Subchapters');
    const topicsTab = findTab('Topics');
    const placementsTab = findTab('Placements');
    const blocksTab = findTab('Blocks');
    const practiceTab = findTab('Practice');
    const mediaTab = findTab('Media');

    const requireColumns = (tabName: string, sheet: SheetRows, cols: string[]) => {
        if (sheet.rows.length === 0 && sheet.headers.size === 0) return;
        for (const col of cols) {
            if (!sheet.headers.has(col) && !sheet.headers.has(col.replace(/_/g, ''))) {
                errors.push({ tab: tabName, row: 1, column: col, reason: `Missing required column "${col}"` });
            }
        }
    };

    if (bookTab.data.rows.length === 0) {
        errors.push({ tab: 'Book', row: 1, column: 'book_id', reason: 'Book tab is missing or has no data rows' });
    }
    requireColumns('Book', bookTab.data, ['book_id', 'book_type', 'title']);
    requireColumns('Chapters', chaptersTab.data, ['chapter_id', 'book_id', 'order', 'title']);
    requireColumns('Blocks', blocksTab.data, ['block_id', 'parent_id', 'order', 'type']);
    requireColumns('Practice', practiceTab.data, ['question_id', 'parent_id', 'kind', 'question']);
    requireColumns('Media', mediaTab.data, ['media_id', 'file_name', 'kind']);

    // 1. Books
    const books: ParsedBookRow[] = [];
    const bookIds = new Set<string>();
    const bookMap = new Map<string, ParsedBookRow>();
    for (const { rowNum, map } of bookTab.data.rows) {
        const bookId = map.book_id || map.bookid || '';
        const rawType = (map.book_type || map.booktype || '').toLowerCase() as StudyBookType;
        const title = map.title || '';
        if (!bookId) errors.push({ tab: 'Book', row: rowNum, column: 'book_id', reason: 'book_id is required' });
        if (!VALID_BOOK_TYPES.has(rawType)) {
            errors.push({
                tab: 'Book',
                row: rowNum,
                column: 'book_type',
                reason: `Invalid book_type "${rawType}". Expected textbook, ca_prelims, or ca_mains`,
            });
        }
        if (!title) errors.push({ tab: 'Book', row: rowNum, column: 'title', reason: 'title is required' });
        if (bookId && bookIds.has(bookId)) {
            errors.push({ tab: 'Book', row: rowNum, column: 'book_id', reason: `Duplicate book_id "${bookId}"` });
        }
        if (bookId) {
            bookIds.add(bookId);
            const rowObj: ParsedBookRow = {
                bookId,
                bookType: VALID_BOOK_TYPES.has(rawType) ? rawType : 'textbook',
                title: title || bookId,
                edition: map.edition || '',
                language: map.language || 'en',
                deskStatus: map.status || 'draft',
            };
            books.push(rowObj);
            bookMap.set(bookId, rowObj);
        }
    }

    const hasCaPrelims = books.some((b) => b.bookType === 'ca_prelims');
    const hasTextbookOrMains = books.some((b) => b.bookType === 'textbook' || b.bookType === 'ca_mains');

    if (hasCaPrelims) {
        if (topicsTab.data.rows.length === 0) {
            errors.push({ tab: 'Topics', row: 1, column: 'topic_id', reason: 'Topics tab is required for ca_prelims' });
        }
        if (placementsTab.data.rows.length === 0) {
            errors.push({ tab: 'Placements', row: 1, column: 'topic_id', reason: 'Placements tab is required for ca_prelims' });
        }
        requireColumns('Topics', topicsTab.data, ['topic_id', 'title']);
        requireColumns('Placements', placementsTab.data, ['book_id', 'chapter_id', 'order', 'topic_id']);
    }
    if (hasTextbookOrMains && subchaptersTab.data.rows.length === 0) {
        errors.push({
            tab: 'Subchapters',
            row: 1,
            column: 'subchapter_id',
            reason: 'Subchapters tab is required for textbook and ca_mains books',
        });
    }

    // 2. Media
    const media: ParsedMediaRow[] = [];
    const mediaIds = new Set<string>();
    for (const { rowNum, map } of mediaTab.data.rows) {
        const mediaId = map.media_id || map.mediaid || '';
        const rawKind = (map.kind || 'image').toLowerCase() as StudyMediaKind;
        if (!mediaId) {
            errors.push({ tab: 'Media', row: rowNum, column: 'media_id', reason: 'media_id is required' });
            continue;
        }
        if (mediaIds.has(mediaId)) {
            errors.push({ tab: 'Media', row: rowNum, column: 'media_id', reason: `Duplicate media_id "${mediaId}"` });
        }
        if (!VALID_MEDIA_KINDS.has(rawKind)) {
            errors.push({
                tab: 'Media',
                row: rowNum,
                column: 'kind',
                reason: `Invalid media kind "${rawKind}". Expected image, thumbnail, map, or page`,
            });
        }
        mediaIds.add(mediaId);
        const driveId = map.drive_file_id || map.drivefileid || '';
        if (/^\(.*\)$/.test(driveId)) {
            warnings.push(`Media "${mediaId}" still has placeholder drive_file_id "${driveId}".`);
        }
        media.push({
            mediaId,
            fileName: map.file_name || map.filename || `${mediaId}.png`,
            driveFileId: driveId,
            kind: VALID_MEDIA_KINDS.has(rawKind) ? rawKind : 'image',
            altText: map.alt_text || map.alttext || '',
        });
    }

    // 3. Chapters
    const chapters: ParsedChapterRow[] = [];
    const chapterIds = new Set<string>();
    const chapterBookMap = new Map<string, string>();
    for (const { rowNum, map } of chaptersTab.data.rows) {
        const chapterId = map.chapter_id || map.chapterid || '';
        const bookId = map.book_id || map.bookid || '';
        if (!chapterId) {
            errors.push({ tab: 'Chapters', row: rowNum, column: 'chapter_id', reason: 'chapter_id is required' });
            continue;
        }
        if (chapterIds.has(chapterId)) {
            errors.push({ tab: 'Chapters', row: rowNum, column: 'chapter_id', reason: `Duplicate chapter_id "${chapterId}"` });
        }
        if (!bookId || !bookIds.has(bookId)) {
            errors.push({
                tab: 'Chapters',
                row: rowNum,
                column: 'book_id',
                reason: `Referenced book_id "${bookId}" does not exist in Book tab`,
            });
        }
        chapterIds.add(chapterId);
        chapterBookMap.set(chapterId, bookId);
        const dur = map.video_duration || map.videoduration || '';
        chapters.push({
            chapterId,
            bookId,
            order: parseInt(map.order || '1', 10) || chapters.length + 1,
            title: map.title || chapterId,
            youtubeUrl: map.youtube_url || map.youtubeurl || '',
            videoDuration: dur,
            durationSeconds: parseTimestampToSeconds(dur),
        });
    }

    // 4. Subchapters
    const subchapters: ParsedSubchapterRow[] = [];
    const validParentIds = new Set<string>();
    const subchapterIds = new Set<string>();
    for (const { rowNum, map } of subchaptersTab.data.rows) {
        const subchapterId = map.subchapter_id || map.subchapterid || '';
        const chapterId = map.chapter_id || map.chapterid || '';
        if (!subchapterId) {
            errors.push({ tab: 'Subchapters', row: rowNum, column: 'subchapter_id', reason: 'subchapter_id is required' });
            continue;
        }
        if (subchapterIds.has(subchapterId)) {
            errors.push({
                tab: 'Subchapters',
                row: rowNum,
                column: 'subchapter_id',
                reason: `Duplicate subchapter_id "${subchapterId}"`,
            });
        }
        if (!chapterId || !chapterIds.has(chapterId)) {
            errors.push({
                tab: 'Subchapters',
                row: rowNum,
                column: 'chapter_id',
                reason: `Referenced chapter_id "${chapterId}" does not exist in Chapters tab`,
            });
        }
        subchapterIds.add(subchapterId);
        validParentIds.add(subchapterId);
        const vs = map.video_start || map.videostart || '00:00';
        const tagsRaw = map.tags || '';
        subchapters.push({
            subchapterId,
            chapterId,
            bookId: chapterBookMap.get(chapterId) || books[0]?.bookId || '',
            order: parseInt(map.order || '1', 10) || subchapters.length + 1,
            title: map.title || subchapterId,
            videoStart: vs,
            videoStartSeconds: parseTimestampToSeconds(vs),
            question: map.question || '',
            gsPaper: map.gs_paper || map.gspaper || '',
            tags: tagsRaw ? tagsRaw.split(/[;,]/).map((t) => t.trim()).filter(Boolean) : [],
        });
    }

    // 5. Topics (ca_prelims)
    const topics: ParsedTopicRow[] = [];
    const topicIds = new Set<string>();
    for (const { rowNum, map } of topicsTab.data.rows) {
        const topicId = map.topic_id || map.topicid || '';
        if (!topicId) {
            errors.push({ tab: 'Topics', row: rowNum, column: 'topic_id', reason: 'topic_id is required' });
            continue;
        }
        if (topicIds.has(topicId)) {
            errors.push({ tab: 'Topics', row: rowNum, column: 'topic_id', reason: `Duplicate topic_id "${topicId}"` });
        }
        const thumbId = map.thumbnail_media_id || map.thumbnailmediaid || '';
        if (thumbId && !mediaIds.has(thumbId)) {
            errors.push({
                tab: 'Topics',
                row: rowNum,
                column: 'thumbnail_media_id',
                reason: `Referenced media_id "${thumbId}" does not exist in Media tab`,
            });
        }
        topicIds.add(topicId);
        validParentIds.add(topicId);
        topics.push({
            topicId,
            month: map.month || '',
            subject: map.subject || '',
            category: map.category || '',
            title: map.title || topicId,
            source: map.source || '',
            sourceUrl: map.source_url || map.sourceurl || '',
            inNews: map.in_news || map.innews || '',
            pyqScore: Math.min(5, Math.max(0, parseInt(map.pyq_score || map.pyqscore || '0', 10) || 0)),
            thumbnailMediaId: thumbId,
            status: map.status || 'final',
        });
    }

    // 6. Placements (ca_prelims)
    const placements: ParsedPlacementRow[] = [];
    for (const { rowNum, map } of placementsTab.data.rows) {
        const bookId = map.book_id || map.bookid || '';
        const chapterId = map.chapter_id || map.chapterid || '';
        const topicId = map.topic_id || map.topicid || '';
        if (!bookId || !bookIds.has(bookId)) {
            errors.push({
                tab: 'Placements',
                row: rowNum,
                column: 'book_id',
                reason: `Referenced book_id "${bookId}" does not exist in Book tab`,
            });
        }
        if (!chapterId || !chapterIds.has(chapterId)) {
            errors.push({
                tab: 'Placements',
                row: rowNum,
                column: 'chapter_id',
                reason: `Referenced chapter_id "${chapterId}" does not exist in Chapters tab`,
            });
        }
        if (!topicId || !topicIds.has(topicId)) {
            errors.push({
                tab: 'Placements',
                row: rowNum,
                column: 'topic_id',
                reason: `Referenced topic_id "${topicId}" does not exist in Topics tab`,
            });
        }
        const vs = map.video_start || map.videostart || '00:00';
        placements.push({
            bookId,
            chapterId,
            order: parseInt(map.order || '1', 10) || placements.length + 1,
            topicId,
            videoStart: vs,
            videoStartSeconds: parseTimestampToSeconds(vs),
        });
    }

    // 7. Blocks
    const blocks: ParsedBlockRow[] = [];
    const blockIds = new Set<string>();
    for (const { rowNum, map } of blocksTab.data.rows) {
        const blockId = map.block_id || map.blockid || '';
        const parentId = map.parent_id || map.parentid || '';
        const rawType = (map.type || '').toLowerCase() as StudyBlockKind;
        const text = map.text || '';
        const mediaId = map.media_id || map.mediaid || '';
        const caption = map.caption || '';
        const videoStart = map.video_start || map.videostart || '';

        if (!blockId) {
            errors.push({ tab: 'Blocks', row: rowNum, column: 'block_id', reason: 'block_id is required' });
            continue;
        }
        if (blockIds.has(blockId)) {
            errors.push({ tab: 'Blocks', row: rowNum, column: 'block_id', reason: `Duplicate block_id "${blockId}"` });
        }
        if (!parentId || !validParentIds.has(parentId)) {
            errors.push({
                tab: 'Blocks',
                row: rowNum,
                column: 'parent_id',
                reason: `Referenced parent_id "${parentId}" not found in Subchapters or Topics`,
            });
        }
        if (!VALID_BLOCK_TYPES.has(rawType)) {
            errors.push({
                tab: 'Blocks',
                row: rowNum,
                column: 'type',
                reason: `Invalid block type "${rawType}"`,
            });
        }
        if ((rawType === 'image' || rawType === 'map' || rawType === 'page') && (!mediaId || !mediaIds.has(mediaId))) {
            errors.push({
                tab: 'Blocks',
                row: rowNum,
                column: 'media_id',
                reason: `Media block references missing media_id "${mediaId}"`,
            });
        }
        blockIds.add(blockId);
        const typeSafe: StudyBlockKind = VALID_BLOCK_TYPES.has(rawType) ? rawType : 'paragraph';
        blocks.push({
            blockId,
            parentId,
            order: parseInt(map.order || '1', 10) || blocks.length + 1,
            type: typeSafe,
            text,
            html: renderBlockToHtml(typeSafe, text, caption),
            mediaId,
            caption,
            videoStart,
            videoStartSeconds: videoStart ? parseTimestampToSeconds(videoStart) : undefined,
            version: Math.max(1, parseInt(map.version || '1', 10) || 1),
            updatedOn: map.updated_on || map.updatedon || '',
        });
    }

    // 8. Practice
    const practice: ParsedPracticeRow[] = [];
    const questionIds = new Set<string>();
    for (const { rowNum, map } of practiceTab.data.rows) {
        const questionId = map.question_id || map.questionid || '';
        const parentId = map.parent_id || map.parentid || '';
        const rawKind = (map.kind || '').toLowerCase() as StudyPracticeKind;
        const question = map.question || '';
        const answer = (map.answer || '').trim().toLowerCase();

        if (!questionId) {
            errors.push({ tab: 'Practice', row: rowNum, column: 'question_id', reason: 'question_id is required' });
            continue;
        }
        if (questionIds.has(questionId)) {
            errors.push({ tab: 'Practice', row: rowNum, column: 'question_id', reason: `Duplicate question_id "${questionId}"` });
        }
        if (!parentId || !validParentIds.has(parentId)) {
            errors.push({
                tab: 'Practice',
                row: rowNum,
                column: 'parent_id',
                reason: `Referenced parent_id "${parentId}" not found in Subchapters or Topics`,
            });
        }
        if (!VALID_PRACTICE_KINDS.has(rawKind)) {
            errors.push({
                tab: 'Practice',
                row: rowNum,
                column: 'kind',
                reason: `Invalid kind "${rawKind}". Expected mcq, pyq, or mains`,
            });
        }
        if (!question) {
            errors.push({ tab: 'Practice', row: rowNum, column: 'question', reason: 'question is required' });
        }
        if (rawKind === 'mcq' && !['a', 'b', 'c', 'd'].includes(answer)) {
            errors.push({
                tab: 'Practice',
                row: rowNum,
                column: 'answer',
                reason: `MCQ answer "${answer}" must be a, b, c, or d`,
            });
        }

        const year = map.year || '';
        if (/^\[.*\]$/.test(year)) {
            warnings.push(`Practice "${questionId}" has placeholder year "${year}".`);
        }

        questionIds.add(questionId);
        const statementsRaw = map.statements || '';
        const showInNotesRaw = (map.show_in_notes || map.showinnotes || '').toLowerCase();
        practice.push({
            questionId,
            parentId,
            kind: VALID_PRACTICE_KINDS.has(rawKind) ? rawKind : 'mcq',
            year,
            question,
            statements: statementsRaw ? statementsRaw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean) : [],
            optionA: map.option_a || map.optiona || '',
            optionB: map.option_b || map.optionb || '',
            optionC: map.option_c || map.optionc || '',
            optionD: map.option_d || map.optiond || '',
            answer,
            explanation: map.explanation || '',
            showInNotes: showInNotesRaw === 'yes' || showInNotesRaw === 'true' || showInNotesRaw === '1',
            order: practice.length + 1,
        });
    }

    return {
        books,
        chapters,
        subchapters,
        topics,
        placements,
        blocks,
        practice,
        media,
        errors,
        warnings,
    };
}

export function parseStudyWorkbookBuffer(buffer: Buffer): ParsedStudyWorkbook {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const tabs: Record<string, unknown[][]> = {};
    for (const sheetName of workbook.SheetNames) {
        if (sheetName.trim().toLowerCase() === 'readme') continue;
        const sheet = workbook.Sheets[sheetName];
        tabs[sheetName] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' }) as unknown[][];
    }
    return buildWorkbookFromTabs(tabs);
}

async function fetchGoogleSheetTab(spreadsheetId: string, sheetName: string): Promise<unknown[][]> {
    const url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(sheetName)}`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const text = await res.text();
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end === -1) return [];
    try {
        const parsed = JSON.parse(text.substring(start, end + 1));
        if (parsed.status === 'error' || !parsed.table) return [];
        const cols: string[] = (parsed.table.cols || []).map((c: any) => c.label || c.id || '');
        const rows: unknown[][] = [cols];
        for (const r of parsed.table.rows || []) {
            if (!r?.c) continue;
            rows.push(r.c.map((cell: any) => (cell ? (cell.f ?? cell.v ?? '') : '')));
        }
        return rows;
    } catch {
        return [];
    }
}

export async function parseStudyWorkbookGoogleSheet(spreadsheetUrl: string): Promise<ParsedStudyWorkbook> {
    const id = extractSpreadsheetId(spreadsheetUrl);
    if (!id) {
        throw new Error('Invalid Google Sheet URL. Could not extract Spreadsheet ID.');
    }
    const tabNames = ['Book', 'Chapters', 'Subchapters', 'Topics', 'Placements', 'Blocks', 'Practice', 'Media'];
    const tabs: Record<string, unknown[][]> = {};
    await Promise.all(
        tabNames.map(async (name) => {
            const rows = await fetchGoogleSheetTab(id, name);
            if (rows.length > 0) tabs[name] = rows;
        })
    );
    return buildWorkbookFromTabs(tabs);
}
