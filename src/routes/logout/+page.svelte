<script lang="ts">
	import PageMeta from '$lib/components/layout/PageMeta.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<PageMeta title="Log out" description="Log out of Carmen's Arcade." />

<h1>Log out</h1>
<p>You're signed in as {data.user?.username}.</p>
<form method="POST">
	<Button type="submit" variant="primary">Log out</Button>
</form>
