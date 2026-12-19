import { resolve } from '$app/paths';
import {
	CLOSE_CODES,
	type ClientMessage,
	type GameView,
	type ServerMessage
} from '@fangluw/arcade-core/liars-dice';

type Status = 'idle' | 'connecting' | 'open' | 'closed' | 'stopped';

export const live = $state<{ status: Status; game: GameView | null; error: string | null }>({
	status: 'idle',
	game: null,
	error: null
});

const RETRY_MS = 2000;

let ws: WebSocket | null = null;
let socketUrl = '';
let gameId = '';
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let attempt = 0;

type TicketResult = { ticket: string } | { retry: boolean };

async function getTicket(): Promise<TicketResult> {
	try {
		const res = await fetch(resolve('/ticket'));
		if (!res.ok) return { retry: res.status !== 401 };
		const body: unknown = await res.json();
		if (typeof body === 'object' && body !== null && 'ticket' in body && typeof body.ticket === 'string') {
			return { ticket: body.ticket };
		}
	} catch {
	}
	return { retry: true };
}

export async function connect(url: string, id: string) {
	clearTimeout(retryTimer);
	socketUrl = url;
	gameId = id;
	const mine = ++attempt;
	live.status = 'connecting';

	const result = await getTicket();
	if (mine !== attempt) return;
	if (!('ticket' in result)) {
		return result.retry ? retry() : stop('Your login has expired. Log in again to keep playing.');
	}

	const socket = new WebSocket(url);
	socket.onopen = function () {
		live.status = 'open';
		send({ type: 'auth', payload: { ticket: result.ticket, gameId } });
	};
	socket.onmessage = handleMessage;
	socket.onclose = handleClose;
	socket.onerror = function () {
		console.error('Socket error; onclose will follow');
	};
	ws = socket;
}

function handleMessage(e: MessageEvent) {
	const msg: ServerMessage = JSON.parse(String(e.data));
	if (msg.type === 'state') {
		live.game = msg.payload;
		live.error = null;
	} else {
		live.error = msg.payload.message;
	}
}

function handleClose(e: CloseEvent) {
	ws = null;
	if (e.code === CLOSE_CODES.notFound || e.code === CLOSE_CODES.cannotJoin) {
		return stop(e.reason || "You can't join this game.");
	}
	retry();
}

function retry() {
	live.status = 'closed';
	retryTimer = setTimeout(() => connect(socketUrl, gameId), RETRY_MS);
}

function stop(message: string) {
	live.status = 'stopped';
	live.error = message;
}

export function send(msg: ClientMessage) {
	if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
}

export function disconnect() {
	attempt += 1;
	clearTimeout(retryTimer);
	if (ws) {
		ws.onclose = null;
		ws.close();
		ws = null;
	}
	live.status = 'idle';
	live.game = null;
	live.error = null;
}
