import { json } from '@sveltejs/kit';
import { callApi } from '$lib/server/api';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ params, request, fetch }) => {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json({ error: 'Send the square as JSON: { "x": 0 to 9, "y": 0 to 9 }' }, { status: 400 });
	}

	const square: Record<string, unknown> = typeof body === 'object' && body !== null ? { ...body } : {};
	const res = await callApi(fetch, `/api/games/${encodeURIComponent(params.id)}/shots`, {
		method: 'POST',
		body: { x: square.x, y: square.y }
	});
	return json(res.data, { status: res.status });
};
