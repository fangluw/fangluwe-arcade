<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import PageMeta from '$lib/components/layout/PageMeta.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TextField from '$lib/components/auth/TextField.svelte';
	import type { SubmitFunction } from '@sveltejs/kit';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let submitting = $state(false);

	const submit: SubmitFunction = () => {
		submitting = true;
		return async ({ update }) => {
			await update({ reset: false });
			submitting = false;
		};
	};
</script>

<PageMeta title="Log in" description="Log in to play Battleship in Carmen's Arcade." />

<div class="auth">
	<h1>Log in</h1>
	{#if data.loggedOut}
		<p class="note" role="status">You've logged out.</p>
	{/if}

	<form method="POST" use:enhance={submit}>
		<input type="hidden" name="redirectTo" value={data.redirectTo} />
		<TextField label="Email" name="email" type="email" autocomplete="email" required value={form?.email ?? ''} />
		<TextField label="Password" name="password" type="password" autocomplete="current-password" required />
		{#if form?.message}
			<p class="error" role="alert">{form.message}</p>
		{/if}
		<Button type="submit" variant="primary" disabled={submitting}>
			{submitting ? 'Logging in…' : 'Log in'}
		</Button>
	</form>

	<p>New here? <a href={resolve('/register')}>Create an account</a></p>
</div>

<style>
	.auth {
		display: grid;
		gap: var(--space-m);
		max-width: 26rem;
	}

	h1 {
		margin: 0;
	}

	form {
		display: grid;
		gap: var(--space-s);
		padding: var(--space-m);
		background: var(--surface);
		border: var(--border);
	}

	.note,
	.error {
		margin: 0;
		font-weight: 600;
	}

	.note {
		color: var(--success);
	}

	.error {
		color: var(--hit);
	}

	p {
		margin: 0;
	}
</style>
