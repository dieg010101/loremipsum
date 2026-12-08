import type { ArtistRef } from './types';

// alphabetical order goes by surname, as in an index (chicago manual of style): an artist's
// "sort as" from the studio ("Castellanos de León, Roma"), or, without one, the last word first.
export function sortName(artist: Pick<ArtistRef, 'name' | 'sortName'>): string {
	if (artist.sortName?.trim()) return artist.sortName.trim();
	const words = artist.name.trim().split(/\s+/);
	return words.length < 2 ? artist.name.trim() : `${words.at(-1)}, ${words.slice(0, -1).join(' ')}`;
}
