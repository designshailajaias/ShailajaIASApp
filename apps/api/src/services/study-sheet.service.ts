import * as XLSX from 'xlsx';
import { extractSpreadsheetId } from './sheetQueryService.js';
import type { IStudySection, IStudyBlock, IPyqItem, IFlashcardItem } from '../models/Course.js';

export interface ParsedStudyMcq {
    sectionIndex: number;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    subject?: string;
    questionHi?: string;
    optionsHi?: string[];
    explanationHi?: string;
}

export interface ParsedStudyMains {
    sectionIndex: number;
    questionText: string;
    marks?: number;
    wordLimit?: number;
    difficultyLevel: 'Easy' | 'Moderate' | 'Difficult';
    modelAnswer: string;
    approach?: string;
    topicTags?: string[];
}

export interface ParsedStudyBookData {
    chapterTitle?: string;
    chapterKickEn?: string;
    chapterKickHi?: string;
    introHtmlEn?: string;
    introHtmlHi?: string;
    videoUrl?: string;
    durationSeconds?: number;
    studySections: IStudySection[];
    mcqs: ParsedStudyMcq[];
    mains: ParsedStudyMains[];
    pyqs: IPyqItem[];
    flashcards: IFlashcardItem[];
    warnings: string[];
}

function parseTimestampToSeconds(val: unknown): number {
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

function normalizeAnswerIndex(val: unknown): number {
    const s = String(val ?? '').trim().toUpperCase();
    if (s === 'A' || s === '0' || s === '1') return s === '1' ? 0 : 0;
    if (s === 'B' || s === '2') return 1;
    if (s === 'C' || s === '3') return 2;
    if (s === 'D' || s === '4') return 3;
    if (/^[0-3]$/.test(s)) return parseInt(s, 10);
    return 0;
}

function rowToMap(headers: string[], row: unknown[]): Record<string, string> {
    const map: Record<string, string> = {};
    headers.forEach((h, idx) => {
        const key = String(h || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
        if (key) {
            map[key] = String(row[idx] ?? '').trim();
        }
    });
    return map;
}

function sheetToRowMaps(rows: unknown[][]): Record<string, string>[] {
    if (!rows || rows.length < 2) return [];
    const headers = rows[0].map((c) => String(c ?? '').trim());
    return rows.slice(1)
        .filter((r) => Array.isArray(r) && r.some((cell) => String(cell ?? '').trim() !== ''))
        .map((r) => rowToMap(headers, r));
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

function escapeHtml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function formatBlockHtml(raw: string, type: IStudyBlock['type'], boxLabel?: string): string {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    // If author already provided HTML tags, preserve them safely
    if (/^<(p|ul|ol|h3|div|span|b|strong|i|em)/i.test(trimmed)) {
        if (type === 'box' && !trimmed.includes('class="box"')) {
            return `<div class="box">${boxLabel ? `<b>${escapeHtml(boxLabel)}</b>` : ''}${trimmed}</div>`;
        }
        return trimmed;
    }
    if (type === 'heading3') return `<h3>${escapeHtml(trimmed)}</h3>`;
    if (type === 'list' || type === 'ordered_list') {
        const tag = type === 'ordered_list' ? 'ol' : 'ul';
        const items = trimmed.split(/\r?\n|•/).map((x) => x.trim()).filter(Boolean);
        return `<${tag}>${items.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</${tag}>`;
    }
    if (type === 'box') {
        return `<div class="box">${boxLabel ? `<b>${escapeHtml(boxLabel)}</b>` : ''}${escapeHtml(trimmed)}</div>`;
    }
    if (type === 'grid2') {
        const cells = trimmed.split(/\r?\n|\|/).map((x) => x.trim()).filter(Boolean);
        return `<div class="grid2">${cells.map((x) => `<span>${escapeHtml(x)}</span>`).join('')}</div>`;
    }
    return `<p>${escapeHtml(trimmed)}</p>`;
}

function buildStudyBookFromTabRows(tabs: Record<string, unknown[][]>): ParsedStudyBookData {
    const warnings: string[] = [];
    const getTab = (names: string[]) => {
        for (const n of names) {
            const matchKey = Object.keys(tabs).find((k) => k.toLowerCase() === n.toLowerCase());
            if (matchKey) return sheetToRowMaps(tabs[matchKey]);
        }
        return [];
    };

    const chaptersRows = getTab(['Chapters', 'Sections', 'Subchapters']);
    const blocksRows = getTab(['Blocks', 'Notes', 'Content']);
    const mcqsRows = getTab(['MCQs', 'Prelims', 'Quiz']);
    const mainsRows = getTab(['Mains', 'MainsPractice']);
    const summaryRows = getTab(['Summary']);
    const recallRows = getTab(['Recall']);
    const pyqRows = getTab(['PYQs', 'PYQ']);
    const cardRows = getTab(['Cards', 'Flashcards']);
    const mediaRows = getTab(['Media', 'ChapterMeta', 'Meta']);

    let chapterTitle: string | undefined;
    let chapterKickEn: string | undefined;
    let chapterKickHi: string | undefined;
    let introHtmlEn: string | undefined;
    let introHtmlHi: string | undefined;
    let videoUrl: string | undefined;
    let durationSeconds: number | undefined;

    if (mediaRows.length > 0) {
        const m = mediaRows[0];
        chapterTitle = m.title || m.chaptertitle || undefined;
        chapterKickEn = m.kicken || m.kick || m.chapterlabel || undefined;
        chapterKickHi = m.kickhi || undefined;
        introHtmlEn = m.introen || m.intro || undefined;
        introHtmlHi = m.introhi || undefined;
        videoUrl = m.videourl || m.youtubeurl || m.url || undefined;
        if (m.duration || m.durationseconds) {
            durationSeconds = parseTimestampToSeconds(m.duration || m.durationseconds);
        }
    }

    const sectionMap = new Map<string, IStudySection>();
    const sectionOrder: string[] = [];

    const ensureSection = (secKey: string, idxFallback: number): IStudySection => {
        const key = secKey || String(idxFallback);
        if (!sectionMap.has(key)) {
            const numIdx = sectionOrder.length;
            sectionOrder.push(key);
            sectionMap.set(key, {
                sectionId: `sec${numIdx}`,
                timestampSeconds: 0,
                shortTitleEn: `Section ${numIdx + 1}`,
                titleEn: `Section ${numIdx + 1}`,
                blocks: [],
                summaryBullets: [],
                recallPrompts: [],
            });
        }
        return sectionMap.get(key)!;
    };

    // 1. Parse Chapters / Subchapters tab
    chaptersRows.forEach((row, idx) => {
        if (!chapterTitle && (row.chaptertitle || row.booktitle)) {
            chapterTitle = row.chaptertitle || row.booktitle;
        }
        if (!introHtmlEn && (row.introen || row.intro)) {
            introHtmlEn = row.introen || row.intro;
        }
        if (!chapterKickEn && (row.kicken || row.kick)) {
            chapterKickEn = row.kicken || row.kick;
        }
        if (!videoUrl && (row.videourl || row.youtubeurl)) {
            videoUrl = row.videourl || row.youtubeurl;
        }
        const key = row.sectionid || row.sectionindex || row.subchapter || String(idx);
        const sec = ensureSection(key, idx);
        sec.timestampSeconds = parseTimestampToSeconds(row.timestamp || row.timestampseconds || row.time || 0);
        sec.titleEn = row.titleen || row.title || row.subchaptertitle || sec.titleEn;
        sec.titleHi = row.titlehi || row.titlehindi || sec.titleHi;
        sec.shortTitleEn = row.shorttitleen || row.shorttitle || sec.titleEn.split(':')[0].slice(0, 28);
        sec.shortTitleHi = row.shorttitlehi || (sec.titleHi ? sec.titleHi.split(':')[0].slice(0, 28) : undefined);
    });

    // 2. Parse Blocks tab
    blocksRows.forEach((row, idx) => {
        const secKey = row.sectionid || row.sectionindex || row.section || '0';
        const sec = ensureSection(secKey, 0);
        const rawType = (row.type || row.blocktype || 'paragraph').toLowerCase();
        const type: IStudyBlock['type'] =
            rawType === 'heading3' || rawType === 'h3' || rawType === 'subheading' ? 'heading3' :
            rawType === 'list' || rawType === 'ul' ? 'list' :
            rawType === 'ordered_list' || rawType === 'ol' ? 'ordered_list' :
            rawType === 'box' || rawType === 'callout' ? 'box' :
            rawType === 'grid2' || rawType === 'grid' ? 'grid2' :
            rawType === 'html' ? 'html' : 'paragraph';

        const boxLabel = row.boxlabel || row.label || undefined;
        const textEn = row.htmlen || row.texten || row.en || row.content || row.text || '';
        const textHi = row.htmlhi || row.texthi || row.hi || '';
        const blockId = row.blockid || row.id || `BLK-${String(idx + 1).padStart(4, '0')}`;

        if (textEn || textHi) {
            sec.blocks.push({
                blockId,
                type,
                htmlEn: formatBlockHtml(textEn, type, boxLabel),
                htmlHi: textHi ? formatBlockHtml(textHi, type, boxLabel) : undefined,
                boxLabel,
            });
        }
    });

    // 3. Parse Summary tab
    summaryRows.forEach((row) => {
        const secKey = row.sectionid || row.sectionindex || row.section || '0';
        const sec = ensureSection(secKey, 0);
        const bullet = row.bullet || row.summary || row.text || row.point || '';
        if (bullet) sec.summaryBullets?.push(bullet);
    });

    // 4. Parse Recall tab
    recallRows.forEach((row) => {
        const secKey = row.sectionid || row.sectionindex || row.section || '0';
        const sec = ensureSection(secKey, 0);
        const prompt = row.prompt || row.sentence || row.question || row.text || '';
        if (prompt) sec.recallPrompts?.push(prompt);
    });

    const resolveSecIdx = (row: Record<string, string>): number => {
        const key = row.sectionid || row.sectionindex || row.section || '';
        if (key && sectionMap.has(key)) {
            return sectionOrder.indexOf(key);
        }
        const n = parseInt(key, 10);
        if (!Number.isNaN(n) && n >= 0) return n;
        return 0;
    };

    // 5. Parse MCQs
    const mcqs: ParsedStudyMcq[] = [];
    mcqsRows.forEach((row) => {
        const q = row.question || row.q || row.questionen || '';
        const opts = [
            row.optiona || row.a || '',
            row.optionb || row.b || '',
            row.optionc || row.c || '',
            row.optiond || row.d || '',
        ].filter((o) => o !== '');
        if (!q || opts.length < 2) return;
        const hiOpts = [
            row.optionahi || '',
            row.optionbhi || '',
            row.optionchi || '',
            row.optiondhi || '',
        ].filter((o) => o !== '');
        mcqs.push({
            sectionIndex: resolveSecIdx(row),
            question: q,
            options: opts.length === 4 ? opts : [...opts, '', '', '', ''].slice(0, 4),
            correctIndex: normalizeAnswerIndex(row.correctanswer || row.correct || row.answer || 'A'),
            explanation: row.explanation || row.explanationen || 'Refer to chapter notes.',
            subject: row.subject || undefined,
            questionHi: row.questionhi || undefined,
            optionsHi: hiOpts.length >= 2 ? hiOpts : undefined,
            explanationHi: row.explanationhi || undefined,
        });
    });

    // 6. Parse Mains
    const mains: ParsedStudyMains[] = [];
    mainsRows.forEach((row) => {
        const q = row.question || row.questiontext || row.q || '';
        if (!q) return;
        const outlineRaw = row.outline || row.modelanswer || row.answer || '';
        const diffRaw = (row.difficulty || row.difficultylevel || 'Moderate').toLowerCase();
        const difficultyLevel: ParsedStudyMains['difficultyLevel'] =
            diffRaw === 'easy' ? 'Easy' : diffRaw === 'difficult' || diffRaw === 'hard' ? 'Difficult' : 'Moderate';
        mains.push({
            sectionIndex: resolveSecIdx(row),
            questionText: q,
            marks: row.marks ? parseInt(row.marks, 10) || 15 : 15,
            wordLimit: row.wordlimit ? parseInt(row.wordlimit, 10) || 250 : 250,
            difficultyLevel,
            modelAnswer: outlineRaw || 'Model answer outline pending.',
            approach: row.approach || undefined,
            topicTags: row.tags ? row.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        });
    });

    // 7. Parse PYQs
    const pyqs: IPyqItem[] = [];
    pyqRows.forEach((row, idx) => {
        const q = row.question || row.q || '';
        if (!q) return;
        const outlineRaw = row.outline || row.points || row.answer || '';
        pyqs.push({
            id: row.id || `pyq-${idx + 1}`,
            sectionIndex: resolveSecIdx(row),
            year: row.year || row.yr || 'PYQ',
            question: q,
            outline: outlineRaw ? outlineRaw.split(/\r?\n|\|/).map((s) => s.trim()).filter(Boolean) : [],
        });
    });

    // 8. Parse Flashcards
    const flashcards: IFlashcardItem[] = [];
    cardRows.forEach((row, idx) => {
        const front = row.front || row.question || row.f || '';
        const back = row.back || row.answer || row.b || '';
        if (!front || !back) return;
        flashcards.push({
            id: row.id || `card-${idx + 1}`,
            sectionIndex: resolveSecIdx(row),
            front,
            back,
        });
    });

    const studySections = sectionOrder.map((k, idx) => {
        const s = sectionMap.get(k)!;
        s.sectionId = `sec${idx}`;
        return s;
    });

    if (studySections.length === 0) {
        warnings.push('No Chapters or Blocks rows were found. Ensure tabs are named "Chapters" and "Blocks".');
    }

    return {
        chapterTitle,
        chapterKickEn,
        chapterKickHi,
        introHtmlEn,
        introHtmlHi,
        videoUrl,
        durationSeconds,
        studySections,
        mcqs,
        mains,
        pyqs,
        flashcards,
        warnings,
    };
}

export function parseStudyExcelBuffer(buffer: Buffer): ParsedStudyBookData {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const tabs: Record<string, unknown[][]> = {};
    for (const sheetName of workbook.SheetNames) {
        const sheet = workbook.Sheets[sheetName];
        tabs[sheetName] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' }) as unknown[][];
    }
    return buildStudyBookFromTabRows(tabs);
}

export async function parseStudyGoogleSheet(spreadsheetUrl: string): Promise<ParsedStudyBookData> {
    const id = extractSpreadsheetId(spreadsheetUrl);
    if (!id) {
        throw new Error('Invalid Google Sheet URL. Could not extract Spreadsheet ID.');
    }
    const tabNames = ['Chapters', 'Blocks', 'MCQs', 'Mains', 'Summary', 'Recall', 'PYQs', 'Cards', 'Media'];
    const tabs: Record<string, unknown[][]> = {};
    await Promise.all(
        tabNames.map(async (name) => {
            const rows = await fetchGoogleSheetTab(id, name);
            if (rows.length > 0) tabs[name] = rows;
        })
    );
    return buildStudyBookFromTabRows(tabs);
}
