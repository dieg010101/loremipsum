import { createClient, type SanityClient } from '@sanity/client';
import type { Cookies } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { previewToken } from './preview';
import { toParagraphs } from './content/sanity';
import type { Rich } from '$lib/types';

export const GATE_ID = 'secret.passwordPage';
export const PASS_COOKIE = 'lorem-pass';

export type Gate = { on: boolean; password: string; letter: Rich[] };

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
const FRESH_MS = 15_000;

let client: SanityClient | null = null;
let memo: { at: number; gate: Gate } | null = null;

export async function readGate(): Promise<Gate> {
	if (memo && Date.now() - memo.at < FRESH_MS) return memo.gate;
	const token = previewToken();
	if (!token || !env.SANITY_PROJECT_ID) return OFF;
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

export async function passwordMatches(given: string, gate: Gate) {
	if (!gate.password) return false;
	return (await mac(`pw:${given.trim()}`)) === (await mac(`pw:${gate.password}`));
}

export async function letIn(cookies: Cookies, gate: Gate) {
	const until = String(Date.now() + DAYS * 86400_000);
	cookies.set(PASS_COOKIE, `${until}.${await mac(`${until}:${gate.password}`)}`, OPTIONS);
}

export function shutOut(cookies: Cookies) {
	cookies.delete(PASS_COOKIE, OPTIONS);
}

export async function hasPassword(cookies: Cookies, gate: Gate) {
	const value = cookies.get(PASS_COOKIE);
	if (!value || !gate.password) return false;
	const [until, sig] = value.split('.');
	if (!until || !sig || Number(until) < Date.now()) return false;
	return sig === (await mac(`${until}:${gate.password}`));
}

export function safeReturn(to: string | null | undefined) {
	if (!to || !to.startsWith('/') || to.startsWith('//') || to.startsWith('/\\')) return '/';
	if (/^\/(closed|enter)(\/|\?|$)/.test(to)) return '/';
	return to.slice(0, 500);
}

export function openWhileClosed(pathname: string) {
	return (
		pathname === '/closed' ||
		pathname === '/enter' ||
		pathname === '/newsletter' ||
		pathname.startsWith('/newsletter/') ||
		pathname.startsWith('/preview/')
	);
}
