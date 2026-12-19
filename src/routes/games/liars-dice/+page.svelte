<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import PageMeta from '$lib/components/layout/PageMeta.svelte';
	import Section from '$lib/components/content/Section.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let busy = $state('');
	let retrying = $state(false);

	const STATUS = { waiting: 'Waiting for players', playing: 'In progress', finished: 'Finished' };

	function pending(name: string) {
		return () => {
			busy = name;
			return async ({ update }: { update: () => Promise<void> }) => {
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

	const roomHref = (id: string) => resolve('/games/liars-dice/[id]', { id });
</script>

<PageMeta title="Liar's Dice" description="Play Liar's Dice with 3 to 6 players." />

<h1>Liar's Dice</h1>
<div class="intro">
	<p>
		Everyone rolls 5 hidden dice. On your turn, bid how many dice of one face are
		under everyone's cups, or call liar on the last bid. Whoever is wrong loses a die; the last
		player with dice wins. Ones are wild: they count as every face.
	</p>
	<p>
		3 to 6 players. Share your room's link, and any player can start once at least 3 are
		connected. A player who drops out on their turn has 30 seconds to come back.
	</p>
</div>

{#if data.user}
	<div class="start">
		<form method="POST" action="?/create" use:enhance={pending('create')}>
			<Button type="submit" variant="primary" disabled={busy === 'create'}>
				{busy === 'create' ? 'Setting up your room…' : 'Start a new room'}
			</Button>
		</form>
		<form class="code" method="POST" action="?/join" use:enhance={pending('join')}>
			<label for="code">Have a code or link?</label>
			<div class="row">
				<input id="code" name="code" value={form?.code ?? ''} autocomplete="off" required />
				<Button type="submit" disabled={busy === 'join'}>{busy === 'join' ? 'Opening…' : 'Join room'}</Button>
			</div>
		</form>
	</div>
{:else}
	<p class="callout">
		<a href={resolve('/login')}>Log in</a> or <a href={resolve('/register')}>create an account</a>
		to start or join a room.
	</p>
{/if}

{#if form?.message}
	<p class="error" role="alert">{form.message}</p>
{/if}

{#await data.lobby}
	<div class="loading" role="status">
		<p>Loading rooms…</p>
		<ul class="skeleton" aria-hidden="true">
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
			<Section heading="Your rooms">
				{#if lobby.mine.length === 0}
					<p class="empty">You're not in any rooms yet. Start one, or join an open room below.</p>
				{:else}
					<ul class="rooms">
						{#each lobby.mine as room (room.id)}
							<li>
								<div class="what">
									<span class="title">{room.players.join(', ')}</span>
									<span class="status">{STATUS[room.status]}</span>
								</div>
								<a class="open" href={roomHref(room.id)}>
									{room.status === 'finished' ? 'View' : 'Open'}
									<span class="sr-only">{room.host}'s room</span>
								</a>
							</li>
						{/each}
					</ul>
				{/if}
			</Section>
		{/if}

		<Section heading="Open rooms">
			{#if lobby.open.length === 0}
				<p class="empty">Nobody is waiting for players right now.</p>
			{:else}
				<ul class="rooms">
					{#each lobby.open as room (room.id)}
						<li>
							<div class="what">
								<span class="title">{room.host}'s room</span>
								<span class="status">{room.players.length} of 6 players</span>
							</div>
							{#if data.user}
								<a class="open" href={roomHref(room.id)}>
									{room.joined ? 'Open' : 'Join'} <span class="sr-only">{room.host}'s room</span>
								</a>
							{:else}
								<a class="open" href={`${resolve('/login')}?redirectTo=${encodeURIComponent(resolve('/games/liars-dice'))}`}>
									Log in to join
								</a>
							{/if}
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

	.start {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--space-m);
	}

	.code {
		display: grid;
		gap: var(--space-3xs);
		flex: 1 1 18rem;
	}

	.code label {
		font-weight: 600;
	}

	.row {
		display: flex;
		gap: var(--space-2xs);
	}

	.row input {
		flex: 1;
		min-width: 0;
		min-height: var(--tap);
		padding: 0 var(--space-2xs);
		color: var(--text);
		background: var(--surface);
		border: 2px solid var(--line);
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

	.empty,
	.loading p {
		color: var(--muted);
	}

	.loading {
		margin-top: var(--space-xl);
	}

	.skeleton,
	.rooms {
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

	.rooms li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-xs);
		padding: var(--space-xs) var(--space-s);
		background: var(--surface);
		border-left: 6px solid var(--surface-raised);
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
