<script lang="ts">
	import GateCard from '$lib/components/GateCard.svelte';
	import './gate.css';

	let { data, form } = $props();
</script>

<GateCard>
	<p><span class="strong">lorem ipsum</span> art group<br />is not open yet.</p>

	<form class="gate-enter" method="post" action="?/in">
		<input type="hidden" name="to" value={data.to} />
		<span class="gate-row">
			<label for="password">password</label>
			<!-- svelte-ignore a11y_autofocus -->
			<input
				class="field gate-field"
				id="password"
				name="password"
				type="password"
				autocomplete="current-password"
				required
				autofocus
				aria-invalid={form?.wrong ? 'true' : undefined}
				aria-describedby="password-message"
			/>
			<button class="button" type="submit">enter</button>
		</span>
		<p id="password-message" class="gate-message" class:error={form?.wrong} aria-live="polite">
			{form?.wrong ? 'that’s not it.' : ''}
		</p>
	</form>

	{#snippet corner()}
		<a class="gate-quiet" href="/closed{data.to === '/' ? '' : `?to=${encodeURIComponent(data.to)}`}"
			data-sveltekit-reload>back</a
		>
	{/snippet}
</GateCard>
