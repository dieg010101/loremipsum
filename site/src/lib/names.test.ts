import { describe, expect, it } from 'vitest';
import { sortName } from './names';

describe('sortName', () => {
	it('uses the studio\'s "sort as" when there is one', () => {
		expect(
			sortName({ name: 'Roma Castellanos de León', sortName: 'Castellanos de León, Roma' })
		).toBe('Castellanos de León, Roma');
	});
	it('otherwise puts the last word first', () => {
		expect(sortName({ name: 'Peter Cepeda' })).toBe('Cepeda, Peter');
		expect(sortName({ name: 'Hugo Adrian Marin', sortName: '' })).toBe('Marin, Hugo Adrian');
		expect(sortName({ name: 'Madonna' })).toBe('Madonna');
	});
});
