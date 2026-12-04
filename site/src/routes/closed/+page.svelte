<script lang="ts">
	import { page } from '$app/state';
	import GateCard from '$lib/components/GateCard.svelte';
	import Newsletter from '$lib/components/Newsletter.svelte';
	import RichText from '$lib/components/RichText.svelte';
	import '../enter/gate.css';

	let { data } = $props();

	// without javascript the sign-up comes back here with its answer: stay open for it.
	let asking = $state(page.url.searchParams.get('signup') === 'newsletter');
	const enter = $derived(data.to === '/' ? '/enter' : `/enter?to=${encodeURIComponent(data.to)}`);

	function ontoggle(event: Event) {
		asking = (event.currentTarget as HTMLDetailsElement).open;
		if (asking) requestAnimationFrame(() => document.getElementById('opening')?.focus());
	}
</script>

<GateCard>
	<div class="gate-letter">
		{#each data.letter as paragraph, i (i)}<p><RichText text={paragraph} /></p>{/each}
	</div>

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

	{#snippet corner()}
		<a class="gate-quiet" href={enter} data-sveltekit-reload>enter with password</a>
	{/snippet}
</GateCard>
