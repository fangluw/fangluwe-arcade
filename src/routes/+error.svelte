<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import PageMeta from '$lib/components/layout/PageMeta.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	const HEADINGS: Record<number, string> = {
		400: "That address isn't right",
		401: 'Log in to see this game',
		403: "This game isn't open to you yet",
		404: 'Page not found',
		409: "This game can't be joined",
		503: "The game server isn't answering"
	};

	const status = $derived(page.status);
	const heading = $derived(HEADINGS[status] ?? 'Something went wrong');
	const message = $derived(
		page.error?.message && page.error.message !== 'Not Found' ? page.error.message : ''
	);
	const canRetry = $derived(status >= 500);
	let retrying = $state(false);

	function retry() {
		retrying = true;
		location.reload();
	}

	const loginHref = $derived(
		`${resolve('/login')}?redirectTo=${encodeURIComponent(page.url.pathname)}`
	);
</script>

<PageMeta title={heading} description="This page could not be shown." />

<h1>{heading}</h1>

{#if message}
	<p>{message}</p>
{:else if status === 404}
	<p>There is no page at this address. Check the link, or pick a page from the menu.</p>
{:else}
	<p>The page failed to load (error {status}). Try again, or pick a page from the menu.</p>
{/if}

{#if canRetry}
	<p>
		<Button variant="primary" onclick={retry} disabled={retrying}>
			{retrying ? 'Trying again…' : 'Try again'}
		</Button>
	</p>
{/if}

{#if status === 401}
	<p><a href={loginHref}>Log in</a> and you'll come straight back here.</p>
{/if}
{#if page.url.pathname.startsWith('/games/liars-dice')}
	<p><a href={resolve('/games/liars-dice')}>See all Liar's Dice rooms</a></p>
{:else if page.url.pathname.startsWith('/games/')}
	<p><a href={resolve('/games/battleship')}>See all Battleship games</a></p>
{/if}
<p><a href={resolve('/')}>Go to the home page</a></p>
