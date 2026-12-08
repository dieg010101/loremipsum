import type { Work } from './types';

export function workHref(work: Work) {
	if (work.exhibition) return `/exhibitions/${work.exhibition.number}/${work.index}`;
	return work.store ? `/webstore/${work.store.slug}` : '/index';
}

export function inExhibitionHref(work: Work) {
	return work.exhibition
		? `/exhibitions/${work.exhibition.number}#work-${work.index}`
		: workHref(work);
}

export function workKey(work: Work) {
	if (work.exhibition) return `${work.exhibition.number}.${work.index}`;
	return `store/${work.store?.slug ?? ''}`;
}

export function askHref(work: Work) {
	return `/contact?work=${encodeURIComponent(workKey(work))}`;
}

export function buyHref(work: Work) {
	return work.checkoutUrl ?? `/contact?work=${encodeURIComponent(workKey(work))}&buy=1`;
}

export function recordHref(work: Work) {
	return `${workHref(work)}#record`;
}

export const MEDIUM_NAME: Record<Work['medium'], string> = {
	image: 'image',
	text: 'text',
	sound: 'sound',
	video: 'video',
	pdf: 'pdf',
	website: 'website'
};
