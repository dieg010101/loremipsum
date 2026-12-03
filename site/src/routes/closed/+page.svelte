<script lang="ts">
	import { page } from '$app/state';
	import GateCard from '$lib/components/GateCard.svelte';
	import Newsletter from '$lib/components/Newsletter.svelte';
	import '../enter/gate.css';

	let { data } = $props();

	const email = $derived(page.data.settings.email);
	// without javascript the sign-up comes back here with its answer: stay open for it.
	let asking = $state(page.url.searchParams.get('signup') === 'newsletter');
	const enter = $derived(data.to === '/' ? '/enter' : `/enter?to=${encodeURIComponent(data.to)}`);

	function ontoggle(event: Event) {
		asking = (event.currentTarget as HTMLDetailsElement).open;
		if (asking) requestAnimationFrame(() => document.getElementById('opening')?.focus());
	}
</script>

<GateCard>
	<p><span class="strong">lorem ipsum</span> art group<br />is not open yet.</p>

	<!-- "tell me when it opens": the same list as the newsletter. -->
	<details class="gate-tell" open={asking} {ontoggle}>
		<summary>tell me when it opens</summary>
		<Newsletter
			label="email"
			tag="newsletter"
			id="opening"
			button="tell me"
			sending="sending…"
		/>
	</details>
	{#if !asking}<p><a href="mailto:{email}">{email}</a></p>{/if}

	{#snippet corner()}
		<a class="gate-quiet" href={enter} data-sveltekit-reload>enter with password</a>
	{/snippet}
</GateCard>
