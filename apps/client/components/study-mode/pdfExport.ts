import {
    StudySection,
    StudyLang,
    HighlightAnnotation,
    InlineNoteAnnotation,
    TextBoxAnnotation,
    InkStrokeAnnotation,
} from './types';
import { applyBlockDecorations } from './annotationHelpers';

export type PdfContentKind = 'notes' | 'summary';
export type PdfLayoutKind = 'two' | 'one';

export interface StudyPdfExportOptions {
    courseTitle?: string;
    chapterTitle: string;
    chapterKick?: string;
    introHtml?: string;
    sections: StudySection[];
    lang: StudyLang;
    content: PdfContentKind;
    layout: PdfLayoutKind;
    includeMarkings: boolean;
    highlights: HighlightAnnotation[];
    inlineNotes: InlineNoteAnnotation[];
    textBoxes: TextBoxAnnotation[];
    inkStrokes: InkStrokeAnnotation[];
    onProgress?: (label: string) => void;
}

const PAGE_W = 760;
const PAGE_H = 1075; // Exact A4 aspect ratio (760 * 297 / 210 = 1074.85)
const TOP_MARGIN = 54;
const BOTTOM_MARGIN = 50;
const CONTENT_BOTTOM_Y = PAGE_H - BOTTOM_MARGIN;

export function sanitizeFilename(raw: string): string {
    return (raw || 'ShailajaIAS_Notes')
        .replace(/[^a-zA-Z0-9\u0900-\u097F._-]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 80) || 'ShailajaIAS_Notes';
}

interface FlowEntry {
    el: HTMLElement;
    blockId?: string;
    keepWithNext?: boolean;
}

function buildFlowEntries(opts: StudyPdfExportOptions): FlowEntry[] {
    const hi = opts.lang === 'hi';
    const entries: FlowEntry[] = [];

    // Header / Chapter Title block
    const headWrap = document.createElement('div');
    if (opts.chapterKick) {
        const kick = document.createElement('p');
        kick.className = 'kick';
        kick.textContent = opts.chapterKick;
        headWrap.appendChild(kick);
    }
    const h1 = document.createElement('h1');
    h1.textContent = opts.chapterTitle;
    headWrap.appendChild(h1);
    if (opts.content === 'summary') {
        const tag = document.createElement('p');
        tag.style.cssText = 'font-size:13px;font-weight:700;color:#475569;margin:-8px 0 14px;font-family:Inter,system-ui,sans-serif;';
        tag.textContent = hi ? 'सारांश शीट' : 'Summary Sheet';
        headWrap.appendChild(tag);
    }
    entries.push({ el: headWrap, keepWithNext: true });

    if (opts.content === 'notes' && opts.introHtml) {
        const introDiv = document.createElement('div');
        introDiv.dataset.blockId = 'INTRO';
        introDiv.className = 'sm-block';
        const hlForIntro = opts.includeMarkings ? opts.highlights.filter((h) => h.blockId === 'INTRO') : [];
        const notesForIntro = opts.includeMarkings ? opts.inlineNotes.filter((n) => n.blockId === 'INTRO') : [];
        applyBlockDecorations(introDiv, opts.introHtml, hlForIntro, notesForIntro, '');
        entries.push({ el: introDiv, blockId: 'INTRO' });
    }

    opts.sections.forEach((sec) => {
        const secTitle = (hi && sec.titleHi) ? sec.titleHi : sec.titleEn;
        const matchNum = secTitle.match(/^(\d+\.\d+)\s*(.*)$/);
        const h2 = document.createElement('h2');
        h2.style.marginTop = '18px';
        if (matchNum) {
            const nb = document.createElement('span');
            nb.className = 'nb';
            nb.textContent = matchNum[1];
            const sp = document.createElement('span');
            sp.textContent = matchNum[2];
            h2.appendChild(nb);
            h2.appendChild(sp);
        } else {
            h2.textContent = secTitle;
        }
        entries.push({ el: h2, keepWithNext: true });

        if (opts.content === 'summary') {
            const bullets = sec.summaryBullets || [];
            if (bullets.length > 0) {
                const ul = document.createElement('ul');
                ul.className = 'sm-sum';
                bullets.forEach((b) => {
                    const li = document.createElement('li');
                    li.textContent = b;
                    ul.appendChild(li);
                });
                entries.push({ el: ul });
            } else {
                const empty = document.createElement('p');
                empty.className = 'sm-sumnote';
                empty.textContent = hi ? 'इस खंड के लिए कोई सारांश उपलब्ध नहीं है।' : 'No summary bullets configured for this section.';
                entries.push({ el: empty });
            }
            return;
        }

        // Full notes blocks with optional highlights & inline notes
        sec.blocks.forEach((blk) => {
            const canonicalHtml = (hi && blk.htmlHi) ? blk.htmlHi : blk.htmlEn;
            const blkDiv = document.createElement('div');
            blkDiv.dataset.blockId = blk.blockId;
            blkDiv.className = 'sm-block';
            const bHls = opts.includeMarkings ? opts.highlights.filter((h) => h.blockId === blk.blockId) : [];
            const bNotes = opts.includeMarkings ? opts.inlineNotes.filter((n) => n.blockId === blk.blockId) : [];
            applyBlockDecorations(blkDiv, canonicalHtml, bHls, bNotes, '');
            entries.push({ el: blkDiv, blockId: blk.blockId });
        });
    });

    return entries;
}

function createBlankSheet(hi: boolean): { pageEl: HTMLDivElement; bodyEl: HTMLDivElement } {
    const pageEl = document.createElement('div');
    pageEl.className = `sm-notes th-day${hi ? ' hi' : ''}`;
    pageEl.style.cssText = `
        width: ${PAGE_W}px !important;
        min-width: ${PAGE_W}px !important;
        max-width: ${PAGE_W}px !important;
        height: ${PAGE_H}px !important;
        min-height: ${PAGE_H}px !important;
        padding: ${TOP_MARGIN}px 100px ${BOTTOM_MARGIN}px 32px !important;
        position: relative !important;
        overflow: hidden !important;
        background: #ffffff !important;
        color: #1f2937 !important;
        box-shadow: none !important;
        border-radius: 0 !important;
        box-sizing: border-box !important;
    `;

    const bodyEl = document.createElement('div');
    bodyEl.style.cssText = 'position: relative; width: 100%;';
    pageEl.appendChild(bodyEl);
    return { pageEl, bodyEl };
}

function stampRunningChromeAndMarkings(
    pages: { pageEl: HTMLDivElement; bodyEl: HTMLDivElement }[],
    opts: StudyPdfExportOptions
) {
    const total = pages.length;
    const headerTitle = opts.courseTitle
        ? `${opts.courseTitle} · ${opts.chapterTitle}`
        : opts.chapterTitle;

    pages.forEach(({ pageEl, bodyEl }, idx) => {
        // Running header
        const hd = document.createElement('div');
        hd.style.cssText = `
            position: absolute; top: 16px; left: 32px; right: 32px;
            display: flex; justify-content: space-between; align-items: center;
            font-family: Inter, system-ui, sans-serif; font-size: 11px;
            color: #64748b; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px;
        `;
        const leftLbl = document.createElement('span');
        leftLbl.style.cssText = 'font-weight: 700; color: #1E3A5F; letter-spacing: 0.03em;';
        leftLbl.textContent = 'SHAILAJA IAS';
        const rightLbl = document.createElement('span');
        rightLbl.style.cssText = 'overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 520px;';
        rightLbl.textContent = headerTitle;
        hd.appendChild(leftLbl);
        hd.appendChild(rightLbl);
        pageEl.appendChild(hd);

        // Right margin subtle divider rule matching study canvas
        const mRule = document.createElement('div');
        mRule.style.cssText = `
            position: absolute; top: ${TOP_MARGIN}px; bottom: ${BOTTOM_MARGIN}px; right: 98px;
            width: 1px; background: #f1f5f9; pointer-events: none;
        `;
        pageEl.appendChild(mRule);

        // Running footer
        const ft = document.createElement('div');
        ft.style.cssText = `
            position: absolute; bottom: 16px; left: 32px; right: 32px;
            display: flex; justify-content: space-between; align-items: center;
            font-family: Inter, system-ui, sans-serif; font-size: 11px;
            color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 6px;
        `;
        const ftL = document.createElement('span');
        ftL.textContent = opts.includeMarkings && opts.content === 'notes' ? 'Annotated Study Notes' : 'Study Notes';
        const ftR = document.createElement('span');
        ftR.style.fontWeight = '600';
        ftR.textContent = `Page ${idx + 1} of ${total}`;
        ft.appendChild(ftL);
        ft.appendChild(ftR);
        pageEl.appendChild(ft);

        // Stamp block-anchored Text Boxes & SVG Pen/Highlighter Strokes for blocks present on this page
        if (opts.includeMarkings && opts.content === 'notes') {
            const blockTopMap = new Map<string, number>();
            bodyEl.querySelectorAll<HTMLElement>('[data-block-id]').forEach((bEl) => {
                if (bEl.dataset.blockId) {
                    blockTopMap.set(bEl.dataset.blockId, TOP_MARGIN + bEl.offsetTop);
                }
            });

            // Text boxes
            opts.textBoxes.forEach((tb) => {
                const blkTop = blockTopMap.get(tb.blockId);
                if (blkTop === undefined) return;
                const w = tb.width || Math.max(90, Math.min(210, PAGE_W - tb.dx - 6));
                const box = document.createElement('div');
                box.className = `tbox ${w < 140 ? 'narrow' : ''}`;
                box.style.left = `${tb.dx}px`;
                box.style.top = `${blkTop + tb.dy}px`;
                box.style.width = `${w}px`;
                box.textContent = tb.text;
                pageEl.appendChild(box);
            });

            // SVG Pen Ink strokes
            const pageStrokes = opts.inkStrokes.filter((st) => blockTopMap.has(st.blockId));
            if (pageStrokes.length > 0) {
                const svgNS = 'http://www.w3.org/2000/svg';
                const svg = document.createElementNS(svgNS, 'svg');
                svg.setAttribute('viewBox', `0 0 ${PAGE_W} ${PAGE_H}`);
                svg.style.cssText = `
                    position: absolute; top: 0; left: 0;
                    width: ${PAGE_W}px; height: ${PAGE_H}px;
                    pointer-events: none; z-index: 4;
                `;
                pageStrokes.forEach((st) => {
                    const blkTop = blockTopMap.get(st.blockId) ?? 0;
                    const path = document.createElementNS(svgNS, 'path');
                    const d = 'M' + st.points.map(([x, dy]) => `${x} ${(blkTop + dy).toFixed(1)}`).join(' L');
                    path.setAttribute('d', d);
                    path.setAttribute('fill', 'none');
                    path.setAttribute('stroke', st.color);
                    path.setAttribute('stroke-width', String(st.strokeWidth));
                    path.setAttribute('stroke-linecap', 'round');
                    path.setAttribute('stroke-linejoin', 'round');
                    if (st.tool === 'hpen') path.setAttribute('opacity', '0.45');
                    svg.appendChild(path);
                });
                pageEl.appendChild(svg);
            }
        }
    });
}

function buildPaginatedPages(opts: StudyPdfExportOptions): {
    host: HTMLDivElement;
    pages: HTMLDivElement[];
} {
    const hi = opts.lang === 'hi';
    const host = document.createElement('div');
    host.className = 'sm-root';
    host.style.cssText = `
        position: fixed;
        left: -99999px;
        top: 0;
        width: ${PAGE_W}px;
        height: auto;
        overflow: visible;
        pointer-events: none;
        z-index: -1;
        background: #ffffff;
    `;
    document.body.appendChild(host);

    const entries = buildFlowEntries(opts);
    const pages: { pageEl: HTMLDivElement; bodyEl: HTMLDivElement }[] = [];

    let cur = createBlankSheet(hi);
    host.appendChild(cur.pageEl);
    pages.push(cur);

    for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        cur.bodyEl.appendChild(entry.el);

        const bottom = TOP_MARGIN + entry.el.offsetTop + entry.el.offsetHeight;
        // Break cleanly to a new page if overflowing (unless this is the very first item on the page)
        if (bottom > CONTENT_BOTTOM_Y && cur.bodyEl.children.length > 1) {
            cur.bodyEl.removeChild(entry.el);
            cur = createBlankSheet(hi);
            host.appendChild(cur.pageEl);
            pages.push(cur);
            cur.bodyEl.appendChild(entry.el);
        }

        // Prevent orphan headings (keep heading paired with at least the start of next block)
        if (entry.keepWithNext && i + 1 < entries.length) {
            const remainingSpace = CONTENT_BOTTOM_Y - (TOP_MARGIN + entry.el.offsetTop + entry.el.offsetHeight);
            if (remainingSpace < 64 && cur.bodyEl.children.length > 1) {
                cur.bodyEl.removeChild(entry.el);
                cur = createBlankSheet(hi);
                host.appendChild(cur.pageEl);
                pages.push(cur);
                cur.bodyEl.appendChild(entry.el);
            }
        }
    }

    stampRunningChromeAndMarkings(pages, opts);

    return {
        host,
        pages: pages.map((p) => p.pageEl),
    };
}

export async function downloadStudyPdf(opts: StudyPdfExportOptions): Promise<void> {
    if (typeof window === 'undefined') return;
    if (document.fonts?.ready) {
        await document.fonts.ready;
    }

    opts.onProgress?.('Preparing pages...');
    const { host, pages } = buildPaginatedPages(opts);

    try {
        const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
            import('html2canvas'),
            import('jspdf'),
        ]);

        const isTwoUp = opts.layout === 'two';
        const pdf = new jsPDF({
            orientation: isTwoUp ? 'landscape' : 'portrait',
            unit: 'mm',
            format: 'a4',
            compress: true,
        });

        const sheetW = pdf.internal.pageSize.getWidth();  // 297mm (landscape) or 210mm (portrait)
        const sheetH = pdf.internal.pageSize.getHeight(); // 210mm (landscape) or 297mm (portrait)
        const slotW = isTwoUp ? sheetW / 2 : sheetW;

        for (let i = 0; i < pages.length; i++) {
            opts.onProgress?.(`Rendering page ${i + 1} of ${pages.length}...`);
            // Convert CSS text-decoration-color underlines to crisp border-bottom inside canvas rasterizer
            pages[i].querySelectorAll<HTMLElement>('.uul').forEach((sp) => {
                const c = sp.style.textDecorationColor || '#E11D48';
                sp.style.textDecoration = 'none';
                sp.style.borderBottom = `2.5px solid ${c}`;
                sp.style.paddingBottom = '1px';
            });
            const canvas = await html2canvas(pages[i], {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                width: PAGE_W,
                height: PAGE_H,
                windowWidth: PAGE_W,
                windowHeight: PAGE_H,
                logging: false,
            });
            const imgData = canvas.toDataURL('image/jpeg', 0.93);

            if (isTwoUp) {
                const slotIdx = i % 2;
                if (i > 0 && slotIdx === 0) {
                    pdf.addPage('a4', 'landscape');
                }
                const x = slotIdx * slotW;
                pdf.addImage(imgData, 'JPEG', x, 0, slotW, sheetH, undefined, 'FAST');
                if (slotIdx === 0 && i + 1 < pages.length) {
                    pdf.setDrawColor(226, 232, 240);
                    pdf.setLineWidth(0.25);
                    pdf.line(slotW, 6, slotW, sheetH - 6);
                }
            } else {
                if (i > 0) {
                    pdf.addPage('a4', 'portrait');
                }
                pdf.addImage(imgData, 'JPEG', 0, 0, sheetW, sheetH, undefined, 'FAST');
            }
        }

        const suffix = opts.content === 'summary' ? '_Summary' : '';
        const filename = `${sanitizeFilename(opts.chapterTitle)}${suffix}.pdf`;
        pdf.save(filename);
    } finally {
        host.remove();
    }
}

export async function printStudyPdf(opts: StudyPdfExportOptions): Promise<void> {
    if (typeof window === 'undefined') return;
    if (document.fonts?.ready) {
        await document.fonts.ready;
    }

    const { host, pages } = buildPaginatedPages(opts);

    try {
        const iframe = document.createElement('iframe');
        iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
        document.body.appendChild(iframe);

        const doc = iframe.contentDocument || iframe.contentWindow?.document;
        if (!doc) {
            iframe.remove();
            return;
        }

        const isTwoUp = opts.layout === 'two';
        const styleLinks = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
            .map((el) => el.outerHTML)
            .join('\n');

        let sheetsHtml = '';
        if (isTwoUp) {
            for (let i = 0; i < pages.length; i += 2) {
                const leftHtml = pages[i].outerHTML;
                const rightHtml = pages[i + 1]
                    ? pages[i + 1].outerHTML
                    : `<div style="width:${PAGE_W}px;height:${PAGE_H}px;background:#fff;"></div>`;
                sheetsHtml += `<div class="sm-print-sheet sm-print-two">${leftHtml}<div class="sm-print-cut"></div>${rightHtml}</div>`;
            }
        } else {
            sheetsHtml = pages.map((p) => `<div class="sm-print-sheet sm-print-one">${p.outerHTML}</div>`).join('');
        }

        doc.open();
        doc.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${sanitizeFilename(opts.chapterTitle)}</title>
${styleLinks}
<style>
@page { size: A4 ${isTwoUp ? 'landscape' : 'portrait'}; margin: 0; }
html, body { margin: 0; padding: 0; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.sm-print-sheet { break-after: page; page-break-after: always; display: flex; align-items: stretch; justify-content: center; overflow: hidden; }
.sm-print-sheet:last-child { break-after: auto; page-break-after: auto; }
.sm-print-two { width: 297mm; height: 210mm; }
.sm-print-two > .sm-notes, .sm-print-two > div { zoom: calc(148.5mm / ${PAGE_W}px); }
.sm-print-cut { width: 1px; background: #e2e8f0; flex-shrink: 0; }
.sm-print-one { width: 210mm; height: 297mm; }
.sm-print-one > .sm-notes { zoom: calc(210mm / ${PAGE_W}px); }
</style>
</head>
<body class="sm-root">${sheetsHtml}</body>
</html>`);
        doc.close();

        // Trigger print once iframe settles; keep iframe alive until print dialog closes
        setTimeout(() => {
            const cleanup = () => {
                if (iframe.parentNode) iframe.remove();
            };
            try {
                iframe.contentWindow?.addEventListener('afterprint', cleanup, { once: true });
                iframe.contentWindow?.focus();
                iframe.contentWindow?.print();
            } finally {
                setTimeout(cleanup, 60000);
            }
        }, 350);
    } finally {
        host.remove();
    }
}

export async function downloadAttachmentFile(fullUrl: string, title: string): Promise<void> {
    const filename = `${sanitizeFilename(title)}.pdf`;
    try {
        const res = await fetch(fullUrl);
        if (!res.ok) throw new Error('Fetch failed');
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);
    } catch {
        // Fallback when external CDN blocks CORS fetch
        const a = document.createElement('a');
        a.href = fullUrl;
        a.download = filename;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        a.remove();
    }
}
