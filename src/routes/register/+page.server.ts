import { fail, redirect } from '@sveltejs/kit';
import { apiError, callApi } from '$lib/server/api';
import { setSessionCookie } from '$lib/server/session';
import type { Actions, PageServerLoad } from './$types';

type FieldErrors = Partial<Record<'email' | 'username' | 'password' | 'confirm', string>>;

export const load: PageServerLoad = ({ locals }) => {
	if (locals.user) redirect(303, '/games/battleship');
	return {};
};

export const actions = {
	default: async function ({ request, fetch, cookies }) {
		const form = await request.formData();
		const values = {
			email: String(form.get('email') ?? '').trim(),
			username: String(form.get('username') ?? '').trim()
		};
		const password = String(form.get('password') ?? '');
		const confirm = String(form.get('confirm') ?? '');

		if (password !== confirm) {
			const errors: FieldErrors = { confirm: "The two passwords don't match." };
			return fail(400, { values, message: 'Check the highlighted fields.', errors });
		}

		const signup = await callApi(fetch, '/api/auth/signup', {
			method: 'POST',
			body: { ...values, password }
		});
		if (!signup.ok) {
			const data = signup.data as { fields?: FieldErrors };
			const errors: FieldErrors = data.fields ?? {};
			return fail(signup.status, {
				values,
				message: apiError(signup, 'Creating your account failed. Try again.'),
				errors
			});
		}

		const login = await callApi(fetch, '/api/auth/login', {
			method: 'POST',
			body: { email: values.email, password }
		});
		if (!login.ok) redirect(303, '/login');

		setSessionCookie(cookies, (login.data as { sessionId: string }).sessionId);
		redirect(303, '/games/battleship');
	}
} satisfies Actions;
