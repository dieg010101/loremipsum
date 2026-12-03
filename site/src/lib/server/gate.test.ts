import { describe, expect, it } from 'vitest';
import { openWhileClosed, safeReturn } from './gate';

describe('safeReturn', () => {
	it('keeps an address on this site', () => {
		expect(safeReturn('/exhibitions/14?x=1')).toBe('/exhibitions/14?x=1');
	});
	it('never leaves the site', () => {
		for (const to of ['//evil.example', '/\\evil.example', 'https://evil.example', '', null])
			expect(safeReturn(to)).toBe('/');
	});
	it('never returns to the card itself', () => {
		expect(safeReturn('/closed?to=/')).toBe('/');
		expect(safeReturn('/enter')).toBe('/');
		expect(safeReturn('/enterprise')).toBe('/enterprise');
	});
});

describe('openWhileClosed', () => {
	it('lets through only the card, the password, the newsletter and preview', () => {
		for (const p of ['/closed', '/enter', '/newsletter', '/newsletter/confirm', '/preview/enable'])
			expect(openWhileClosed(p)).toBe(true);
		for (const p of ['/', '/exhibitions/1', '/rss.xml', '/contact', '/newsletters', '/enter/x'])
			expect(openWhileClosed(p)).toBe(false);
	});
});
