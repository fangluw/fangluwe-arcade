import { fail, redirect } from '@sveltejs/kit';
import { apiError, callApi } from '$lib/server/api';
import { safeRedirect, setSessionCookie } from '$lib/server/session';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, url }) => {
	const redirectTo = safeRedirect(url.searchParams.get('redirectTo'));
	if (locals.user) redirect(303, redirectTo);
	return { redirectTo, loggedOut: url.searchParams.has('loggedOut') };
};

export const actions = {
	default: async function ({ request, fetch, cookies }) {
		const form = await request.formData();
		const email = String(form.get('email') ?? '').trim();
		const password = String(form.get('password') ?? '');
		const redirectTo = safeRedirect(form.get('redirectTo'));

		if (!email || !password) {
			return fail(400, { email, message: 'Enter your email and password.' });
		}

		const res = await callApi(fetch, '/api/auth/login', {
			method: 'POST',
			body: { email, password }
		});
		if (res.status === 400 || res.status === 401) {
			return fail(401, { email, message: 'Invalid email or password.' });
		}
		if (!res.ok) {
			return fail(res.status, { email, message: apiError(res, 'Logging in failed. Try again.') });
		}

		setSessionCookie(cookies, (res.data as { sessionId: string }).sessionId);
		redirect(303, redirectTo);
	}
} satisfies Actions;
