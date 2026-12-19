<script lang="ts">
	import { enhance } from '$app/forms';
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { coordinateLabel, isGameComplete, isValidShot } from '@fangluw/arcade-core';
	import PageMeta from '$lib/components/layout/PageMeta.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import LiveRegion from '$lib/components/ui/LiveRegion.svelte';
	import Board from '$lib/components/battleship/Board.svelte';
	import FleetRoster from '$lib/components/battleship/FleetRoster.svelte';
	import BoardLegend from '$lib/components/battleship/BoardLegend.svelte';
	import BattleLog from '$lib/components/battleship/BattleLog.svelte';
	import {
		boardSummary,
		describeUpdate,
		freshSquares,
		matchTitle,
		playerName,
		statusMessage
	} from '$lib/battleship/describe';
	import type { BattleView } from '$lib/battleship/types';
	import type { BattleshipBoard, Square } from '@fangluw/arcade-core';
	import type { SubmitFunction } from '@sveltejs/kit';
	import type { PageProps } from './$types';

	const POLL_SECONDS = 10;

	let { data, form }: PageProps = $props();

	let game = $derived(data.game);

	let firing = $state<Square | null>(null);
	let shotError = $state('');
	let notice = $state('');
	let announcement = $state('');
	let checking = $state(false);
	let pollError = $state('');
	let lastChecked = $state<Date | null>(null);
	let busy = $state('');
	let animateFrom = $state(Infinity);

	const playing = $derived(game.you !== null);
	const ownSeat = $derived(game.you ?? 0);
	const otherSeat = $derived(1 - ownSeat);
	const ownBoard = $derived(game.boards[ownSeat]);
	const otherBoard = $derived(game.boards[otherSeat]);
	const opponent = $derived(playerName(game, otherSeat));
	const canFire = $derived(playing && game.status === 'active' && game.yourTurn && !firing);
	const outcome = $derived(
		game.status !== 'finished' || !playing ? null : game.winner === game.you ? 'won' : 'lost'
	);
	const fresh = $derived(freshSquares(game, animateFrom));
	const headline = $derived(
		firing ? `Firing at ${coordinateLabel(firing.x, firing.y)}…` : statusMessage(game)
	);

	const shouldPoll = $derived(
		playing && (game.status === 'waiting' || (game.status === 'active' && !game.yourTurn))
	);

	afterNavigate(() => {
		animateFrom = Math.max(0, game.shots.length - 1);
		firing = null;
		shotError = '';
		notice = '';
		pollError = '';
		lastChecked = null;
	});

	$effect(() => {
		if (!shouldPoll) return;

		const check = () => {
			if (!document.hidden) checkForUpdates();
		};
		const timer = setInterval(check, POLL_SECONDS * 1000);
		document.addEventListener('visibilitychange', check);

		return () => {
			clearInterval(timer);
			document.removeEventListener('visibilitychange', check);
		};
	});

	function applyUpdate(next: BattleView | null) {
		if (!next || next.id !== game.id || next.version <= game.version) return false;
		animateFrom = game.shots.length;
		game = next;
		return true;
	}

	async function checkForUpdates() {
		if (checking) return;
		checking = true;
		try {
			const res = await fetch(resolve('/games/battleship/[id]/state', { id: game.id }));
			const body: unknown = await res.json().catch(() => null);
			if (!res.ok) {
				pollError = `${sentence(errorIn(body) ?? `Checking for updates failed (error ${res.status})`)} Trying again in ${POLL_SECONDS} seconds.`;
				return;
			}
			pollError = '';
			lastChecked = new Date();
			const before = game;
			const next = body as BattleView;
			if (applyUpdate(next)) announcement = describeUpdate(before, next);
		} catch {
			pollError = `The server didn't answer. Trying again in ${POLL_SECONDS} seconds.`;
		} finally {
			checking = false;
		}
	}

	async function fire(x: number, y: number) {
		if (firing) return;
		shotError = '';
		notice = '';
		const square = coordinateLabel(x, y);

		if (game.status !== 'active') {
			say(game.status === 'waiting' ? 'Wait for an opponent before firing.' : 'This game is over.');
			return;
		}
		if (!game.yourTurn) {
			say(`It's ${opponent}'s turn. You can fire once they have.`);
			return;
		}
		if (!otherBoard || !isValidShot(otherBoard, x, y)) {
			say(`You already fired at ${square}. Pick a square you haven't tried yet.`);
			return;
		}

		firing = { x, y };
		announcement = `Firing at ${square}.`;
		try {
			const res = await fetch(resolve('/games/battleship/[id]/shots', { id: game.id }), {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ x, y })
			});
			const body: unknown = await res.json().catch(() => null);

			if (!res.ok) {
				shotError = sentence(errorIn(body) ?? `Your shot at ${square} didn't go through (error ${res.status}). Try again`);
				announcement = shotError;
				if (res.status === 409) await checkForUpdates();
				return;
			}

			const before = game;
			const next = (body as { game: BattleView }).game;
			applyUpdate(next);
			announcement = describeUpdate(before, next);
		} catch {
			shotError = `The server didn't answer, so your shot at ${square} may not have landed. Checking the board…`;
			announcement = shotError;
			await checkForUpdates();
		} finally {
			firing = null;
		}
	}

	function errorIn(body: unknown): string | undefined {
		if (typeof body !== 'object' || body === null || !('error' in body)) return undefined;
		return typeof body.error === 'string' ? body.error : undefined;
	}

	function say(message: string) {
		notice = message;
		announcement = message;
	}

	function sentence(text: string) {
		return /[.!?]$/.test(text) ? text : `${text}.`;
	}

	function pending(name: string): SubmitFunction {
		return () => {
			busy = name;
			return async ({ update }) => {
				await update();
				busy = '';
			};
		};
	}

	function fleetSubtitle(board: BattleshipBoard, owner: string) {
		return isGameComplete(board) ? `${owner}, every ship sunk` : owner;
	}
</script>

<PageMeta
	title={`Battleship: ${matchTitle(game)}`}
	description="A game of Battleship in Carmen's Arcade."
/>

<div class="match">
	<header class="match-head">
		<p class="back"><a href={resolve('/games/battleship')}>All Battleship games</a></p>
		<h1>{matchTitle(game)}</h1>
		{#if game.vsAi}<p class="tag">Against the computer</p>{/if}
	</header>

	<div class="status" class:go={canFire} class:won={outcome === 'won'} class:lost={outcome === 'lost'}>
		<p class="headline">{headline}</p>
		{#if shouldPoll}
			<div class="poll">
				<p class:problem={pollError}>
					{#if checking}
						Checking for updates…
					{:else if pollError}
						{pollError}
					{:else if lastChecked}
						Last checked at {lastChecked.toLocaleTimeString()}. This page checks again every {POLL_SECONDS} seconds.
					{:else}
						This page checks for updates every {POLL_SECONDS} seconds.
					{/if}
				</p>
				<Button onclick={checkForUpdates} disabled={checking}>Check now</Button>
			</div>
		{/if}
	</div>

	{#if shotError}
		<p class="alert" role="alert">{shotError}</p>
	{:else if notice}
		<p class="notice">{notice}</p>
	{/if}
	{#if form?.message}
		<p class="alert" role="alert">{form.message}</p>
	{/if}

	{#if game.status === 'waiting'}
		{#if game.you === 0}
			<div class="waiting">
				<section class="invite" aria-labelledby="invite-title">
					<h2 id="invite-title">Waiting for an opponent</h2>
					<p>
						Your game is listed under Open games, so anyone who's logged in can join. You can also send
						someone this page's address. When they join, this page switches to the battle by itself.
					</p>
					<form method="POST" action="?/challengeAi" use:enhance={pending('ai')}>
						<Button type="submit" variant="primary" disabled={busy === 'ai'}>
							{busy === 'ai' ? 'Starting a game against the AI…' : 'Challenge AI'}
						</Button>
					</form>
					<p class="hint">
						Starts a separate game against AI Bot right away. Nobody else can join that one, and
						this game stays open for a person.
					</p>
				</section>
				{#if ownBoard}
					<Board board={ownBoard} title="Your fleet" own summary={boardSummary(ownBoard, 'Your fleet')}>
						<FleetRoster board={ownBoard} own label="Your ships" />
					</Board>
				{/if}
			</div>
		{:else}
			<section class="invite" aria-labelledby="invite-title">
				<h2 id="invite-title">{playerName(game, 0)} needs an opponent</h2>
				{#if game.canJoin}
					<p>Join to get your own fleet, placed at random. A coin toss decides who fires first.</p>
					<form method="POST" action="?/join" use:enhance={pending('join')}>
						<Button type="submit" variant="primary" disabled={busy === 'join'}>
							{busy === 'join' ? 'Joining…' : 'Join this game'}
						</Button>
					</form>
				{/if}
			</section>
		{/if}
	{:else}
		<div class="boards">
			{#if playing && ownBoard && otherBoard}
				<Board
					board={otherBoard}
					title="Enemy waters"
					subtitle={fleetSubtitle(otherBoard, `${opponent}'s fleet`)}
					summary={boardSummary(otherBoard, `${opponent}'s fleet`)}
					interactive={game.status === 'active'}
					{canFire}
					pending={firing}
					fresh={fresh[otherSeat]}
					onfire={fire}
				>
					<FleetRoster board={otherBoard} label={`${opponent}'s ships`} />
				</Board>
				<Board
					board={ownBoard}
					title="Your fleet"
					subtitle={isGameComplete(ownBoard) ? 'Every ship sunk' : ''}
					summary={boardSummary(ownBoard, 'Your fleet')}
					own
					fresh={fresh[ownSeat]}
				>
					<FleetRoster board={ownBoard} own label="Your ships" />
				</Board>
			{:else}
				{#each [0, 1] as seat (seat)}
					{@const owner = `${playerName(game, seat)}'s fleet`}
					{@const board = game.boards[seat]}
					{#if board}
						<Board
							{board}
							title={owner}
							subtitle={game.winner === seat ? 'Winner' : ''}
							summary={boardSummary(board, owner)}
							fresh={fresh[seat]}
						>
							<FleetRoster {board} label={`${playerName(game, seat)}'s ships`} />
						</Board>
					{/if}
				{/each}
			{/if}
		</div>

		<BoardLegend />

		{#if game.status === 'finished' && data.user}
			<form method="POST" action="{resolve('/games/battleship')}?/create" use:enhance={pending('create')}>
				<Button type="submit" variant="primary" disabled={busy === 'create'}>
					{busy === 'create' ? 'Setting up your fleet…' : 'Start a new game'}
				</Button>
			</form>
		{/if}

		<BattleLog {game} />
	{/if}

	<LiveRegion message={announcement} />
</div>

<style>
	.match {
		display: grid;
		gap: var(--space-m);
	}

	.match-head {
		display: grid;
		gap: var(--space-3xs);
	}

	.match-head p,
	h1 {
		margin: 0;
	}

	.back {
		font-size: var(--step--1);
	}

	.tag {
		color: var(--muted);
	}

	.status {
		display: grid;
		gap: var(--space-2xs);
		padding: var(--space-s) var(--space-m);
		background: var(--surface);
		border-left: 8px solid var(--surface-raised);
	}

	.status.go {
		border-left-color: var(--highlight);
	}

	.status.won {
		border-left-color: var(--success);
	}

	.status.lost {
		border-left-color: var(--hit);
	}

	.headline {
		margin: 0;
		font-family: 'Playfair Display', Georgia, serif;
		font-size: var(--step-2);
		font-weight: 700;
		line-height: 1.25;
	}

	.poll {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2xs) var(--space-s);
	}

	.poll p {
		flex: 1 1 18rem;
		margin: 0;
		font-size: var(--step--1);
		color: var(--muted);
	}

	.poll p.problem {
		color: var(--hit);
		font-weight: 600;
	}

	.alert,
	.notice {
		margin: 0;
		padding: var(--space-2xs) var(--space-s);
		font-weight: 600;
		border: 2px solid currentColor;
	}

	.alert {
		color: var(--hit);
	}

	.notice {
		color: var(--clue);
	}

	.boards,
	.waiting {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		gap: var(--space-xl) var(--space-l);
		align-items: start;
	}

	.invite {
		display: grid;
		gap: var(--space-s);
		align-content: start;
		justify-items: start;
	}

	.invite h2,
	.invite p {
		margin: 0;
	}

	.invite p {
		max-width: 50ch;
	}

	.hint {
		font-size: var(--step--1);
		color: var(--muted);
	}

	@media (max-width: 600px) {
		.status {
			padding: var(--space-xs) var(--space-s);
		}

		.headline {
			font-size: var(--step-1);
		}
	}
</style>
