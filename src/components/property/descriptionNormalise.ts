/** Editorial normalisation helpers for stored Tiptap descriptions (render time only). */
export interface JSONContent {
    type?: string;
    attrs?: Record<string, unknown>;
    content?: JSONContent[];
    marks?: { type: string; attrs?: Record<string, unknown> }[];
    text?: string;
}

export const hasMark = (node: JSONContent, mark: string) => Boolean(node.marks?.some((m) => m.type === mark));

/** Plain text of a node and its children. */
export function textOf(node: JSONContent): string {
    if (node.type === 'text') return node.text ?? '';
    return (node.content ?? []).map(textOf).join('');
}

/** True when every visible character of the paragraph is bold. */
export function isAllBold(node: JSONContent): boolean {
    const texts = (node.content ?? []).filter((child) => child.type === 'text' && (child.text ?? '').trim());
    return texts.length > 0 && texts.every((child) => hasMark(child, 'bold'));
}

/** "Ocean views | Natural beauty | Investment" → ['Ocean views', 'Natural beauty', 'Investment']; null otherwise. */
export function pipePoints(text: string): string[] | null {
    if (!text.includes('|')) return null;
    const parts = text.split('|').map((part) => part.trim()).filter(Boolean);
    return parts.length >= 2 && parts.every((part) => part.length <= 80) ? parts : null;
}

/** Description heading level → rendered level: never above h3. */
export function headingTag(level: unknown): 'h3' | 'h4' {
    const n = typeof level === 'number' ? level : 2;
    return n <= 2 ? 'h3' : 'h4';
}
