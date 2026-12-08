import type { Rich, Span } from './types';

export function rich(source: string): Rich {
	const spans: Span[] = [];
	const pattern = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
	let last = 0;
	for (const match of source.matchAll(pattern)) {
		if (match.index > last) spans.push({ text: source.slice(last, match.index) });
		const [, label, href, strong, em] = match;
		if (href) spans.push(...rich(label).map((span) => ({ ...span, href })));
		else if (strong) spans.push({ text: strong, strong: true });
		else spans.push({ text: em, em: true });
		last = match.index + match[0].length;
	}
	if (last < source.length) spans.push({ text: source.slice(last) });
	return spans;
}

export function plain(text: Rich | null | undefined): string {
	return (text ?? []).map((s) => s.text).join('');
}

export function wordCount(paragraphs: { text: Rich }[]): number {
	return paragraphs.reduce((n, p) => n + plain(p.text).split(/\s+/).filter(Boolean).length, 0);
}
