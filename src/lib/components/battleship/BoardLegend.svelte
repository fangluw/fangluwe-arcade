<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import CellMark from './CellMark.svelte';

	const items: { label: string; mark: ComponentProps<typeof CellMark> }[] = [
		{ label: 'Your ship', mark: { kind: 'ship', direction: 'horizontal', part: 'whole' } },
		{ label: 'Miss', mark: { kind: 'miss' } },
		{ label: 'Hit', mark: { kind: 'hit' } },
		{ label: 'Sunk ship', mark: { kind: 'sunk' } },
		{ label: 'Aiming here', mark: { kind: 'water', shown: true } }
	];
</script>

<ul class="legend" aria-label="What the squares mean">
	{#each items as item (item.label)}
		<li>
			<span class="swatch"><CellMark {...item.mark} /></span>
			{item.label}
		</li>
	{/each}
</ul>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2xs) var(--space-m);
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: var(--step--1);
	}

	li {
		display: flex;
		align-items: center;
		gap: var(--space-2xs);
	}

	.swatch {
		position: relative;
		display: block;
		width: 1.75rem;
		height: 1.75rem;
		background: var(--sea);
		outline: 2px solid var(--sea-line);
	}
</style>
