<script lang="ts">
	import { asset } from '$app/paths';

	let { avatar, alt, text }: { avatar: Parameters<typeof asset>[0]; alt: string; text: string } = $props();
</script>

<img src={asset(avatar)} {alt} width="200" height="200" />
<p>{text}</p>
