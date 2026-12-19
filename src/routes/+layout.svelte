<script lang="ts">
	import '../app.css';
	import { navigating, page } from '$app/state';
	import SiteHeader from '$lib/components/layout/SiteHeader.svelte';
	import SiteFooter from '$lib/components/layout/SiteFooter.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const wide = $derived(page.route.id === '/games/battleship/[id]' && !page.error);
</script>

<SiteHeader user={data.user} />

{#if navigating.to}
	<div class="loading" aria-hidden="true">
		<span class="bar"></span>
		<span class="label">Loading…</span>
	</div>
{/if}
<p class="sr-only" role="status">{navigating.to ? 'Loading page…' : ''}</p>

<main class:wide>
	{@render children()}
</main>

<SiteFooter />

<style>
	main {
		flex: 1;
		width: 100%;
		max-width: 44rem;
		margin: 0 auto;
		padding: var(--space-xl) var(--space-l);
	}

	main.wide {
		max-width: 66rem;
	}

	.loading {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 20;
		pointer-events: none;
	}

	.bar {
		display: block;
		height: 4px;
		background: linear-gradient(90deg, transparent, var(--highlight), transparent) 0 0 / 40% 100% no-repeat,
			var(--surface-raised);
		animation: sweep 1.1s linear infinite;
	}

	.label {
		position: absolute;
		top: 8px;
		right: var(--space-s);
		padding: var(--space-3xs) var(--space-2xs);
		font-size: var(--step--1);
		font-weight: 600;
		color: var(--on-color);
		background: var(--highlight);
	}

	@keyframes sweep {
		from {
			background-position: -40% 0, 0 0;
		}
		to {
			background-position: 140% 0, 0 0;
		}
	}

	@media (max-width: 600px) {
		main {
			padding: var(--space-l) var(--space-s);
		}
	}
</style>
