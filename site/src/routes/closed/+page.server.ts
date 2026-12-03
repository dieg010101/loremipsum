import { redirect } from '@sveltejs/kit';
import { safeReturn } from '$lib/server/gate';
import type { PageServerLoad } from './$types';

// the card every visitor sees while the password page is on (hooks.server.ts shows it
// at whatever address they asked for). with the site open, it's only there for the
// studio's preview; anyone else goes home.
export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
	if (!locals.gate && !locals.preview) redirect(307, '/');
	setHeaders({ 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' });
	return {
		to: safeReturn(url.searchParams.get('to')),
		description: 'lorem ipsum art group is not open yet.'
	};
};
