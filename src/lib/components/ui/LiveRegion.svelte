<script lang="ts">
	let { message = '' }: { message?: string } = $props();
</script>

<p class="sr-only" role="status" aria-live="polite" aria-atomic="true">{message}</p>
