<script lang="ts">
	import type { Snippet } from 'svelte';

	// the password page, drawn like the instagram post: the bow, two dotted cords (shortened
	// from figma's R3) and the hairline card they hold, as one 1-bit picture. the card is a
	// little taller than R3's so "tell me when it opens" fits under the letter. the words on
	// the card are real text laid over it. everything (picture, type, spacing) is measured in
	// the picture's own pixels times --s, so the card keeps its proportions at every size.
	let { children, corner }: { children: Snippet; corner?: Snippet } = $props();
</script>

<div class="gate">
	<p class="gate__wordmark">lorem ipsum</p>

	<div class="gate__art">
		<img
			class="gate__picture"
			src="/closed/card.png"
			width="336"
			height="456"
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
		/* the picture is 336×456; its card is the box at 7,200, 317×241. */
		--s: 1;
		--drop: 0.4; /* how much of the spare height sits above the bow */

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
		padding: max(48px, calc((100svh - 456px * var(--s)) * var(--drop))) var(--margin) 64px;
	}

	.gate__wordmark {
		position: absolute;
		top: var(--margin);
		left: var(--margin);
		line-height: 16px;
	}

	.gate__art {
		position: relative;
		width: calc(336px * var(--s));
		max-width: 100%;
		/* the card's type grows with the picture. */
		font-size: calc(13px * var(--s));
	}
	.gate__picture {
		display: block;
		width: 100%;
		height: auto;
		/* every dot stays a dot on a sharper screen. */
		image-rendering: pixelated;
		user-select: none;
	}

	.gate__card {
		position: absolute;
		left: calc(7 / 336 * 100%);
		top: calc(200 / 456 * 100%);
		width: calc(317 / 336 * 100%);
		height: calc(241 / 456 * 100%);
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		/* clear of the grommets; opening "tell me when it opens" never moves the letter. */
		padding: calc(36px * var(--s)) calc(18px * var(--s)) calc(12px * var(--s));
		text-align: left;
	}

	.gate__corner {
		position: absolute;
		right: var(--margin);
		bottom: var(--margin);
		line-height: 16px;
	}

	/* a big enough window: the picture at one and a half times, like the post. */
	@media (min-width: 760px) and (min-height: 740px) {
		.gate {
			--s: 1.5;
			--drop: 0.5;
		}
	}
</style>
