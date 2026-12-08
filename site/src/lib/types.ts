export type Span = {
	text: string;
	em?: boolean;
	strong?: boolean;
	href?: string;
};

export type Rich = Span[];

export type Image = {
	src: string;
	srcset: string;
	full: string;
	fullSrcset: string;
	width: number;
	height: number;
	color: string;
	alt: string;
	size: string | null;
};

export type FileLink = { url: string; bytes: number | null; pages?: number | null };

export type Medium = 'image' | 'text' | 'sound' | 'video' | 'pdf' | 'website';

export type Sale =
	| { kind: 'notForSale' }
	| { kind: 'sold' }
	| { kind: 'reserved'; until: string }
	| { kind: 'free'; label?: string | null }
	| { kind: 'onRequest'; edition?: string | null }
	| { kind: 'available'; amount: number; edition?: string | null; per?: string | null };

export type Paragraph = { text: Rich; note?: Rich | null };

export type Track = { lang: string; label: string; src: string };

export type Work = {
	id?: string;
	index: number;
	number: string;
	exhibition: { number: number; title: string } | null;
	artist: ArtistRef;
	title: string;
	year: string;
	medium: Medium;
	lines: string[];
	note: Rich | null;
	sale: Sale;
	checkoutUrl: string | null;
	image: Image | null;
	text: {
		paragraphs: Paragraph[];
		excerpt: number;
		moreWords: number | null;
		pdf: FileLink | null;
		original: { label: string; href: string } | null;
	} | null;
	sound: {
		src: string;
		duration: number;
		sides: string | null;
		transcript: Rich[] | null;
		download: FileLink | null;
	} | null;
	video: {
		src: string;
		duration: number;
		loop: boolean;
		tracks: Track[];
		download: FileLink | null;
	} | null;
	pdf: { file: FileLink; cover: Image | null; title: string } | null;
	website: {
		url: string;
		source: string | null;
		note: string | null;
		needsComputer: boolean;
	} | null;
	record: {
		added: string;
		file: { name: string; width: number; height: number; bytes: number } | null;
		sha256: string | null;
		photograph: string | null;
		provenance: string;
		rights: string;
	};
	store: StoreInfo | null;
};

export type StoreInfo = {
	slug: string;
	category: 'painting' | 'print' | 'book' | 'other';
	size: string | null;
	edition: string | null;
	about: Rich[] | null;
	added: string;
};

export type ArtistRef = { name: string; slug: string; sortName?: string | null };

export type Chapter = {
	number: number;
	artist: ArtistRef & {
		id?: string;
		bio: Rich | null;
		website: string | null;
		instagram: string | null;
		about: Rich | null;
	};
	works: Work[];
};

export type Exhibition = {
	id?: string;
	number: number;
	title: string;
	opens: string;
	newFor: number;
	status: 'announced' | 'open';
	ready?: boolean;
	withLines: string;
	organisedBy: Rich;
	languages: Rich;
	text: Rich[];
	signature: string | null;
	summary: string;
	announcedWith: string | null;
	chapters: Chapter[];
	files: {
		pdf: FileLink | null;
		zip: FileLink | null;
		zipBytes: number | null;
		pressRelease: FileLink | null;
		list: FileLink | null;
	};
	colophon: {
		translations: string | null;
		images: string | null;
		thanks: string | null;
		press: Rich | null;
	};
	updated: string;
};

export type ExhibitionSummary = {
	number: number;
	title: string;
	opens: string;
	newFor: number;
	artists: string[];
	credit: string | null;
	ready?: boolean;
};

export type BookEntry = {
	id: string;
	line: string;
	name: string | null;
	city: string | null;
	date: string;
};

export type JournalEntry = {
	slug: string;
	date: string;
	title: string;
	kind: 'letter' | 'essay' | 'conversation' | 'press' | 'pdf';
	author: string | null;
	href: string | null;
};

export type JournalPost = JournalEntry & {
	byline: Rich;
	paragraphs: Paragraph[];
};

export type Section = { heading: string; body: Rich[] };

export type Page = { intro: Rich; sections: Section[]; updated: string };

export type Settings = {
	email: string;
	instagram: string;
	description: string;
	shortDescription: string;
	moneySplit: Rich[];
	shipping: Rich[];
	shipsFrom: string;
	storeIntro: string;
	journalIntro: string;
	contactAside: Rich[];
};
