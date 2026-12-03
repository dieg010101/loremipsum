<script lang="ts">
	import type { Snippet } from 'svelte';

	// the password page (figma, section O, "R3"): the bow, its two dotted cords and the
	// hairline card they hold, one 1-bit picture per composition. the words on the card
	// are real text laid over the picture's card, so they can be read, copied and linked.
	let { children, corner }: { children: Snippet; corner?: Snippet } = $props();
</script>

<div class="gate">
	<p class="gate__wordmark">lorem ipsum</p>

	<div class="gate__art">
		<picture>
			<source media="(max-width: 759px)" srcset="/closed/bow-mobile.png" width="336" height="464" />
			<img
				class="gate__picture"
				src="/closed/bow-desktop.png"
				width="506"
				height="580"
				alt="a ribbon tied in a bow, with a card hanging from it on two dotted cords."
			/>
		</picture>
		<div class="gate__card">
			{@render children()}
		</div>
	</div>

	{#if corner}<div class="gate__corner">{@render corner()}</div>{/if}
</div>

<style>
	/* the figma frames: desktop 1440×900, mobile 390×844, white, helvetica 13/150%. */
	.gate {
		--art-w: 506px;
		--art-h: 580px;
		/* the card inside the picture, in its pixels. */
		--card-x: 82;
		--card-y: 360;
		--card-w: 345;
		--card-h: 205;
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
		padding: max(48px, calc((100svh - var(--art-h)) * var(--drop))) var(--margin) 56px;
	}

	.gate__wordmark {
		position: absolute;
		top: var(--margin);
		left: var(--margin);
		line-height: 16px;
	}

	.gate__art {
		position: relative;
		width: min(var(--art-w), 100%);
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
		left: calc(var(--card-x) / 506 * 100%);
		top: calc(var(--card-y) / 580 * 100%);
		width: calc(var(--card-w) / 506 * 100%);
		height: calc(var(--card-h) / 580 * 100%);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		/* clear of the grommets; the text sits a little high, as in the figma. */
		padding: 20px 24px 28px;
		text-align: center;
	}

	.gate__corner {
		position: absolute;
		right: var(--margin);
		bottom: var(--margin);
		line-height: 16px;
	}

	@media (max-width: 759px) {
		.gate {
			--art-w: 336px;
			--art-h: 464px;
			--card-x: 7;
			--card-y: 248;
			--card-w: 319;
			--card-h: 201;
			--drop: 0.27;
		}
		.gate__card {
			left: calc(var(--card-x) / 336 * 100%);
			top: calc(var(--card-y) / 464 * 100%);
			width: calc(var(--card-w) / 336 * 100%);
			height: calc(var(--card-h) / 464 * 100%);
			padding: 18px 16px 24px;
		}
	}
</style>
