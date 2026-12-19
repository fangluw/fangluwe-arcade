<script lang="ts">
	import type { ShipDirection } from '@fangluw/arcade-core';
	import type { ShipPart, SquareKind } from '$lib/battleship/describe';

	type Props = {
		kind: SquareKind;
		direction?: ShipDirection | null;
		part?: ShipPart | 'whole' | null;
		animate?: boolean;
		delay?: number;
		crosshair?: boolean;
		locking?: boolean;
		shown?: boolean;
	};
	let {
		kind,
		direction = null,
		part = null,
		animate = false,
		delay = 0,
		crosshair = false,
		locking = false,
		shown = false
	}: Props = $props();
</script>

{#if direction && (kind === 'ship' || kind === 'hit')}
	<span class="hull {direction} {part}" aria-hidden="true"></span>
{/if}

{#if kind === 'miss'}
	<svg class="mark miss" class:animate viewBox="0 0 24 24" aria-hidden="true" style:--delay="{delay}ms">
		{#if animate}<circle class="spray" cx="12" cy="12" r="10" />{/if}
		<circle class="ring" cx="12" cy="12" r="6" />
		<circle class="dot" cx="12" cy="12" r="1.75" />
	</svg>
{:else if kind === 'hit'}
	<svg class="mark hit" class:animate viewBox="0 0 24 24" aria-hidden="true" style:--delay="{delay}ms">
		{#if animate}<circle class="flash" cx="12" cy="12" r="11" />{/if}
		<path class="outline" d="M7 7l10 10M17 7L7 17" />
		<path class="cross" d="M7 7l10 10M17 7L7 17" />
	</svg>
{:else if kind === 'sunk'}
	<svg class="mark sunk" class:animate viewBox="0 0 24 24" aria-hidden="true" style:--delay="{delay}ms">
		<rect class="wreck" x="2.5" y="2.5" width="19" height="19" rx="2.5" />
		<path class="cross" d="M7.5 7.5l9 9M16.5 7.5l-9 9" />
	</svg>
{:else if crosshair || locking || shown}
	<svg class="mark crosshair" class:locking class:shown viewBox="0 0 24 24" aria-hidden="true">
		<circle cx="12" cy="12" r="6.5" />
		<path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5" />
	</svg>
{/if}

<style>
	.mark {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}

	.mark :global(*) {
		transform-box: fill-box;
		transform-origin: center;
	}

	.hull {
		position: absolute;
		background: var(--hull);
	}

	.hull.horizontal {
		top: 24%;
		bottom: 24%;
		left: -1px;
		right: -1px;
	}

	.hull.vertical {
		left: 24%;
		right: 24%;
		top: -1px;
		bottom: -1px;
	}

	.hull.horizontal.bow {
		left: 12%;
		border-radius: 999px 0 0 999px;
	}

	.hull.horizontal.stern {
		right: 12%;
		border-radius: 0 0.35rem 0.35rem 0;
	}

	.hull.vertical.bow {
		top: 12%;
		border-radius: 999px 999px 0 0;
	}

	.hull.vertical.stern {
		bottom: 12%;
		border-radius: 0 0 0.35rem 0.35rem;
	}

	.hull.horizontal.whole {
		left: 12%;
		right: 12%;
		border-radius: 999px;
	}

	.miss .ring {
		fill: none;
		stroke: var(--miss);
		stroke-width: 2.5;
	}

	.miss .dot {
		fill: var(--miss);
	}

	.miss .spray {
		fill: none;
		stroke: var(--miss);
		stroke-width: 1.5;
		opacity: 0;
	}

	.hit .outline {
		fill: none;
		stroke: var(--on-color);
		stroke-width: 7;
		stroke-linecap: round;
	}

	.hit .cross {
		fill: none;
		stroke: var(--hit);
		stroke-width: 3.5;
		stroke-linecap: round;
	}

	.hit .flash {
		fill: var(--hit);
		opacity: 0;
	}

	.sunk .wreck {
		fill: var(--sunk);
	}

	.sunk .cross {
		fill: none;
		stroke: var(--on-color);
		stroke-width: 3;
		stroke-linecap: round;
	}

	.crosshair {
		fill: none;
		stroke: var(--highlight);
		stroke-width: 2;
		stroke-linecap: round;
		opacity: 0;
		transition: opacity 0.12s ease;
	}

	.crosshair.shown,
	.crosshair.locking {
		opacity: 1;
	}

	.crosshair.locking {
		animation: lock 0.9s ease-in-out infinite;
	}

	.animate.miss .ring {
		animation: ripple 0.55s cubic-bezier(0.2, 0.8, 0.3, 1) var(--delay) both;
	}

	.animate.miss .spray {
		animation: spray 0.9s ease-out var(--delay) both;
	}

	.animate.hit .outline,
	.animate.hit .cross {
		animation: strike 0.45s cubic-bezier(0.2, 1.5, 0.4, 1) var(--delay) both;
	}

	.animate.hit .flash {
		animation: flash 0.6s ease-out var(--delay) both;
	}

	.animate.sunk .wreck {
		animation: founder 0.7s ease-out var(--delay) both;
	}

	.animate.sunk .cross {
		animation: strike 0.45s cubic-bezier(0.2, 1.5, 0.4, 1) calc(var(--delay) + 150ms) both;
	}

	@keyframes ripple {
		from {
			transform: scale(0.2);
			opacity: 0;
		}
		to {
			transform: scale(1);
			opacity: 1;
		}
	}

	@keyframes spray {
		from {
			transform: scale(0.5);
			opacity: 0.9;
		}
		to {
			transform: scale(1.35);
			opacity: 0;
		}
	}

	@keyframes strike {
		from {
			transform: scale(1.9);
			opacity: 0;
		}
		to {
			transform: scale(1);
			opacity: 1;
		}
	}

	@keyframes flash {
		from {
			transform: scale(0.2);
			opacity: 0.85;
		}
		to {
			transform: scale(1.4);
			opacity: 0;
		}
	}

	@keyframes founder {
		0% {
			transform: scale(0.5) rotate(-8deg);
			opacity: 0;
		}
		60% {
			transform: scale(1.08) rotate(3deg);
			opacity: 1;
		}
		100% {
			transform: scale(1) rotate(0deg);
			opacity: 1;
		}
	}

	@keyframes lock {
		0%,
		100% {
			transform: scale(0.85);
		}
		50% {
			transform: scale(1.05);
		}
	}
</style>
