<script lang="ts">
	import type { Snippet } from 'svelte';
	import { BATTLESHIP_SIZE, type BattleshipBoard, type Square } from '@fangluw/arcade-core';
	import { COLUMNS, ROWS, boardSquares, squareLabel } from '$lib/battleship/describe';
	import CellMark from './CellMark.svelte';

	type Props = {
		board: BattleshipBoard;
		title: string;
		subtitle?: string;
		summary?: string;
		own?: boolean;
		interactive?: boolean;
		canFire?: boolean;
		pending?: Square | null;
		fresh?: Map<string, number>;
		onfire?: (x: number, y: number) => void;
		children?: Snippet;
	};
	let {
		board,
		title,
		subtitle = '',
		summary = '',
		own = false,
		interactive = false,
		canFire = false,
		pending = null,
		fresh = new Map(),
		onfire = () => {},
		children
	}: Props = $props();

	const id = $props.id();
	const squares = $derived(boardSquares(board));

	let focus = $state({ x: 0, y: 0 });
	let sea = $state<HTMLElement>();

	const STEPS: Record<string, [number, number]> = {
		ArrowUp: [0, -1],
		ArrowDown: [0, 1],
		ArrowLeft: [-1, 0],
		ArrowRight: [1, 0]
	};
	const LAST = BATTLESHIP_SIZE - 1;
	const clamp = (n: number) => Math.min(Math.max(n, 0), LAST);

	function handleKeydown(event: KeyboardEvent) {
		let { x, y } = focus;
		if (event.key in STEPS) {
			const [dx, dy] = STEPS[event.key];
			x = clamp(x + dx);
			y = clamp(y + dy);
		} else if (event.key === 'Home') {
			x = 0;
			if (event.ctrlKey) y = 0;
		} else if (event.key === 'End') {
			x = LAST;
			if (event.ctrlKey) y = LAST;
		} else {
			return;
		}
		event.preventDefault();
		focus = { x, y };
		sea?.querySelector<HTMLElement>(`[data-x="${x}"][data-y="${y}"]`)?.focus();
	}
</script>

<section class="panel" aria-labelledby="{id}-title">
	<div class="panel-head">
		<h2 id="{id}-title">{title}</h2>
		{#if subtitle}<p class="subtitle">{subtitle}</p>{/if}
	</div>
	{#if interactive}
		<p id="{id}-help" class="help">Arrow keys aim, Enter or Space fires.</p>
	{/if}

	<div class="chart">
		<span class="corner" aria-hidden="true"></span>
		<div class="cols" aria-hidden="true">
			{#each COLUMNS as letter (letter)}<span>{letter}</span>{/each}
		</div>
		<div class="rows" aria-hidden="true">
			{#each ROWS as row (row)}<span>{row + 1}</span>{/each}
		</div>

		{#if interactive}
			<div
				class="sea"
				role="group"
				aria-label="{title}, columns A to J, rows 1 to 10"
				aria-describedby="{id}-help"
				aria-busy={pending ? 'true' : undefined}
				bind:this={sea}
			>
				{#each squares as row, y}
					{#each row as square, x}
						{@const key = `${x},${y}`}
						{@const open = square.kind === 'water'}
						{@const firing = pending?.x === x && pending?.y === y}
						<button
							type="button"
							class="square"
							class:armed={canFire && open}
							data-x={x}
							data-y={y}
							tabindex={focus.x === x && focus.y === y ? 0 : -1}
							aria-label={squareLabel(square, x, y, own)}
							aria-disabled={canFire && open ? undefined : 'true'}
							onclick={() => onfire(x, y)}
							onfocus={() => (focus = { x, y })}
							onkeydown={handleKeydown}
						>
							<CellMark
								kind={square.kind}
								direction={square.direction}
								part={square.part}
								animate={fresh.has(key)}
								delay={fresh.get(key) ?? 0}
								crosshair={canFire && open}
								locking={firing}
							/>
						</button>
					{/each}
				{/each}
			</div>
		{:else}
			<div class="sea" role="img" aria-label={summary || title}>
				{#each squares as row, y}
					{#each row as square, x}
						{@const key = `${x},${y}`}
						<div class="square">
							<CellMark
								kind={square.kind}
								direction={square.direction}
								part={square.part}
								animate={fresh.has(key)}
								delay={fresh.get(key) ?? 0}
							/>
						</div>
					{/each}
				{/each}
			</div>
		{/if}
	</div>

	{@render children?.()}
</section>

<style>
	.panel {
		display: grid;
		gap: var(--space-xs);
		align-content: start;
		min-width: 0;
	}

	.panel-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--space-3xs) var(--space-s);
	}

	h2 {
		margin: 0;
	}

	.subtitle,
	.help {
		margin: 0;
		color: var(--muted);
	}

	.help {
		font-size: var(--step--1);
	}

	.chart {
		--axis: 1.5rem;
		--gap: 2px;
		--edge: calc(3px + var(--gap));
		display: grid;
		grid-template-columns: var(--axis) minmax(0, 1fr);
		grid-template-rows: var(--axis) auto;
		width: min(100%, 28rem);
	}

	.cols,
	.rows {
		display: grid;
		gap: var(--gap);
		font-size: var(--step--1);
		font-weight: 600;
		color: var(--muted);
		font-variant-numeric: tabular-nums;
		line-height: 1;
	}

	.cols {
		grid-template-columns: repeat(10, minmax(0, 1fr));
		padding: 0 var(--edge) 0.25rem;
	}

	.rows {
		grid-template-rows: repeat(10, minmax(0, 1fr));
		padding: var(--edge) 0.3rem var(--edge) 0;
	}

	.cols span,
	.rows span {
		display: grid;
		place-items: center;
	}

	.cols span {
		align-items: end;
	}

	.rows span {
		justify-items: end;
	}

	.sea {
		display: grid;
		grid-template-columns: repeat(10, minmax(0, 1fr));
		gap: var(--gap);
		padding: var(--gap);
		background: var(--sea-line);
		border: var(--border);
	}

	.square {
		position: relative;
		display: block;
		aspect-ratio: 1;
		min-width: 0;
		margin: 0;
		padding: 0;
		color: inherit;
		background: var(--sea);
		border: 0;
		border-radius: 0;
	}

	button.square {
		cursor: not-allowed;
	}

	button.square.armed {
		cursor: crosshair;
	}

	button.square.armed:hover {
		background: var(--sea-hover);
	}

	button.square:focus-visible {
		z-index: 1;
		outline: 3px solid var(--highlight);
		outline-offset: -3px;
	}

	.armed:hover :global(.crosshair),
	.armed:focus-visible :global(.crosshair) {
		opacity: 1;
	}

	@media (max-width: 600px) {
		.chart {
			--axis: 1.15rem;
		}

		.cols,
		.rows {
			font-size: var(--step--2);
		}
	}
</style>
