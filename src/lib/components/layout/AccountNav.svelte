<script lang="ts">
	import { resolve } from '$app/paths';

	let { user = null }: { user?: App.Locals['user'] } = $props();
</script>

<nav class="account" aria-label="Account">
	{#if user}
		<p class="who">
			<span class="signed-in">Signed in as</span>
			<strong>{user.username}</strong>
		</p>
		<form method="POST" action={resolve('/logout')}>
			<button type="submit">Log out</button>
		</form>
	{:else}
		<a href={resolve('/login')}>Log in</a>
		<a href={resolve('/register')} class="register">Register</a>
	{/if}
</nav>

<style>
	.account {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2xs);
	}

	.who {
		margin: 0;
		color: var(--muted);
	}

	strong {
		color: var(--text);
	}

	a,
	button {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		padding: 0 var(--space-xs);
		font-weight: 600;
		color: var(--text);
		text-decoration: none;
		background: transparent;
		border: 2px solid var(--line);
		cursor: pointer;
	}

	.register {
		color: var(--on-color);
		background: var(--highlight);
	}

	a:hover,
	button:hover {
		color: var(--on-color);
		background: var(--clue);
	}

	@media (max-width: 600px) {
		.signed-in {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip: rect(0, 0, 0, 0);
			white-space: nowrap;
		}

		a,
		button {
			padding: 0 var(--space-2xs);
			font-size: var(--step--1);
		}
	}
</style>
