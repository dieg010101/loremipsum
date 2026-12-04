<script lang="ts">
	import { tick } from 'svelte';

	// "enter with password", bottom right. a click turns the words into a field in the same
	// place (nothing else moves); return sends it. the right password reloads into the site,
	// a wrong one says so where the words were. without javascript it's a link to /enter.
	let { to }: { to: string } = $props();

	const href = $derived(to === '/' ? '/enter' : `/enter?to=${encodeURIComponent(to)}`);
	let open = $state(false);
	let wrong = $state(false);
	let sending = $state(false);
	let value = $state('');
	let field: HTMLInputElement | undefined = $state();

	async function show(event: MouseEvent) {
		event.preventDefault();
		open = true;
		await tick();
		field?.focus();
	}

	function close() {
		if (sending) return;
		open = false;
		wrong = false;
		value = '';
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (sending || !value.trim()) return;
		sending = true;
		wrong = false;
		const form = event.currentTarget as HTMLFormElement;
		try {
			const res = await fetch(form.action, {
				method: 'POST',
				headers: { accept: 'application/json', 'x-sveltekit-action': 'true' },
				body: new FormData(form)
			});
			const out = await res.json().catch(() => ({}));
			if (out.type === 'redirect') {
				location.assign(out.location);
				return;
			}
			wrong = true;
		} catch {
			wrong = true;
		}
		sending = false;
		value = '';
		await tick();
		field?.focus();
	}
</script>

{#if open}
	<form class="gate-pass" method="post" action="/enter?/in" onsubmit={submit}>
		<input type="hidden" name="to" value={to} />
		{#if wrong}<span class="gate-pass__wrong" aria-live="polite">that’s not it.</span>{/if}
		<input
			bind:this={field}
			bind:value
			class="gate-pass__field"
			name="password"
			type="password"
			autocomplete="current-password"
			placeholder="password"
			aria-label="password"
			aria-invalid={wrong ? 'true' : undefined}
			disabled={sending}
			onkeydown={(e) => e.key === 'Escape' && close()}
			onblur={() => !value && close()}
		/>
	</form>
{:else}
	<a class="gate-pass__open" {href} onclick={show}>enter with password</a>
{/if}

<style>
	.gate-pass {
		display: flex;
		align-items: baseline;
		justify-content: flex-end;
		gap: 12px;
		height: 16px;
		margin: 0;
	}
	.gate-pass__open,
	.gate-pass__open:visited {
		display: block;
		color: var(--black);
		text-decoration: none;
		line-height: 16px;
	}
	.gate-pass__open:hover {
		text-decoration: underline;
	}
	/* the field takes the words' place exactly: same line, same type, a hairline under it. */
	.gate-pass__field {
		box-sizing: border-box;
		width: 122px;
		height: 16px;
		margin: 0;
		padding: 0;
		border: 0;
		border-bottom: 1px solid var(--black);
		border-radius: 0;
		background: transparent;
		color: var(--black);
		font: inherit;
		font-size: 13px;
		line-height: 15px;
		text-align: right;
		outline: none;
	}
	.gate-pass__field::placeholder {
		color: var(--black);
		opacity: 0.4;
	}
	.gate-pass__wrong {
		color: var(--black);
	}
	/* phones zoom into fields set smaller than 16px: set it at 16 and draw it at 13. */
	@media (pointer: coarse) {
		.gate-pass__field {
			width: calc(122px / 0.8125);
			height: calc(16px / 0.8125);
			font-size: 16px;
			line-height: calc(15px / 0.8125);
			transform: scale(0.8125);
			transform-origin: right bottom;
			margin-left: calc(-122px / 0.8125 + 122px);
			margin-top: calc(-16px / 0.8125 + 16px);
		}
	}
</style>
