import { createClient, type SanityClient } from '@sanity/client';
import type { Cookies } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { previewToken } from './preview';
import { toParagraphs } from './content/sanity';
import type { Rich } from '$lib/types';

// the password page: before the gallery opens, every address shows one card, "lorem
// ipsum art group is not open yet.", and only people with the password see the site.
//
// it's switched on and off in the studio ("Password page"), and the password is kept
// there too. the dataset is public, so that document lives at an id with a dot in it
// ("secret.passwordPage"): sanity never serves those without a token, the same way it
// keeps drafts private. the site reads it with the viewer token, on the server only.
//
// the gate itself is in hooks.server.ts, before any page loads its data, so nothing
// from sanity reaches a visitor while the site is closed.

export const GATE_ID = 'secret.passwordPage';
/** the cookie a visitor gets with the right password. */
export const PASS_COOKIE = 'lorem-pass';

export type Gate = { on: boolean; password: string; letter: Rich[] };

/** what the card says until the studio says otherwise. */
export const LETTER: Rich[] = [
	[{ text: 'dear friends,' }],
	[
		{
			text: 'on december 7 we open an online gallery of our own. we hope you’ll come see the first show.'
		}
	],
	[{ text: 'yours,\n' }, { text: 'lorem ipsum', strong: true }, { text: ' art group' }]
];

const OFF: Gate = { on: false, password: '', letter: LETTER };
const DAYS = 30;
// a switch in the studio reaches the site within this, plus however long the edge has a
// page cached (pages are never cached while the gate is on, see hooks.server.ts).
const FRESH_MS = 15_000;

let client: SanityClient | null = null;
let memo: { at: number; gate: Gate } | null = null;

/** whether the password page is on, and its password. read fresh at most every 15 s. */
export async function readGate(): Promise<Gate> {
	if (memo && Date.now() - memo.at < FRESH_MS) return memo.gate;
	const token = previewToken();
	if (!token || !env.SANITY_PROJECT_ID) return OFF; // can't read it: the site stays open.
	try {
		client ??= createClient({
			projectId: env.SANITY_PROJECT_ID,
			dataset: env.SANITY_DATASET || 'production',
			apiVersion: '2025-02-19',
			useCdn: false,
			token,
			perspective: 'published'
		});
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const doc = await client.fetch<{ on?: boolean; password?: string; letter?: any[] } | null>(
			`*[_id == $id][0]{ on, password, letter }`,
			{ id: GATE_ID }
		);
		const letter = toParagraphs(doc?.letter).filter((p) => p.some((s) => s.text.trim()));
		const gate = {
			on: doc?.on === true,
			password: (doc?.password ?? '').trim(),
			letter: letter.length ? letter : LETTER
		};
		memo = { at: Date.now(), gate };
		return gate;
	} catch (error) {
		// sanity didn't answer: keep whatever we knew last.
		console.error('password page', error);
		return memo?.gate ?? OFF;
	}
}

async function mac(value: string) {
	const key = await crypto.subtle.importKey(
		'raw',
		new TextEncoder().encode(`lorem-pass:${previewToken()}`),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign']
	);
	const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
	return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/=+$/, '');
}

const OPTIONS = {
	path: '/',
	httpOnly: true,
	secure: true,
	sameSite: 'lax',
	maxAge: DAYS * 86400
} as const;

/** the right password? compared by signature, so how long it takes says nothing. */
export async function passwordMatches(given: string, gate: Gate) {
	if (!gate.password) return false;
	return (await mac(`pw:${given.trim()}`)) === (await mac(`pw:${gate.password}`));
}

/** let this browser in for 30 days. the cookie is tied to the password: change it in
 *  the studio and everyone who had the old one sees the card again. */
export async function letIn(cookies: Cookies, gate: Gate) {
	const until = String(Date.now() + DAYS * 86400_000);
	cookies.set(PASS_COOKIE, `${until}.${await mac(`${until}:${gate.password}`)}`, OPTIONS);
}

export function shutOut(cookies: Cookies) {
	cookies.delete(PASS_COOKIE, OPTIONS);
}

/** this browser has the password (and it's still the current one). */
export async function hasPassword(cookies: Cookies, gate: Gate) {
	const value = cookies.get(PASS_COOKIE);
	if (!value || !gate.password) return false;
	const [until, sig] = value.split('.');
	if (!until || !sig || Number(until) < Date.now()) return false;
	return sig === (await mac(`${until}:${gate.password}`));
}

/** where to go once you're in: an address on this site, never the card itself. */
export function safeReturn(to: string | null | undefined) {
	if (!to || !to.startsWith('/') || to.startsWith('//') || to.startsWith('/\\')) return '/';
	if (/^\/(closed|enter)(\/|\?|$)/.test(to)) return '/';
	return to.slice(0, 500);
}

/** what a visitor can still reach while the site is closed: the card, the password,
 *  the newsletter (and the links in its emails), and the studio's preview. */
export function openWhileClosed(pathname: string) {
	return (
		pathname === '/closed' ||
		pathname === '/enter' ||
		pathname === '/newsletter' ||
		pathname.startsWith('/newsletter/') ||
		pathname.startsWith('/preview/')
	);
}
