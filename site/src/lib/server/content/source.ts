import type {
	BookEntry,
	Exhibition,
	ExhibitionSummary,
	JournalEntry,
	JournalPost,
	Page,
	Rich,
	Settings,
	Work
} from '$lib/types';

export type NewBookEntry = { line: string; name: string | null; city: string | null };

export interface ContentSource {
	now(): Date;
	settings(): Promise<Settings>;
	home(): Promise<Rich[]>;
	updated(): Promise<string>;
	exhibitions(): Promise<ExhibitionSummary[]>;
	exhibition(number: number): Promise<Exhibition | null>;
	works(): Promise<Work[]>;
	store(): Promise<Work[]>;
	storeItem(slug: string): Promise<Work | null>;
	journal(): Promise<JournalEntry[]>;
	journalPost(slug: string): Promise<JournalPost | null>;
	page(name: 'about' | 'privacy'): Promise<Page | null>;
	book(exhibition: number): Promise<BookEntry[]>;
	sign(exhibition: number, entry: NewBookEntry, tokenHash: string): Promise<{ id: string }>;
	takeDown(id: string, tokenHash: string): Promise<boolean>;
}
