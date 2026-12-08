import { fail, redirect } from '@sveltejs/kit';
import { letIn, passwordMatches, readGate, safeReturn, shutOut } from '$lib/server/gate';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
	const to = safeReturn(url.searchParams.get('to'));
	if (!locals.gate || (locals.gate.inside && !locals.preview)) redirect(307, to);
	setHeaders({ 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' });
	return { to, description: 'lorem ipsum art group is not open yet.' };
};

export const actions: Actions = {
	in: async ({ request, cookies, url }) => {
		const form = await request.formData();
		const to = safeReturn(String(form.get('to') ?? url.searchParams.get('to') ?? '/'));
		const gate = await readGate();
		if (!gate.on) redirect(303, to);
		if (!(await passwordMatches(String(form.get('password') ?? '').slice(0, 200), gate))) {
			await new Promise((done) => setTimeout(done, 800));
			return fail(400, { wrong: true });
		}
		await letIn(cookies, gate);
		redirect(303, to);
	},
	leave: async ({ cookies }) => {
		shutOut(cookies);
		redirect(303, '/');
	}
};
