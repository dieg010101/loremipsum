import { redirect } from '@sveltejs/kit';
import { readGate, safeReturn } from '$lib/server/gate';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
	if (!locals.gate && !locals.preview) redirect(307, '/');
	setHeaders({ 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' });
	const { letter } = await readGate();
	return {
		letter,
		to: safeReturn(url.searchParams.get('to')),
		description: letter
			.map((p) => p.map((s) => s.text).join(''))
			.join(' ')
			.replace(/\s+/g, ' ')
			.slice(0, 200)
	};
};
