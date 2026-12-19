import { env } from '$env/dynamic/private';

export type ApiResult = { ok: boolean; status: number; data: unknown };

export function apiBase(): string {
	return (env.API_URL || 'http://localhost:3000').replace(/\/+$/, '');
}

export function socketUrl(): string {
	return env.SOCKET_URL || apiBase().replace(/^http/, 'ws') + '/ws';
}

export function apiError(res: ApiResult, fallback: string): string {
	const data = res.data;
	const message = typeof data === 'object' && data !== null && 'error' in data ? data.error : undefined;
	return typeof message === 'string' ? message : fallback;
}

let lastWake = 0;
export function wakeApi(): void {
	if (Date.now() - lastWake < 60_000) return;
	lastWake = Date.now();
	fetch(apiBase() + '/api/health').catch(() => {});
}

export async function callApi(
	fetch: typeof globalThis.fetch,
	path: string,
	{ method = 'GET', body }: { method?: string; body?: unknown } = {}
): Promise<ApiResult> {
	let res: Response;
	try {
		res = await fetch(apiBase() + path, {
			method,
			headers: body === undefined ? undefined : { 'content-type': 'application/json' },
			body: body === undefined ? undefined : JSON.stringify(body)
		});
	} catch (err) {
		console.error(`API ${method} ${path} failed:`, err instanceof Error ? err.message : err);
		return {
			ok: false,
			status: 503,
			data: {
				error:
					"The game server isn't answering. It sleeps when nobody has played for a while, so wait a minute and try again."
			}
		};
	}

	const data: unknown = await res.json().catch(() => ({
		error: `The game server sent an unexpected answer (status ${res.status}).`
	}));
	return { ok: res.ok, status: res.status, data };
}
