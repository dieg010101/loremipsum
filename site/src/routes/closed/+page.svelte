<script lang="ts">
	import GateCard from '$lib/components/GateCard.svelte';
	import GatePassword from '$lib/components/GatePassword.svelte';
	import RichText from '$lib/components/RichText.svelte';
	import '../enter/gate.css';

	let { data } = $props();
</script>

<GateCard>
	<div class="gate-letter">
		{#each data.letter as paragraph, i (i)}<p><RichText text={paragraph} /></p>{/each}
	</div>

	{#snippet corner()}
		<GatePassword to={data.to} />
	{/snippet}
</GateCard>
