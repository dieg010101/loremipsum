export const LANGUAGES = ['en', 'fr', 'es', 'it'] as const;
export type Language = (typeof LANGUAGES)[number];

export const LANGUAGE_NAMES: Record<Language, string> = {
	en: 'english',
	fr: 'français',
	es: 'español',
	it: 'italiano'
};

export const TRANSLATED: readonly Language[] = ['en'];

export const isLanguage = (value: unknown): value is Language =>
	TRANSLATED.includes(value as Language);

export function untranslated(href: string | null | undefined) {
	const lang = href?.match(/^\?lang=([a-z]{2})$/)?.[1];
	return lang !== undefined && !isLanguage(lang);
}
