import { json } from '@sveltejs/kit';
import { callApi } from '$lib/server/api';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, fetch }) => {
	const res = await callApi(fetch, `/api/games/${encodeURIComponent(params.id)}`);
	return json(res.data, { status: res.status, headers: { 'cache-control': 'no-store' } });
};
