<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import PageMeta from '$lib/components/layout/PageMeta.svelte';
	import Section from '$lib/components/content/Section.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { matchTitle, playerName, summaryStatus } from '$lib/battleship/describe';
	import type { BattleSummary } from '$lib/battleship/types';
	import type { SubmitFunction } from '@sveltejs/kit';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let busy = $state('');
	let retrying = $state(false);

	function pending(name: string): SubmitFunction {
		return () => {
			busy = name;
			return async ({ update }) => {
				await update();
				busy = '';
			};
		};
	}

	async function retry() {
		retrying = true;
		await invalidateAll();
		retrying = false;
	}

	function opponentOf(game: BattleSummary) {
		if (game.players.length < 2) return 'No opponent yet';
		return `vs ${playerName(game, 1 - (game.you ?? 0))}`;
	}

	const gameHref = (game: BattleSummary) => resolve('/games/battleship/[id]', { id: game.id });
</script>

<PageMeta title="Battleship" description="Play Battleship against another player or the computer." />

<h1>Battleship</h1>
<p class="intro">
	Each player hides five ships on a 10 by 10 grid. Take turns firing at your opponent's grid, and
	sink all five ships before they sink yours. The server keeps both boards, so nobody can peek.
</p>

{#if data.user}
	<form method="POST" action="?/create" use:enhance={pending('create')}>
		<Button type="submit" variant="primary" disabled={busy === 'create'}>
			{busy === 'create' ? 'Setting up your fleet…' : 'Start a new game'}
		</Button>
	</form>
{:else}
	<p class="callout">
		<a href={resolve('/login')}>Log in</a> or <a href={resolve('/register')}>create an account</a>
		to start or join a game. Anyone can watch a game once it's finished.
	</p>
{/if}

{#if form?.message}
	<p class="error" role="alert">{form.message}</p>
{/if}

{#await data.lobby}
	<div class="loading" role="status">
		<p>Loading games…</p>
		<ul class="skeleton" aria-hidden="true">
			<li></li>
			<li></li>
			<li></li>
		</ul>
	</div>
{:then lobby}
	{#if !lobby.ok}
		<div class="problem" role="alert">
			<p>{lobby.message}</p>
			<Button onclick={retry} disabled={retrying}>{retrying ? 'Trying again…' : 'Try again'}</Button>
		</div>
	{:else}
		{#if data.user}
			<Section heading="Your games">
				{#if lobby.mine.length === 0}
					<p class="empty">You're not in any games yet. Start one above, or join an open game below.</p>
				{:else}
					<ul class="games">
						{#each lobby.mine as game (game.id)}
							<li class:yours={game.yourTurn}>
								<div class="what">
									<span class="title">{opponentOf(game)}</span>
									<span class="status">{summaryStatus(game)}</span>
								</div>
								<a class="open" href={gameHref(game)}>
									{game.status === 'finished' ? 'View' : game.yourTurn ? 'Play' : 'Open'}
									<span class="sr-only">game {opponentOf(game)}</span>
								</a>
							</li>
						{/each}
					</ul>
				{/if}
			</Section>
		{/if}

		<Section heading="Open games">
			{#if lobby.waiting.length === 0}
				<p class="empty">
					Nobody is waiting for an opponent right now.
					{data.user ? 'Start a game and it will show up here for others.' : ''}
				</p>
			{:else}
				<ul class="games">
					{#each lobby.waiting as game (game.id)}
						<li>
							<div class="what">
								<span class="title">{matchTitle(game)}</span>
								<span class="status">Waiting for an opponent</span>
							</div>
							{#if game.canJoin}
								<form method="POST" action="?/join" use:enhance={pending(`join:${game.id}`)}>
									<input type="hidden" name="gameId" value={game.id} />
									<Button type="submit" disabled={busy === `join:${game.id}`}>
										{busy === `join:${game.id}` ? 'Joining…' : 'Join'}
										<span class="sr-only">{matchTitle(game)}</span>
									</Button>
								</form>
							{:else}
								<a class="open" href={`${resolve('/login')}?redirectTo=${encodeURIComponent(resolve('/games/battleship'))}`}>
									Log in to join
								</a>
							{/if}
						</li>
					{/each}
				</ul>
			{/if}
		</Section>

		<Section heading="Finished games">
			{#if lobby.finished.length === 0}
				<p class="empty">No games have finished yet.</p>
			{:else}
				<ul class="games">
					{#each lobby.finished as game (game.id)}
						<li>
							<div class="what">
								<span class="title">{matchTitle(game)}</span>
								<span class="status">{summaryStatus(game)}</span>
							</div>
							<a class="open" href={gameHref(game)}>
								View <span class="sr-only">{matchTitle(game)}</span>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</Section>
	{/if}
{/await}

<style>
	h1 {
		margin-top: 0;
	}

	.intro {
		max-width: 60ch;
		margin-bottom: var(--space-l);
	}

	.callout {
		padding: var(--space-s);
		background: var(--surface);
		border-left: 6px solid var(--highlight);
	}

	.error,
	.problem p {
		font-weight: 600;
		color: var(--hit);
	}

	.problem {
		display: grid;
		justify-items: start;
		gap: var(--space-xs);
		margin-top: var(--space-xl);
	}

	.problem p,
	.empty {
		margin: 0;
	}

	.empty {
		color: var(--muted);
	}

	.loading {
		margin-top: var(--space-xl);
	}

	.loading p {
		color: var(--muted);
	}

	.skeleton,
	.games {
		display: grid;
		gap: var(--space-2xs);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.skeleton li {
		height: 3.5rem;
		background: var(--surface);
		animation: breathe 1.2s ease-in-out infinite alternate;
	}

	@keyframes breathe {
		from {
			opacity: 0.45;
		}
		to {
			opacity: 1;
		}
	}

	.games li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-xs);
		padding: var(--space-xs) var(--space-s);
		background: var(--surface);
		border-left: 6px solid var(--surface-raised);
	}

	.games li.yours {
		border-left-color: var(--highlight);
	}

	.what {
		display: grid;
	}

	.title {
		font-weight: 600;
	}

	.status {
		font-size: var(--step--1);
		color: var(--muted);
	}

	.yours .status {
		color: var(--highlight);
		font-weight: 600;
	}

	.open {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		padding: 0 var(--space-s);
		font-weight: 600;
		color: var(--text);
		text-decoration: none;
		border: 2px solid var(--line);
	}

	.open:hover {
		color: var(--on-color);
		background: var(--clue);
	}
</style>
