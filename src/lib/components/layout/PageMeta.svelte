<script lang="ts">
	import { site } from '$lib/data/site';

	let { title = '', description }: { title?: string; description: string } = $props();

	const fullTitle = $derived(title ? `${title} | ${site.title}` : site.homeTitle);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={description} />
</svelte:head>
