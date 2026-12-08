import type { Cookies } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';

export const PREVIEW_COOKIE = 'lorem-preview';
export const AS_OF_COOKIE = 'lorem-preview-as-of';

export const STUDIO_ORIGINS = [
	'https://loremipsumcms.sanity.studio',
	'https://www.sanity.io',
	'http://localhost:3333'
];

const HOURS = 8;

const OPTIONS = {
	path: '/',
	httpOnly: true,
	secure: true,
	sameSite: 'none',
	partitioned: true,
	maxAge: HOURS * 3600
} as const;

export const previewToken = () => env.SANITY_VIEWER_TOKEN || '';

async function sign(value: string) {
	const key = await crypto.subtle.importKey(
		'raw',
		new TextEncoder().encode(`lorem-preview:${previewToken()}`),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign']
	);
	const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
	return btoa(String.fromCharCode(...new Uint8Array(mac))).replace(/=+$/, '');
}

export async function startPreview(cookies: Cookies) {
	const until = String(Date.now() + HOURS * 3600_000);
	cookies.set(PREVIEW_COOKIE, `${until}.${await sign(until)}`, OPTIONS);
}

export function endPreview(cookies: Cookies) {
	cookies.delete(PREVIEW_COOKIE, OPTIONS);
	cookies.delete(AS_OF_COOKIE, OPTIONS);
}

export function setAsOf(cookies: Cookies, iso: string | null) {
	if (iso) cookies.set(AS_OF_COOKIE, iso, OPTIONS);
	else cookies.delete(AS_OF_COOKIE, OPTIONS);
}

export async function readPreview(cookies: Cookies): Promise<App.Locals['preview']> {
	const value = cookies.get(PREVIEW_COOKIE);
	if (!value || !previewToken()) return null;
	const [until, mac] = value.split('.');
	if (!until || !mac || Number(until) < Date.now() || mac !== (await sign(until))) return null;
	const asOf = cookies.get(AS_OF_COOKIE);
	return { asOf: asOf && !Number.isNaN(Date.parse(asOf)) ? asOf : null };
}
