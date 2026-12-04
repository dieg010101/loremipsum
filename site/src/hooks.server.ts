import { redirect, type Handle } from '@sveltejs/kit';
import { isLanguage } from '$lib/languages';
import { readPreview, STUDIO_ORIGINS } from '$lib/server/preview';
import { hasPassword, openWhileClosed, readGate } from '$lib/server/gate';

const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' };

export const handle: Handle = async ({ event, resolve }) => {
	const { pathname, search } = event.url;

	const short = pathname.match(/^\/e\/(\d+)(\/\d+)?\/?$/);
	if (short) redirect(301, `/exhibitions/${short[1]}${short[2] ?? ''}${search}`);

	if (
		pathname === '/works' ||
		(pathname.startsWith('/works/') && !pathname.startsWith('/works/secondself/')) ||
		pathname === '/portfolio'
	)
		redirect(301, '/index');
	if (pathname.startsWith('/gallery/')) redirect(301, '/index');
	if (pathname.startsWith('/webstore/coming-soon')) redirect(301, '/webstore');
	if (pathname === '/journal' || pathname.startsWith('/journal/'))
		redirect(301, `/letters${pathname.slice('/journal'.length)}${search}`);

	const asked = event.url.searchParams.get('lang');
	const lang = isLanguage(asked) ? asked : 'en';
	event.locals.lang = lang;
	event.locals.preview = await readPreview(event.cookies);

	// the password page (see $lib/server/gate). the studio's preview always gets in.
	const gate = await readGate();
	const inside = !gate.on || !!event.locals.preview || (await hasPassword(event.cookies, gate));
	event.locals.gate = gate.on ? { inside } : null;

	if (!inside && !openWhileClosed(pathname)) {
		if (pathname === '/robots.txt')
			return new Response('User-agent: *\nDisallow: /\n', {
				headers: { 'content-type': 'text/plain', ...NO_STORE }
			});
		if (event.request.method !== 'GET' && event.request.method !== 'HEAD')
			return new Response('not open yet.', { status: 403, headers: NO_STORE });
		// every other address shows the card, where it was asked for: "/" as itself,
		// anything else as not found. the query is kept (a newsletter answer comes back in it).
		const card = new URL(`/closed${search}`, event.url);
		card.searchParams.set('to', pathname + search);
		const shown = await event.fetch(card, { headers: { accept: 'text/html' } });
		const headers = new Headers(shown.headers);
		for (const [k, v] of Object.entries(NO_STORE)) headers.set(k, v);
		return new Response(shown.body, { status: pathname === '/' ? 200 : 404, headers });
	}

	const response = await resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', lang)
	});

	response.headers.set('x-content-type-options', 'nosniff');
	response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
	response.headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
	// while the site is closed nothing is cached: a page someone with the password sees
	// must never be kept at the edge and handed to the next visitor.
	if (gate.on) for (const [k, v] of Object.entries(NO_STORE)) response.headers.set(k, v);
	if (event.locals.preview) {
		response.headers.set('cache-control', 'private, no-store');
		const csp = response.headers.get('content-security-policy');
		if (csp)
			response.headers.set(
				'content-security-policy',
				csp
					.replace(/frame-ancestors [^;]*/, `frame-ancestors 'self' ${STUDIO_ORIGINS.join(' ')}`)
					.replace(/connect-src ([^;]*)/, `connect-src $1 https://*.api.sanity.io`)
			);
	} else if (!response.headers.has('x-frame-options') && !pathname.startsWith('/demo/'))
		response.headers.set('x-frame-options', 'SAMEORIGIN');

	return response;
};
