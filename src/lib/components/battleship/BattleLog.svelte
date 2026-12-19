<script lang="ts">
	import { describeShot } from '$lib/battleship/describe';

	import type { BattleView } from '$lib/battleship/types';

	let { game, limit = 12 }: { game: BattleView; limit?: number } = $props();

	const id = $props.id();
	const recent = $derived(
		game.shots
			.map((shot, i) => ({ ...shot, number: i + 1 }))
			.slice(-limit)
			.reverse()
	);
</script>

<section class="log" aria-labelledby="{id}-title">
	<h2 id="{id}-title">Battle log</h2>
	{#if recent.length === 0}
		<p class="empty">
			No shots fired yet.{game.yourTurn ? ' Take the first one on the enemy board.' : ''}
		</p>
	{:else}
		<ol reversed start={game.shots.length}>
			{#each recent as shot (shot.number)}
				<li value={shot.number}>{describeShot(game, shot)}</li>
			{/each}
		</ol>
		{#if game.shots.length > limit}
			<p class="more">Showing the latest {limit} of {game.shots.length} shots.</p>
		{/if}
	{/if}
</section>

<style>
	.log {
		display: grid;
		gap: var(--space-2xs);
	}

	h2 {
		margin: 0;
	}

	ol {
		display: grid;
		gap: var(--space-3xs);
		margin: 0;
		padding-left: var(--space-l);
		font-variant-numeric: tabular-nums;
	}

	li::marker {
		color: var(--muted);
	}

	.empty,
	.more {
		margin: 0;
		color: var(--muted);
	}
</style>
