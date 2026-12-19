<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import PageMeta from '$lib/components/layout/PageMeta.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TextField from '$lib/components/auth/TextField.svelte';
	import type { SubmitFunction } from '@sveltejs/kit';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
	let submitting = $state(false);

	const errors = $derived(form?.errors ?? {});

	const submit: SubmitFunction = () => {
		submitting = true;
		return async ({ update }) => {
			await update({ reset: false });
			submitting = false;
		};
	};
</script>

<PageMeta title="Create an account" description="Create an account to play Battleship in Carmen's Arcade." />

<div class="auth">
	<h1>Create an account</h1>
	<p>You need an account to start or join a Battleship game. Other players see your username, never your email.</p>

	<form method="POST" use:enhance={submit}>
		<TextField
			label="Email"
			name="email"
			type="email"
			autocomplete="email"
			required
			value={form?.values?.email ?? ''}
			error={errors.email}
		/>
		<TextField
			label="Username"
			name="username"
			autocomplete="username"
			required
			minlength={3}
			maxlength={20}
			pattern="[A-Za-z0-9_\-]+"
			value={form?.values?.username ?? ''}
			hint="3 to 20 letters, numbers, hyphens or underscores."
			error={errors.username}
		/>
		<TextField
			label="Password"
			name="password"
			type="password"
			autocomplete="new-password"
			required
			minlength={8}
			hint="At least 8 characters."
			error={errors.password}
		/>
		<TextField
			label="Confirm password"
			name="confirm"
			type="password"
			autocomplete="new-password"
			required
			error={errors.confirm}
		/>
		{#if form?.message}
			<p class="error" role="alert">{form.message}</p>
		{/if}
		<Button type="submit" variant="primary" disabled={submitting}>
			{submitting ? 'Creating account…' : 'Create account'}
		</Button>
	</form>

	<p>Already have an account? <a href={resolve('/login')}>Log in</a></p>
</div>

<style>
	.auth {
		display: grid;
		gap: var(--space-m);
		max-width: 26rem;
	}

	h1,
	p {
		margin: 0;
	}

	form {
		display: grid;
		gap: var(--space-s);
		padding: var(--space-m);
		background: var(--surface);
		border: var(--border);
	}

	.error {
		font-weight: 600;
		color: var(--hit);
	}
</style>
