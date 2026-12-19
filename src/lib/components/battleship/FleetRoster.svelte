<script lang="ts">
	import type { BattleshipBoard } from '@fangluw/arcade-core';
	import { fleetRoster, shipTitle, type RosterShip } from '$lib/battleship/describe';

	let { board, label, own = false }: { board: BattleshipBoard; label: string; own?: boolean } = $props();

	const ships = $derived(fleetRoster(board));
	const afloat = $derived(ships.filter((ship) => !ship.sunk).length);

	function condition(ship: RosterShip) {
		if (ship.sunk) return 'Sunk';
		if (ship.hits === null) return 'Afloat';
		if (ship.hits === 0) return own ? 'No damage' : 'Afloat';
		return `${ship.hits} of ${ship.length} hit`;
	}
</script>

<div class="roster">
	<p class="count">{afloat} of {ships.length} ships afloat</p>
	<ul aria-label={label}>
		{#each ships as ship (ship.name)}
			<li class:sunk={ship.sunk}>
				<span class="name">
					{shipTitle(ship.name)}
					{#if ship.where}<span class="sr-only">, {ship.where}</span>{/if}
				</span>
				<span class="pips" aria-hidden="true">
					{#each Array.from({ length: ship.length }, (_, i) => i) as i (i)}
						<span class="pip" class:hit={ship.hits !== null && i < ship.hits} class:gone={ship.sunk}></span>
					{/each}
				</span>
				<span class="condition">{condition(ship)}</span>
			</li>
		{/each}
	</ul>
</div>

<style>
	.roster {
		display: grid;
		gap: var(--space-2xs);
		width: min(100%, 28rem);
	}

	.count {
		margin: 0;
		font-weight: 600;
	}

	ul {
		display: grid;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: minmax(6.5rem, 1fr) auto minmax(5.5rem, auto);
		align-items: center;
		gap: var(--space-xs);
		padding: var(--space-3xs) var(--space-2xs);
		background: var(--surface);
		font-size: var(--step--1);
	}

	.sunk .name {
		text-decoration: line-through;
		text-decoration-thickness: 2px;
	}

	.condition {
		text-align: right;
		color: var(--muted);
	}

	.sunk .condition {
		color: var(--hit);
		font-weight: 600;
	}

	.pips {
		display: flex;
		gap: 3px;
	}

	.pip {
		width: 0.7rem;
		height: 0.7rem;
		background: var(--hull);
	}

	.pip.hit {
		background: transparent;
		box-shadow: inset 0 0 0 2px var(--hit);
	}

	.pip.gone {
		background: linear-gradient(
			45deg,
			transparent 42%,
			var(--on-color) 42%,
			var(--on-color) 58%,
			transparent 58%
		),
		var(--sunk);
		box-shadow: none;
	}

	@media (max-width: 420px) {
		li {
			grid-template-columns: 1fr auto;
		}

		.condition {
			grid-column: 1 / -1;
			text-align: left;
		}
	}
</style>
