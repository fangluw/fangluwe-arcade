<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import {
		BID_FACES,
		countsAs,
		describeBid,
		isHigherBid,
		smallestRaise,
		type Face
	} from '@fangluw/arcade-core/liars-dice';
	import * as socket from '$lib/socket.svelte';
	import Die from '$lib/components/liars-dice/Die.svelte';
	import PageMeta from '$lib/components/layout/PageMeta.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import LiveRegion from '$lib/components/ui/LiveRegion.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	onMount(function () {
		if (data.game.status === 'finished') return;
		socket.connect(data.socketUrl, data.game.id);
		return socket.disconnect;
	});

	const game = $derived(socket.live.game ?? data.game);
	const ready = $derived(socket.live.status === 'open' && socket.live.game !== null);
	const link = $derived(page.url.origin + page.url.pathname);

	let quantity = $state(1);
	let face = $state<Face>(2);
	let copied = $state(false);

	const raise = $derived(smallestRaise(game.bid));
	const minQuantity = $derived(raise.quantity);
	const minFace = $derived(raise.face);
	$effect(function () {
		quantity = minQuantity;
		face = minFace;
	});

	const beatsBid = $derived(isHigherBid({ quantity, face }, game.bid));
	const canBid = $derived(
		ready && beatsBid && Number.isInteger(quantity) && quantity >= 1 && quantity <= game.totalDice
	);

	function placeBid(event: SubmitEvent) {
		event.preventDefault();
		if (canBid) socket.send({ type: 'bid', payload: { quantity, face } });
	}

	function callLiar() {
		socket.send({ type: 'liar', payload: {} });
	}

	function start() {
		socket.send({ type: 'start', payload: {} });
	}

	async function copyLink() {
		await navigator.clipboard.writeText(link);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}

	const diceWord = (n: number) => `${n} ${n === 1 ? 'die' : 'dice'}`;
</script>

<PageMeta title="Liar's Dice" description="A game of Liar's Dice in Carmen's Arcade." />
<LiveRegion message={copied ? 'Link copied' : ''} />

<p class="back"><a href={resolve('/games/liars-dice')}>All Liar's Dice rooms</a></p>
<h1>Liar's Dice</h1>

<p class="status" class:go={game.yourTurn} aria-live="polite">{game.message}</p>

{#if socket.live.status === 'closed'}
	<p class="connection" role="status">Connection lost. Reconnecting…</p>
{:else if socket.live.status === 'connecting' && !socket.live.game}
	<p class="connection" role="status">Connecting…</p>
{/if}
{#if socket.live.error}
	<p class="error" role="alert">{socket.live.error}</p>
{/if}

{#if game.status === 'waiting'}
	<section aria-labelledby="invite-title">
		<h2 id="invite-title">Invite players</h2>
		<p>Anyone who opens this link while the room is waiting takes a seat.</p>
		<div class="share">
			<label class="sr-only" for="room-link">Room link</label>
			<input id="room-link" readonly value={link} onfocus={(e) => e.currentTarget.select()} />
			<Button onclick={copyLink}>{copied ? 'Copied' : 'Copy link'}</Button>
		</div>
		<p class="code">Room code: <code>{game.id}</code></p>
		{#if game.canStart}
			<Button variant="primary" onclick={start} disabled={!ready}>Start the game</Button>
		{/if}
	</section>
{/if}

{#if game.yourDice.length > 0}
	<section class="cup" aria-labelledby="dice-title">
		<h2 id="dice-title">Your dice</h2>
		<p class="cup-note">Only you can see these. Ones are wild.</p>
		<ul class="dice" aria-label="Your dice">
			{#each game.yourDice as die, i (i)}
				<li><Die value={die} size="clamp(2.25rem, 12vw, 3.75rem)" /></li>
			{/each}
		</ul>
	</section>
{/if}

{#if game.status === 'playing'}
	<p class="bid-line">
		{game.bid ? `${game.bid.by} bids at least ${describeBid(game.bid)}.` : 'No bid yet this round.'}
		<span>{game.totalDice} dice on the table.</span>
	</p>

	{#if game.yourTurn}
		<form class="bid" onsubmit={placeBid}>
			<div class="field">
				<label for="quantity">How many</label>
				<div class="stepper">
					<button type="button" onclick={() => (quantity -= 1)} disabled={quantity <= 1}>
						<span aria-hidden="true">−</span><span class="sr-only">One fewer</span>
					</button>
					<input id="quantity" type="number" min="1" max={game.totalDice} bind:value={quantity} />
					<button type="button" onclick={() => (quantity += 1)} disabled={quantity >= game.totalDice}>
						<span aria-hidden="true">+</span><span class="sr-only">One more</span>
					</button>
				</div>
			</div>
			<fieldset class="field">
				<legend>Showing</legend>
				<div class="faces">
					{#each BID_FACES as f (f)}
						<label class="face">
							<input type="radio" name="face" value={f} bind:group={face} />
							<Die value={f} size="2.5rem" decorative />
							<span class="sr-only">{f}s</span>
						</label>
					{/each}
				</div>
			</fieldset>
			<div class="moves">
				<Button type="submit" variant="primary" disabled={!canBid}>Bid {quantity} × {face}</Button>
				{#if game.bid}
					<Button onclick={callLiar} disabled={!ready}>Call liar</Button>
				{/if}
			</div>
		</form>
		{#if game.bid && !beatsBid}
			<p class="hint">Your bid must beat {describeBid(game.bid)}.</p>
		{:else if quantity > game.totalDice}
			<p class="hint">There are only {game.totalDice} dice on the table. Call liar instead.</p>
		{/if}
	{/if}
{/if}

<section aria-labelledby="players-title">
	<h2 id="players-title">Players</h2>
	<ul class="seats">
		{#each game.seats as seat, i (i)}
			<li class:turn={seat.isTurn} class:out={seat.out}>
				<span class="name">
					{seat.name}{i === game.you ? ' (you)' : ''}
				</span>
				<span class="tags">
					{#if seat.isTurn}<span class="tag turn-tag">Turn</span>{/if}
					<span class="tag" class:away={!seat.connected}>
						<span aria-hidden="true">{seat.connected ? '●' : '○'}</span>
						{seat.connected ? 'Online' : 'Away'}
					</span>
					{#if game.status !== 'waiting'}
						<span class="count">{seat.out ? 'Out' : diceWord(seat.diceCount)}</span>
					{/if}
				</span>
			</li>
		{/each}
	</ul>
</section>

{#if game.reveal}
	{@const reveal = game.reveal}
	<section aria-labelledby="reveal-title">
		<h2 id="reveal-title">Last challenge</h2>
		<p aria-live="polite">{reveal.text}</p>
		<ul class="hands">
			{#each reveal.hands as hand, i (i)}
				<li>
					<span class="who">{hand.name}</span>
					<span class="hand">
						{#if hand.dice.length === 0}
							<span class="count">No dice</span>
						{/if}
						{#each hand.dice as die, j (j)}
							<Die value={die} size="2rem" counts={countsAs(die, reveal.face)} />
						{/each}
					</span>
				</li>
			{/each}
		</ul>
		<p class="hint">Solid dice counted toward the bid; outlined dice didn't.</p>
	</section>
{/if}

{#if game.status === 'finished' || socket.live.status === 'stopped'}
	<p><a href={resolve('/games/liars-dice')}>Back to all rooms</a></p>
{/if}

<style>
	h1 {
		margin-top: 0;
	}

	h2 {
		margin-bottom: var(--space-2xs);
	}

	section {
		margin-top: var(--space-l);
	}

	.back {
		margin: 0 0 var(--space-2xs);
		font-size: var(--step--1);
	}

	.status {
		padding: var(--space-xs) var(--space-s);
		font-size: var(--step-1);
		font-weight: 700;
		background: var(--surface);
		border-left: 8px solid var(--surface-raised);
	}

	.status.go {
		border-left-color: var(--highlight);
	}

	.connection {
		padding: var(--space-2xs) var(--space-s);
		font-weight: 600;
		color: var(--on-color);
		background: var(--clue);
	}

	.error {
		font-weight: 600;
		color: var(--hit);
	}

	.share {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2xs);
	}

	.share input {
		flex: 1 1 14rem;
		min-width: 0;
	}

	.code {
		font-size: var(--step--1);
		color: var(--muted);
		overflow-wrap: anywhere;
	}

	.cup {
		padding: var(--space-s);
		background: var(--surface);
		border-top: var(--border);
	}

	.cup h2 {
		margin-top: 0;
	}

	.cup-note {
		margin: 0 0 var(--space-s);
		color: var(--muted);
	}

	.dice {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2xs);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.bid-line {
		margin-top: var(--space-l);
		font-size: var(--step-1);
		font-weight: 600;
	}

	.bid-line span,
	.hint,
	.count {
		font-size: var(--step-0);
		font-weight: 400;
		color: var(--muted);
	}

	.bid {
		display: grid;
		gap: var(--space-s);
		padding: var(--space-s);
		border: 2px solid var(--highlight);
	}

	.field {
		display: grid;
		gap: var(--space-3xs);
		margin: 0;
		padding: 0;
		border: 0;
	}

	label,
	legend {
		font-weight: 600;
	}

	legend {
		padding: 0;
		margin-bottom: var(--space-3xs);
	}

	input {
		min-height: var(--tap);
		padding: 0 var(--space-2xs);
		color: var(--text);
		background: var(--bg);
		border: 2px solid var(--line);
	}

	.stepper {
		display: flex;
	}

	.stepper input {
		width: 4.5rem;
		text-align: center;
		border-inline: 0;
	}

	.stepper button {
		width: var(--tap);
		min-height: var(--tap);
		font-size: var(--step-1);
		font-weight: 700;
		color: var(--text);
		background: var(--surface-raised);
		border: 2px solid var(--line);
		cursor: pointer;
	}

	.stepper button:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.faces {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2xs);
	}

	.face {
		position: relative;
		padding: var(--space-3xs);
		border: 3px solid transparent;
		cursor: pointer;
	}

	.face input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}

	.face:has(input:checked) {
		border-color: var(--highlight);
		outline: 2px solid var(--highlight);
		outline-offset: 2px;
	}

	.face:has(input:focus-visible) {
		outline: var(--focus-ring);
		outline-offset: 5px;
	}

	.moves {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2xs);
	}

	.seats,
	.hands {
		display: grid;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.seats li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3xs) var(--space-s);
		padding: var(--space-2xs) var(--space-s);
		background: var(--surface);
		border-left: 6px solid transparent;
	}

	.seats li.turn {
		border-left-color: var(--highlight);
	}

	.seats li.out .name {
		color: var(--muted);
		text-decoration: line-through;
	}

	.name {
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2xs);
	}

	.tag {
		font-size: var(--step--1);
		font-weight: 600;
		color: var(--success);
	}

	.tag.away {
		color: var(--muted);
	}

	.turn-tag {
		padding: 0 var(--space-3xs);
		color: var(--on-color);
		background: var(--highlight);
	}

	.hands li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2xs) var(--space-s);
		padding: var(--space-2xs) var(--space-s);
		background: var(--surface);
	}

	.who {
		min-width: 5rem;
		font-weight: 600;
	}

	.hand {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3xs);
	}
</style>
