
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

export function applyTextEdit(
    ranges: FormatRange[],
    oldText: string,
    newText: string,
    override: TypingOverride = null
): EditResult {
    if (oldText === newText) return { ranges, cursor: newText.length };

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

    const oldEnd = oldLen - suffix;
    const newEnd = newLen - suffix;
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