<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Props = Omit<HTMLInputAttributes, 'value'> & {
		label: string;
		name: string;
		value?: string;
		error?: string;
		hint?: string;
	};
	let { label, name, type = 'text', value = '', error = '', hint = '', ...rest }: Props = $props();

	const id = $props.id();
	const describedBy = $derived(
		[hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
	);
</script>

<div class="field">
	<label for={id}>{label}</label>
	<input
		{id}
		{name}
		{type}
		{value}
		aria-invalid={error ? 'true' : undefined}
		aria-describedby={describedBy}
		{...rest}
	/>
	{#if hint}<p id="{id}-hint" class="hint">{hint}</p>{/if}
	{#if error}<p id="{id}-error" class="error">{error}</p>{/if}
</div>

<style>
	.field {
		display: grid;
		gap: var(--space-3xs);
	}

	label {
		font-weight: 600;
	}

	input {
		min-height: var(--tap);
		padding: 0 var(--space-xs);
		color: var(--text);
		background: var(--surface);
		border: 2px solid var(--line);
		border-radius: 0;
	}

	input[aria-invalid='true'] {
		border-color: var(--hit);
	}

	.hint,
	.error {
		margin: 0;
		font-size: var(--step--1);
	}

	.hint {
		color: var(--muted);
	}

	.error {
		font-weight: 600;
		color: var(--hit);
	}
</style>
