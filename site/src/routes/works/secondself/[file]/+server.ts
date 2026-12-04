import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

// Bundle these files into the server so Cloudflare serves them through the gallery gate.
const directory = '/artworks/secondself/';
const files = import.meta.glob<string>('/artworks/secondself/*.{html,js}', {
	eager: true,
	query: '?raw',
	import: 'default'
});

async function htmlPage(file: string) {
	// A sandboxed frame can load the page with the viewer's session, then lose
	// access to its scripts. Bundle the local scripts into that same response.
	const body = files[directory + file]
		.replaceAll('\r\n', '\n')
		.replace(/<script src="([\w-]+\.js)"><\/script>/g, (_tag, name) => {
			const script = files[directory + name].replaceAll('\r\n', '\n');
			return `<script>${script.replace(/<\/script/gi, '<\\/script')}</script>`;
		});
	const hashes = await Promise.all(
		Array.from(body.matchAll(/<script>([\s\S]*?)<\/script>/g), async ([, script]) => {
			const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(script));
			return `'sha256-${btoa(String.fromCharCode(...new Uint8Array(digest)))}'`;
		})
	);
	return { body, hashes: hashes.join(' ') };
}

export const GET: RequestHandler = async ({ params }) => {
	const body = files[directory + params.file];
	if (body === undefined) error(404, 'no such artwork file');

	const html = params.file.endsWith('.html');
	const headers = new Headers({
		'content-type': html ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8',
		'cache-control': 'private, no-store'
	});
	if (html) {
		const page = await htmlPage(params.file);
		headers.set(
			'content-security-policy',
			`default-src 'none'; script-src ${page.hashes}; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'self'`
		);
		return new Response(page.body, { headers });
	}
	return new Response(body, { headers });
};
