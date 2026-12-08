<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children, corner }: { children: Snippet; corner?: Snippet } = $props();
</script>

<div class="gate">
	<div class="gate__art">
		<img
			class="gate__picture"
			src="/closed/card.png"
			width="336"
			height="416"
			alt="a ribbon tied in a bow, with a card hanging from it on two dotted cords."
		/>
		<div class="gate__card">
			{@render children()}
		</div>
	</div>

	{#if corner}<div class="gate__corner">{@render corner()}</div>{/if}
</div>

<style>
	.gate {
		--s: 1;
		--drop: 0.4;

		position: relative;
		min-height: 100vh;
		min-height: 100svh;
		background: var(--white);
		color: var(--black);
		font-size: 13px;
		line-height: 1.5;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: max(48px, calc((100svh - 416px * var(--s)) * var(--drop))) var(--margin) 64px;
	}

	.gate__art {
		position: relative;
		width: calc(336px * var(--s));
		max-width: 100%;
		font-size: calc(13px * var(--s));
	}
	.gate__picture {
		display: block;
		width: 100%;
		height: auto;
		image-rendering: pixelated;
		user-select: none;
	}

	.gate__card {
		position: absolute;
		left: calc(7 / 336 * 100%);
		top: calc(200 / 416 * 100%);
		width: calc(317 / 336 * 100%);
		height: calc(201 / 416 * 100%);
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding: calc(36px * var(--s)) calc(18px * var(--s)) calc(12px * var(--s));
		text-align: left;
	}

	.gate__corner {
		position: absolute;
		right: var(--margin);
		bottom: var(--margin);
		line-height: 16px;
	}

	@media (min-width: 760px) {
		.gate {
			--drop: 0.45;
		}
	}
</style>
