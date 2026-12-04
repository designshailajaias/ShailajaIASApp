import {
    StudySection,
    StudyBlock,
    VideoItem,
    HighlightAnnotation,
    InlineNoteAnnotation,
} from './types';

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

/**
 * Converts legacy `notesText` into structured Study Mode sections with permanent-style block IDs
 * so existing courses render seamlessly inside the rigid 760px book canvas.
 */
export function buildSectionsForVideo(video: VideoItem | null, fallbackTitle: string): StudySection[] {
    if (!video) return [];
    if (video.studySections && video.studySections.length > 0) {
        return video.studySections;
    }

    const rawText = (video.notesText || '').trim();
    const blocks: StudyBlock[] = [];

    if (rawText) {
        const paragraphs = rawText.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
        paragraphs.forEach((para, idx) => {
            const blockId = `LEG-${String(idx + 1).padStart(4, '0')}`;
            if (/^<[a-z]/i.test(para)) {
                blocks.push({ blockId, type: 'html', htmlEn: para });
            } else {
                const lines = para.split(/\n/).map((l) => l.trim()).filter(Boolean);
                const allBullets = lines.length > 1 && lines.every((l) => /^[-•*]\s+/.test(l));
                if (allBullets) {
                    const listHtml = `<ul>${lines.map((l) => `<li>${escapeHtml(l.replace(/^[-•*]\s+/, ''))}</li>`).join('')}</ul>`;
                    blocks.push({ blockId, type: 'list', htmlEn: listHtml });
                } else {
                    blocks.push({
                        blockId,
                        type: 'paragraph',
                        htmlEn: `<p>${escapeHtml(para).replace(/\n/g, '<br/>')}</p>`,
                    });
                }
            }
        });
    } else {
        blocks.push({
            blockId: 'LEG-0001',
            type: 'box',
            boxLabel: 'Class Overview',
            htmlEn: `<div class="box"><b>Class Notes</b>${escapeHtml(video.description || 'Watch the lecture video alongside this sheet. Use the Edit / Pen tool to take your own notes or download attached PDF handouts.')}</div>`,
        });
    }

    return [
        {
            sectionId: 'sec0',
            timestampSeconds: 0,
            shortTitleEn: '1.1 Lecture Notes',
            titleEn: `1.1 ${video.title || fallbackTitle}`,
            blocks,
            summaryBullets: [],
            recallPrompts: [],
        },
    ];
}

export function isValidTextNodeForMarking(n: Node | null, notesRoot: HTMLElement): boolean {
    if (!n || n.nodeType !== Node.TEXT_NODE) return false;
    if (!notesRoot.contains(n)) return false;
    const parent = n.parentElement;
    if (!parent) return false;
    if (parent.closest('.ink, button, svg, .sm-mlabel, h1, .kick, .hiwait, .rsave, input, .tbox, .tbtab, .unote')) {
        return false;
    }
    return Boolean(parent.closest('[data-block-id]'));
}

export interface WordRef {
    node: Text;
    start: number;
    end: number;
}

export function caretAtPoint(x: number, y: number): { node: Node; offset: number } | null {
    const doc = document as Document & {
        caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
        caretRangeFromPoint?: (x: number, y: number) => Range | null;
    };
    if (doc.caretPositionFromPoint) {
        const p = doc.caretPositionFromPoint(x, y);
        return p ? { node: p.offsetNode, offset: p.offset } : null;
    }
    if (doc.caretRangeFromPoint) {
        const r = doc.caretRangeFromPoint(x, y);
        return r ? { node: r.startContainer, offset: r.startOffset } : null;
    }
    return null;
}

export function wordAtPoint(x: number, y: number, notesRoot: HTMLElement): WordRef | null {
    const c = caretAtPoint(x, y);
    if (!c) return null;

    let candidateNode: Node | null = c.node;
    let candidateOffset = c.offset;

    // Chrome/Safari can sometimes return an Element container with a child index offset
    if (candidateNode.nodeType === Node.ELEMENT_NODE) {
        const el = candidateNode as Element;
        const child = el.childNodes[candidateOffset] || el.childNodes[Math.max(0, candidateOffset - 1)] || null;
        if (child) {
            if (child.nodeType === Node.TEXT_NODE) {
                candidateNode = child;
                candidateOffset = el.childNodes[candidateOffset] ? 0 : (child.nodeValue?.length || 0);
            } else {
                const tw = document.createTreeWalker(child, NodeFilter.SHOW_TEXT);
                const firstText = tw.nextNode();
                if (firstText) {
                    candidateNode = firstText;
                    candidateOffset = el.childNodes[candidateOffset] ? 0 : (firstText.nodeValue?.length || 0);
                }
            }
        }
    }

    if (!isValidTextNodeForMarking(candidateNode, notesRoot)) return null;
    const textNode = candidateNode as Text;
    const txt = textNode.nodeValue || '';
    let a = Math.min(candidateOffset, txt.length);
    let b = a;
    while (a > 0 && /\S/.test(txt[a - 1])) a--;
    while (b < txt.length && /\S/.test(txt[b])) b++;
    if (a === b) return null;
    return { node: textNode, start: a, end: b };
}

export function buildOrderedRange(p: WordRef, q: WordRef): Range {
    const r = document.createRange();
    const forward =
        p.node === q.node
            ? p.start <= q.start
            : Boolean(p.node.compareDocumentPosition(q.node) & Node.DOCUMENT_POSITION_FOLLOWING);
    const s = forward ? p : q;
    const e = forward ? q : p;
    r.setStart(s.node, s.start);
    r.setEnd(e.node, e.end);
    return r;
}

function getCleanTextNodesInBlock(blockEl: HTMLElement): Text[] {
    const out: Text[] = [];
    const tw = document.createTreeWalker(blockEl, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
            const p = (node as Text).parentElement;
            if (!p) return NodeFilter.FILTER_REJECT;
            if (p.closest('.ink, button, svg, .unote, .tbox, .tbtab, input')) {
                return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
        },
    });
    let cur: Node | null;
    while ((cur = tw.nextNode())) {
        out.push(cur as Text);
    }
    return out;
}

/**
 * Converts a live DOM Range into block-relative character offset records.
 * Supports ranges spanning across 1 or multiple [data-block-id] elements.
 */
export function rangeToBlockHighlights(
    range: Range,
    notesRoot: HTMLElement,
    style: 'hl' | 'ul',
    color: string
): HighlightAnnotation[] {
    const blocks = Array.from(notesRoot.querySelectorAll<HTMLElement>('[data-block-id]'));
    const results: HighlightAnnotation[] = [];

    for (const blockEl of blocks) {
        if (!range.intersectsNode(blockEl)) continue;
        const blockId = blockEl.dataset.blockId;
        if (!blockId) continue;

        const textNodes = getCleanTextNodesInBlock(blockEl);
        let runningOffset = 0;
        let blockStart: number | null = null;
        let blockEnd: number | null = null;

        for (const tn of textNodes) {
            const len = tn.nodeValue?.length || 0;
            if (range.intersectsNode(tn)) {
                const localStart = tn === range.startContainer ? range.startOffset : 0;
                const localEnd = tn === range.endContainer ? range.endOffset : len;
                if (localEnd > localStart) {
                    if (blockStart === null) blockStart = runningOffset + localStart;
                    blockEnd = runningOffset + localEnd;
                }
            }
            runningOffset += len;
        }

        if (blockStart !== null && blockEnd !== null && blockEnd > blockStart) {
            results.push({
                id: `hl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                blockId,
                startOffset: blockStart,
                endOffset: blockEnd,
                style,
                color,
            });
        }
    }

    return results;
}

/**
 * Decorates a single block element's clean DOM with persisted highlights, inline notes, and search highlights.
 */
export function applyBlockDecorations(
    blockEl: HTMLElement,
    canonicalHtml: string,
    highlights: HighlightAnnotation[],
    inlineNotes: InlineNoteAnnotation[],
    searchQuery: string
): void {
    blockEl.innerHTML = canonicalHtml;

    const wrapOffsetRange = (
        startOffset: number,
        endOffset: number,
        wrapFactory: (textSliceNode: Text) => HTMLElement
    ) => {
        const textNodes = getCleanTextNodesInBlock(blockEl);
        let running = 0;

        for (const tn of textNodes) {
            const len = tn.nodeValue?.length || 0;
            const nodeStart = running;
            const nodeEnd = running + len;
            running = nodeEnd;

            const overlapStart = Math.max(startOffset, nodeStart);
            const overlapEnd = Math.min(endOffset, nodeEnd);
            if (overlapEnd <= overlapStart) continue;

            const localStart = overlapStart - nodeStart;
            const localEnd = overlapEnd - nodeStart;

            let target: Text = tn;
            if (localStart > 0) {
                target = tn.splitText(localStart);
            }
            if (localEnd - localStart < (target.nodeValue?.length || 0)) {
                target.splitText(localEnd - localStart);
            }
            if (!target.nodeValue || !target.nodeValue.trim()) continue;

            const wrapper = wrapFactory(target);
            target.replaceWith(wrapper);
            wrapper.appendChild(target);
        }
    };

    // 1. Apply highlights & underlines
    for (const hl of highlights) {
        wrapOffsetRange(hl.startOffset, hl.endOffset, () => {
            const sp = document.createElement('span');
            sp.className = hl.style === 'ul' ? 'uul' : 'uhl';
            sp.dataset.annId = hl.id;
            if (hl.style === 'ul') {
                sp.style.textDecorationColor = hl.color;
            } else {
                sp.style.background = `${hl.color}80`;
            }
            return sp;
        });
    }

    // 2. Apply inline notes (anchored at character offset)
    const sortedNotes = [...inlineNotes].sort((a, b) => b.offset - a.offset);
    for (const note of sortedNotes) {
        const textNodes = getCleanTextNodesInBlock(blockEl);
        let running = 0;
        for (const tn of textNodes) {
            const len = tn.nodeValue?.length || 0;
            if (note.offset >= running && note.offset <= running + len) {
                const local = note.offset - running;
                const after = local < len ? tn.splitText(local) : null;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'unote';
                btn.dataset.note = note.text;
                btn.dataset.annId = note.id;
                btn.textContent = '✎ note';
                if (after) {
                    tn.parentNode?.insertBefore(btn, after);
                } else {
                    tn.parentNode?.insertBefore(btn, tn.nextSibling);
                }
                break;
            }
            running += len;
        }
    }

    // 3. Apply Search Highlights
    const q = searchQuery.trim().toLowerCase();
    if (q.length >= 2) {
        const textNodes = getCleanTextNodesInBlock(blockEl);
        for (const tn of textNodes) {
            const txt = tn.nodeValue || '';
            const low = txt.toLowerCase();
            let idx = low.indexOf(q);
            if (idx < 0) continue;

            const frag = document.createDocumentFragment();
            let last = 0;
            while (idx >= 0) {
                if (idx > last) frag.appendChild(document.createTextNode(txt.slice(last, idx)));
                const mark = document.createElement('mark');
                mark.className = 'sm-sr';
                mark.textContent = txt.slice(idx, idx + q.length);
                frag.appendChild(mark);
                last = idx + q.length;
                idx = low.indexOf(q, last);
            }
            if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
            tn.replaceWith(frag);
        }
    }
}

export function nearestBlockForY(notesRoot: HTMLElement, canonicalY: number): { blockId: string; blockTop: number } {
    const blocks = Array.from(notesRoot.querySelectorAll<HTMLElement>('[data-block-id]'));
    let bestEl: HTMLElement | null = blocks[0] || null;
    let bestDist = Infinity;

    for (const b of blocks) {
        const d = Math.abs(b.offsetTop - canonicalY);
        if (b.offsetTop <= canonicalY + 12 && d < bestDist) {
            bestDist = d;
            bestEl = b;
        }
    }

    if (!bestEl) {
        return { blockId: 'root', blockTop: 0 };
    }
    return {
        blockId: bestEl.dataset.blockId || 'root',
        blockTop: bestEl.offsetTop,
    };
}
