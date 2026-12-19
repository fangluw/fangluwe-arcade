<script lang="ts">
	import { WILD, type Face } from '@fangluw/arcade-core/liars-dice';

	type Props = {
		value: Face;
		counts?: boolean | null;
		size?: string;
		decorative?: boolean;
	};
	let { value, counts = null, size = '3rem', decorative = false }: Props = $props();

	const PIPS: Record<Face, [number, number][]> = {
		1: [[50, 50]],
		2: [[28, 28], [72, 72]],
		3: [[28, 28], [50, 50], [72, 72]],
		4: [[28, 28], [72, 28], [28, 72], [72, 72]],
		5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
		6: [[28, 25], [72, 25], [28, 50], [72, 50], [28, 75], [72, 75]]
	};

	const STAR = Array.from({ length: 10 }, (_, i) => {
		const r = i % 2 === 0 ? 26 : 11;
		const angle = (Math.PI / 5) * i - Math.PI / 2;
		return `${50 + r * Math.cos(angle)},${50 + r * Math.sin(angle)}`;
	}).join(' ');

	const label = $derived(
		(value === WILD ? '1, wild' : String(value)) +
			(counts === true ? ', counts' : counts === false ? ', does not count' : '')
	);
</script>

<svg
	viewBox="0 0 100 100"
	class:counts={counts === true}
	class:other={counts === false}
	style:width={size}
	style:height={size}
	role={decorative ? undefined : 'img'}
	aria-label={decorative ? undefined : label}
	aria-hidden={decorative ? 'true' : undefined}
>
	<rect x="5" y="5" width="90" height="90" rx="18" />
	{#if value === WILD}
		<polygon points={STAR} />
	{:else}
		{#each PIPS[value] as [cx, cy], i (i)}
			<circle {cx} {cy} r="9" />
		{/each}
	{/if}
</svg>

<style>
	svg {
		flex: none;
		display: block;
	}

	rect {
		fill: var(--die);
		stroke: var(--die);
		stroke-width: 4;
	}

	circle,
	polygon {
		fill: var(--on-color);
	}

	.counts rect {
		fill: var(--highlight);
		stroke: var(--on-color);
		stroke-width: 6;
	}

	.other rect {
		fill: transparent;
		stroke: var(--muted);
		stroke-dasharray: 10 8;
	}

	.other circle,
	.other polygon {
		fill: var(--muted);
	}
</style>
