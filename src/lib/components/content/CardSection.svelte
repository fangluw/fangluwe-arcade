<script lang="ts">
	import Section from './Section.svelte';
	import InfoCard from './InfoCard.svelte';
	import type { Card } from '$lib/data/profile';

	let { heading, items }: { heading: string; items: Card[] } = $props();
</script>

<Section {heading}>
	{#each items as item (item.title)}
		<InfoCard title={item.title} subtitle={item.subtitle}>
			<p>{item.body}</p>
		</InfoCard>
	{/each}
</Section>
