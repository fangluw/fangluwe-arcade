import { error, json } from '@sveltejs/kit';
import { apiError, callApi } from '$lib/server/api';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ fetch }) => {
	const res = await callApi(fetch, '/api/ticket');
	if (!res.ok) error(res.status, apiError(res, "Couldn't get a ticket."));
	return json(res.data, { headers: { 'cache-control': 'no-store' } });
};
