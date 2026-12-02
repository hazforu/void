export type FormatType = 'bold' | 'italic' | 'highlight';

export interface FormatRange {
    start: number;
    end: number;
    type: FormatType;
}

export type ActiveFormats = Record<FormatType, boolean>;
export type TypingOverride = Partial<ActiveFormats> | null;

export const FORMAT_TYPES: FormatType[] = ['bold', 'italic', 'highlight'];

export interface TextSpan {
    text: string;
    isDump: boolean;
    isHighlight: boolean;
    isBold: boolean;
    isItalic: boolean;
}

export function normalizeRanges(ranges: FormatRange[], textLength = Infinity): FormatRange[] {
    const out: FormatRange[] = [];
    for (const type of FORMAT_TYPES) {
        const ofType = ranges
            .filter((r) => r.type === type)
            .map((r) => ({
                type,
                start: Math.max(0, Math.min(r.start, r.end)),
                end: Math.min(textLength, Math.max(r.start, r.end)),
            }))
            .filter((r) => r.end > r.start)
            .sort((a, b) => a.start - b.start);

        let cur: FormatRange | null = null;
        for (const r of ofType) {
            if (cur && r.start <= cur.end) {
                cur.end = Math.max(cur.end, r.end);
            } else {
                if (cur) out.push(cur);
                cur = { ...r };
            }
        }
        if (cur) out.push(cur);
    }
    return out.sort((a, b) => a.start - b.start || a.end - b.end);
}

export function addRange(ranges: FormatRange[], type: FormatType, start: number, end: number): FormatRange[] {
    if (end <= start) return ranges;
    return normalizeRanges([...ranges, { type, start, end }]);
}

export function removeRange(ranges: FormatRange[], type: FormatType, start: number, end: number): FormatRange[] {
    if (end <= start) return ranges;
    const next: FormatRange[] = [];
    for (const r of ranges) {
        if (r.type !== type || r.end <= start || r.start >= end) {
            next.push(r);
            continue;
        }
        if (r.start < start) next.push({ type, start: r.start, end: start });
        if (r.end > end) next.push({ type, start: end, end: r.end });
    }
    return normalizeRanges(next);
}

export function isFullyCovered(ranges: FormatRange[], type: FormatType, start: number, end: number): boolean {
    if (end <= start) return false;
    return ranges.some((r) => r.type === type && r.start <= start && r.end >= end);
}

export function toggleFormat(ranges: FormatRange[], type: FormatType, start: number, end: number): FormatRange[] {
    if (end <= start) return ranges;
    return isFullyCovered(ranges, type, start, end)
        ? removeRange(ranges, type, start, end)
        : addRange(ranges, type, start, end);
}

export function getActiveFormats(
    ranges: FormatRange[],
    selStart: number,
    selEnd: number,
    override: TypingOverride = null
): ActiveFormats {
    const active: ActiveFormats = { bold: false, italic: false, highlight: false };
    const start = Math.min(selStart, selEnd);
    const end = Math.max(selStart, selEnd);
    for (const type of FORMAT_TYPES) {
        if (end > start) {
            active[type] = isFullyCovered(ranges, type, start, end);
        } else if (override && override[type] !== undefined) {
            active[type] = Boolean(override[type]);
        } else {
            active[type] = start > 0 && isFullyCovered(ranges, type, start - 1, start);
        }
    }
    return active;
}

export interface EditResult {
    ranges: FormatRange[];
    cursor: number;
}

function diffPrefixSuffix(oldText: string, newText: string) {
    const oldLen = oldText.length;
    const newLen = newText.length;
    const minLen = Math.min(oldLen, newLen);
    let prefix = 0;
    while (prefix < minLen && oldText.charCodeAt(prefix) === newText.charCodeAt(prefix)) prefix++;
    let suffix = 0;
    while (
        suffix < minLen - prefix &&
        oldText.charCodeAt(oldLen - 1 - suffix) === newText.charCodeAt(newLen - 1 - suffix)
    ) {
        suffix++;
    }
    return { prefix, oldEnd: oldLen - suffix, newEnd: newLen - suffix, oldLen, newLen };
}

export function applyTextEdit(
    ranges: FormatRange[],
    oldText: string,
    newText: string,
    override: TypingOverride = null
): EditResult {
    if (oldText === newText) return { ranges, cursor: newText.length };

    const { prefix, oldEnd, newEnd, oldLen, newLen } = diffPrefixSuffix(oldText, newText);
    const delta = newLen - oldLen;
    const inserted = newEnd - prefix;

    const mapStart = (pos: number) => (pos <= prefix ? pos : pos >= oldEnd ? pos + delta : prefix);
    const mapEnd = (pos: number) => (pos <= prefix ? pos : pos >= oldEnd ? pos + delta : newEnd);

    const inherited: ActiveFormats = { bold: false, italic: false, highlight: false };
    for (const type of FORMAT_TYPES) {
        const before = prefix > 0 && isFullyCovered(ranges, type, prefix - 1, prefix);
        const firstRemoved = oldEnd > prefix && isFullyCovered(ranges, type, prefix, prefix + 1);
        inherited[type] = before || firstRemoved;
    }

    let next: FormatRange[] = ranges
        .map((r) => ({ type: r.type, start: mapStart(r.start), end: mapEnd(r.end) }))
        .filter((r) => r.end > r.start);

    if (inserted > 0) {
        for (const type of FORMAT_TYPES) {
            const want = override && override[type] !== undefined ? Boolean(override[type]) : inherited[type];
            next = want ? addRange(next, type, prefix, newEnd) : removeRange(next, type, prefix, newEnd);
        }
    }

    return { ranges: normalizeRanges(next, newLen), cursor: newEnd };
}

export function trimWithRanges(text: string, ranges: FormatRange[]): { text: string; ranges: FormatRange[] } {
    const lead = text.length - text.trimStart().length;
    const trimmed = text.trim();
    const shifted = ranges.map((r) => ({ type: r.type, start: r.start - lead, end: r.end - lead }));
    return { text: trimmed, ranges: normalizeRanges(shifted, trimmed.length) };
}

export function buildSpans(text: string, ranges: FormatRange[], dumpSnippets: string[] = []): TextSpan[] {
    if (!text) return [];

    const dumpRanges: { start: number; end: number }[] = [];
    for (const d of dumpSnippets) {
        if (!d) continue;
        let idx = text.indexOf(d);
        while (idx !== -1) {
            dumpRanges.push({ start: idx, end: idx + d.length });
            idx = text.indexOf(d, idx + d.length);
        }
    }

    const points = new Set<number>([0, text.length]);
    for (const r of ranges) {
        if (r.start >= 0 && r.start <= text.length) points.add(r.start);
        if (r.end >= 0 && r.end <= text.length) points.add(r.end);
    }
    for (const r of dumpRanges) {
        points.add(r.start);
        points.add(r.end);
    }
    const sorted = Array.from(points).sort((a, b) => a - b);

    const spans: TextSpan[] = [];
    for (let i = 0; i < sorted.length - 1; i++) {
        const start = sorted[i];
        const end = sorted[i + 1];
        if (end <= start) continue;
        const has = (type: FormatType) => ranges.some((r) => r.type === type && r.start <= start && r.end >= end);
        spans.push({
            text: text.slice(start, end),
            isBold: has('bold'),
            isItalic: has('italic'),
            isHighlight: has('highlight'),
            isDump: dumpRanges.some((r) => r.start <= start && r.end >= end),
        });
    }
    return spans;
}

export function legacySnippetsToRanges(
    text: string,
    highlightSnippets: string[] = [],
    boldSnippets: string[] = [],
    italicSnippets: string[] = []
): FormatRange[] {
    const out: FormatRange[] = [];
    const collect = (snippets: string[], type: FormatType) => {
        for (const s of snippets) {
            if (!s) continue;
            let idx = text.indexOf(s);
            while (idx !== -1) {
                out.push({ type, start: idx, end: idx + s.length });
                idx = text.indexOf(s, idx + s.length);
            }
        }
    };
    collect(highlightSnippets, 'highlight');
    collect(boldSnippets, 'bold');
    collect(italicSnippets, 'italic');
    return normalizeRanges(out, text.length);
}

export function getLineRangeAtCursor(text: string, cursor: number): {
    lineStart: number;
    lineEnd: number;
    lineText: string;
} {
    const pos = Math.max(0, Math.min(cursor, text.length));
    const lineStart = pos === 0 ? 0 : text.lastIndexOf('\n', pos - 1) + 1;
    const nextNl = text.indexOf('\n', pos);
    const lineEnd = nextNl === -1 ? text.length : nextNl;
    return { lineStart, lineEnd, lineText: text.slice(lineStart, lineEnd) };
}

export function getCleanPreviewLines(text: string): string[] {
    if (!text) return [];
    return text
        .split('\n')
        .map((line) => {
            const typ = detectTypographicListLine(line);
            if (typ) return line.slice(typ.prefixLen).trim();
            return line.replace(/^(?:#{1,2}\s|>\s|\[[xX ]\]\s|-\s)/, '').trim();
        })
        .filter(Boolean);
}

export function stripBlockPrefixes(text: string): string {
    return getCleanPreviewLines(text).join(' ');
}

export interface TypographicListInfo {
    kind: ListStyleKind;
    prefix: string;
    prefixLen: number;
    num?: number;
}

const GLYPH_LIST_PREFIXES: [ListStyleKind, string][] = [
    ['bullet', '• '],
    ['dash', '– '],
    ['diamond', '◆ '],
    ['square', '▪ '],
    ['bullet', '- '],
];

export function detectTypographicListLine(lineText: string): TypographicListInfo | null {
    for (const [kind, prefix] of GLYPH_LIST_PREFIXES) {
        if (lineText.startsWith(prefix)) return { kind, prefix, prefixLen: prefix.length };
    }
    const numMatch = lineText.match(/^(\d+)\.\s/);
    if (numMatch) {
        return { kind: 'numbered', prefix: numMatch[0], prefixLen: numMatch[0].length, num: parseInt(numMatch[1], 10) };
    }
    return null;
}

const LIST_GLYPH_PREFIX: Record<ListStyleKind, string> = {
    bullet: '• ',
    numbered: '1. ',
    dash: '– ',
    diamond: '◆ ',
    square: '▪ ',
};

function splicePrefix(
    text: string,
    ranges: FormatRange[],
    lineStart: number,
    oldPrefixLen: number,
    newPrefix: string,
    cursor: number
): { text: string; ranges: FormatRange[]; cursor: number } {
    const nextText = text.slice(0, lineStart) + newPrefix + text.slice(lineStart + oldPrefixLen);
    const nextRanges = applyTextEdit(ranges, text, nextText, null).ranges;
    const nextCursor =
        cursor >= lineStart + oldPrefixLen
            ? Math.max(0, cursor + newPrefix.length - oldPrefixLen)
            : lineStart + newPrefix.length;
    return { text: nextText, ranges: nextRanges, cursor: nextCursor };
}

export function toggleTypographicListAtCursor(
    text: string,
    ranges: FormatRange[],
    cursor: number,
    targetKind: ListStyleKind | 'none'
): { text: string; ranges: FormatRange[]; cursor: number } {
    const { lineStart, lineText } = getLineRangeAtCursor(text, cursor);
    const cur = detectTypographicListLine(lineText);

    let newPrefix = '';
    if (targetKind !== 'none' && (!cur || cur.kind !== targetKind)) {
        if (targetKind === 'numbered') {
            if (lineStart > 0) {
                const prevEnd = lineStart - 1;
                const prevStart = prevEnd === 0 ? 0 : text.lastIndexOf('\n', prevEnd - 1) + 1;
                const prevInfo = detectTypographicListLine(text.slice(prevStart, prevEnd));
                newPrefix = `${prevInfo?.kind === 'numbered' ? (prevInfo.num || 1) + 1 : 1}. `;
            } else {
                newPrefix = '1. ';
            }
        } else {
            newPrefix = LIST_GLYPH_PREFIX[targetKind];
        }
    }

    return splicePrefix(text, ranges, lineStart, cur ? cur.prefixLen : 0, newPrefix, cursor);
}

export function findInsertedNewlinePos(oldText: string, newText: string): number {
    if (newText.length <= oldText.length) return -1;
    const { prefix, newEnd } = diffPrefixSuffix(oldText, newText);
    return newText.slice(prefix, newEnd) === '\n' ? prefix : -1;
}

export function handleTypographicListEdit(
    ranges: FormatRange[],
    oldText: string,
    newText: string,
    override: TypingOverride = null
): { text: string; ranges: FormatRange[]; cursor: number; didTransform: boolean } {
    const { prefix, oldEnd, newEnd, newLen } = diffPrefixSuffix(oldText, newText);

    if (oldEnd === prefix && newText.slice(prefix, newEnd) === '\n') {
        const prevLineStart = prefix === 0 ? 0 : newText.lastIndexOf('\n', prefix - 1) + 1;
        const prevLine = newText.slice(prevLineStart, prefix);
        const info = detectTypographicListLine(prevLine);
        if (info) {
            if (prevLine.length === info.prefixLen) {
                const exitedText = oldText.slice(0, prevLineStart) + oldText.slice(prefix);
                const editRes = applyTextEdit(ranges, oldText, exitedText, override);
                return { text: exitedText, ranges: editRes.ranges, cursor: prevLineStart, didTransform: true };
            }
            const nextPrefix = info.kind === 'numbered' ? `${(info.num || 1) + 1}. ` : info.prefix;
            const continuedText = newText.slice(0, prefix + 1) + nextPrefix + newText.slice(prefix + 1);
            const editRes = applyTextEdit(ranges, oldText, continuedText, override);
            return { text: continuedText, ranges: editRes.ranges, cursor: prefix + 1 + nextPrefix.length, didTransform: true };
        }
    }

    if (oldEnd === prefix + 1 && newEnd === prefix && oldText[prefix] === ' ') {
        const lineStart = prefix === 0 ? 0 : newText.lastIndexOf('\n', prefix - 1) + 1;
        const nextNl = newText.indexOf('\n', prefix);
        const lineAfterCursor = newText.slice(prefix, nextNl === -1 ? newLen : nextNl);
        const barePrefix = newText.slice(lineStart, prefix);
        const isBareMarker =
            GLYPH_LIST_PREFIXES.some(([, p]) => p.trimEnd() === barePrefix) || /^\d+\.$/.test(barePrefix);
        if (lineAfterCursor.length === 0 && isBareMarker) {
            const clearedText = newText.slice(0, lineStart) + newText.slice(prefix);
            const editRes = applyTextEdit(ranges, oldText, clearedText, override);
            return { text: clearedText, ranges: editRes.ranges, cursor: lineStart, didTransform: true };
        }
    }

    const base = applyTextEdit(ranges, oldText, newText, override);
    return { text: newText, ranges: base.ranges, cursor: base.cursor, didTransform: false };
}

export type ListStyleKind = 'bullet' | 'numbered' | 'dash' | 'diamond' | 'square';
export type BlockKind = 'text' | 'todo' | ListStyleKind | 'image';

export interface EditorBlock {
    id: string;
    kind: BlockKind;
    text?: string;
    checked?: boolean;
    formats?: FormatRange[];
    photo?: number | string;
}

export function isListBlockKind(kind: BlockKind): kind is ListStyleKind {
    return (
        kind === 'bullet' ||
        kind === 'numbered' ||
        kind === 'dash' ||
        kind === 'diamond' ||
        kind === 'square'
    );
}

export function makeBlockId(): string {
    return `blk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function sliceRangesBetween(
    ranges: FormatRange[],
    startOffset: number,
    endOffset: number
): FormatRange[] {
    if (endOffset <= startOffset || ranges.length === 0) return [];
    const sliced: FormatRange[] = [];
    for (const r of ranges) {
        if (r.end <= startOffset || r.start >= endOffset) continue;
        sliced.push({
            type: r.type,
            start: Math.max(0, r.start - startOffset),
            end: Math.min(endOffset - startOffset, r.end - startOffset),
        });
    }
    return normalizeRanges(sliced, endOffset - startOffset);
}

export function blocksFromEntryData(
    savedBlocks?: EditorBlock[],
    text?: string,
    formats: FormatRange[] = [],
    photos: (number | string)[] = []
): EditorBlock[] {
    if (Array.isArray(savedBlocks) && savedBlocks.length > 0) {
        const normalized: EditorBlock[] = [];
        let numCounter = 0;
        for (const raw of savedBlocks) {
            if (isListBlockKind(raw.kind)) {
                let prefix = LIST_GLYPH_PREFIX[raw.kind];
                if (raw.kind === 'numbered') {
                    numCounter += 1;
                    prefix = `${numCounter}. `;
                } else {
                    numCounter = 0;
                }
                const itemText = raw.text || '';
                const shiftedFormats = (Array.isArray(raw.formats) ? raw.formats : []).map((r) => ({
                    ...r,
                    start: r.start + prefix.length,
                    end: r.end + prefix.length,
                }));
                const prev = normalized[normalized.length - 1];
                if (prev && prev.kind === 'text') {
                    const prevLen = (prev.text || '').length;
                    const joinOffset = prevLen + 1;
                    prev.text = `${prev.text || ''}\n${prefix}${itemText}`;
                    prev.formats = normalizeRanges(
                        [
                            ...(prev.formats || []),
                            ...shiftedFormats.map((r) => ({
                                ...r,
                                start: r.start + joinOffset,
                                end: r.end + joinOffset,
                            })),
                        ],
                        prev.text.length
                    );
                } else {
                    normalized.push({
                        id: raw.id || makeBlockId(),
                        kind: 'text',
                        text: `${prefix}${itemText}`,
                        formats: shiftedFormats,
                    });
                }
                continue;
            }
            numCounter = 0;
            normalized.push({
                ...raw,
                id: raw.id || makeBlockId(),
                formats: Array.isArray(raw.formats) ? raw.formats.map((f) => ({ ...f })) : [],
            });
        }
        const hasTextBlock = normalized.some((b) => b.kind !== 'image');
        if (!hasTextBlock) {
            normalized.push({ id: makeBlockId(), kind: 'text', text: '', formats: [] });
        }
        return normalized;
    }

    const result: EditorBlock[] = [];
    const safeText = text || '';

    if (safeText.length > 0) {
        const lines = safeText.split('\n');
        let offset = 0;
        let paragraphAcc = '';
        let paragraphStart = 0;
        let hasOpenPara = false;

        const flushParagraph = (endOffset: number) => {
            if (!hasOpenPara) return;
            result.push({
                id: makeBlockId(),
                kind: 'text',
                text: paragraphAcc,
                formats: sliceRangesBetween(formats, paragraphStart, endOffset),
            });
            paragraphAcc = '';
            hasOpenPara = false;
        };

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const todoMatch = line.match(/^\[([xX ])\]\s/);
            const lineStart = offset;
            const lineEnd = offset + line.length;

            if (todoMatch) {
                flushParagraph(Math.max(0, lineStart - 1));
                const contentStart = lineStart + 4;
                result.push({
                    id: makeBlockId(),
                    kind: 'todo',
                    checked: todoMatch[1].toLowerCase() === 'x',
                    text: line.slice(4),
                    formats: sliceRangesBetween(formats, contentStart, lineEnd),
                });
            } else {
                const cleanLine = line.replace(/^(?:#{1,2}|>)\s/, '');
                if (!hasOpenPara) {
                    hasOpenPara = true;
                    paragraphStart = lineStart + (line.length - cleanLine.length);
                    paragraphAcc = cleanLine;
                } else {
                    paragraphAcc += '\n' + cleanLine;
                }
            }
            offset += line.length + 1;
        }
        flushParagraph(safeText.length);
    }

    for (const p of photos) {
        result.push({ id: makeBlockId(), kind: 'image', photo: p });
    }

    if (result.length === 0 || result[result.length - 1].kind === 'image') {
        result.push({ id: makeBlockId(), kind: 'text', text: '', formats: [] });
    }

    return result;
}

export function serializeBlocksForSave(blocks: EditorBlock[]): {
    body: string;
    formats: FormatRange[];
    photos: (number | string)[];
    blocks: EditorBlock[];
} {
    const cleanedBlocks: EditorBlock[] = [];
    for (let i = 0; i < blocks.length; i++) {
        const b = blocks[i];
        if (b.kind === 'image') {
            if (b.photo !== undefined) cleanedBlocks.push(b);
            continue;
        }
        const raw = b.text || '';
        const isOnlyTrailingEmpty =
            i === blocks.length - 1 &&
            b.kind === 'text' &&
            raw.trim().length === 0 &&
            cleanedBlocks.some((prev) => prev.kind !== 'image' || prev.kind === 'image');
        if (isOnlyTrailingEmpty && cleanedBlocks.length > 0) {
            continue;
        }
        cleanedBlocks.push({
            ...b,
            text: raw,
            formats: Array.isArray(b.formats) ? normalizeRanges(b.formats, raw.length) : [],
        });
    }

    const photos: (number | string)[] = [];
    const textParts: string[] = [];
    const flatFormats: FormatRange[] = [];
    let cursorOffset = 0;

    for (const b of cleanedBlocks) {
        if (b.kind === 'image') {
            if (b.photo !== undefined) photos.push(b.photo);
            continue;
        }
        const txt = (b.text || '').trimEnd();
        const trimmedStartLen = (b.text || '').length;
        const blockFormats = normalizeRanges(b.formats || [], txt.length <= trimmedStartLen ? txt.length : trimmedStartLen);
        if (txt.length > 0 || b.kind !== 'text') {
            if (textParts.length > 0) {
                cursorOffset += 1;
            }
            textParts.push(txt);
            for (const r of blockFormats) {
                if (r.end <= txt.length) {
                    flatFormats.push({
                        type: r.type,
                        start: cursorOffset + r.start,
                        end: cursorOffset + r.end,
                    });
                }
            }
            cursorOffset += txt.length;
        }
    }

    const rawBody = textParts.join('\n');
    const trimmed = trimWithRanges(rawBody, flatFormats);

    return {
        body: trimmed.text,
        formats: trimmed.ranges,
        photos,
        blocks: cleanedBlocks,
    };
}
