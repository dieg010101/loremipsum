import { page } from '$app/state';
import { createDataAttribute } from '@sanity/visual-editing/create-data-attribute';

export const STUDIO_URL = 'https://loremipsumcms.sanity.studio';

export function edit(type: string, id: string | null | undefined, path: string) {
	if (!page.data.preview || !id) return undefined;
	return createDataAttribute({
		baseUrl: STUDIO_URL,
		id: id.replace(/^drafts\./, ''),
		type,
		path
	}).toString();
}
