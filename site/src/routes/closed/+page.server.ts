import { redirect } from '@sveltejs/kit';
import { readGate, safeReturn } from '$lib/server/gate';
import type { PageServerLoad } from './$types';

// the card every visitor sees while the password page is on (hooks.server.ts shows it
// at whatever address they asked for). with the site open, it's only there for the
// studio's preview; anyone else goes home.
export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
	if (!locals.gate && !locals.preview) redirect(307, '/');
	setHeaders({ 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' });
	const { letter } = await readGate();
	return {
		letter,
		to: safeReturn(url.searchParams.get('to')),
		// what a link to the site shows: the letter, as one line.
		description: letter
			.map((p) => p.map((s) => s.text).join(''))
			.join(' ')
			.replace(/\s+/g, ' ')
			.slice(0, 200)
	};
};
