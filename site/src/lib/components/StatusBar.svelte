<script lang="ts">
	import { onMount } from 'svelte';
	import type { Work } from '$lib/types';
	import { DOT, sp } from '$lib/spaces';
	import { isShortcut, keys } from '$lib/keys.svelte';

	type Props = {
		works: Work[];
		onfull: (index: number) => void;
		paused?: boolean;
		end?: string;
	};
	let { works, onfull, paused = false, end }: Props = $props();

	let at: number | null = $state(null);
	const current = $derived(works.find((w) => w.index === at) ?? null);
	const canFull = $derived(current?.medium === 'image' && Boolean(current.image));

	const TOP = 40;
	const rows = () =>
		works
			.map((w) => document.getElementById(`work-${w.index}`))
			.filter((el): el is HTMLElement => Boolean(el));

	function locate() {
		const middle = innerHeight / 2;
		const list = rows();
		let found: HTMLElement | null = null;
		for (const row of list) {
			if (row.getBoundingClientRect().top <= middle) found = row;
			else break;
		}
		if (found && found === list.at(-1) && found.getBoundingClientRect().bottom < middle - 120)
			found = null;
		at = found ? Number(found.dataset.work) : null;
	}

	onMount(() => {
		keys.load();
		let frame = 0;
		const schedule = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(locate);
		};
		locate();
		addEventListener('scroll', schedule, { passive: true });
		addEventListener('resize', schedule, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			removeEventListener('scroll', schedule);
			removeEventListener('resize', schedule);
		};
	});

	function go(target: HTMLElement) {
		target.scrollIntoView({ block: 'start', behavior: 'instant' });
		target.focus({ preventScroll: true });
		locate();
	}

	function step(by: 1 | -1) {
		const list = rows();
		const endTarget = end ? document.getElementById(end) : null;
		const targets = endTarget ? [...list, endTarget] : list;
		if (by === 1) {
			const next = targets.find((el) => el.getBoundingClientRect().top > TOP + 2);
			if (next) go(next);
		} else {
			const before = targets.findLast((el) => el.getBoundingClientRect().top < TOP - 2);
			if (before) go(before);
			else if (scrollY > 0) {
				scrollTo({ top: 0, behavior: 'instant' });
				if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
				locate();
			}
		}
	}

	function onkeydown(event: KeyboardEvent) {
		if (paused || !isShortcut(event)) return;
		if (event.key === 'k') step(1);
		else if (event.key === 'j') step(-1);
		else if (event.key === 'f' && current && canFull) onfull(current.index);
		else return;
		event.preventDefault();
	}
</script>

<svelte:window {onkeydown} />

{#if current}
	<p class="bar desktop-only">
		<span aria-hidden="true"
			>{current.number}{sp(2)}{current.title}{#if keys.on}{DOT}j / k: previous and next work{#if canFull}{DOT}f:
					full size{/if}{/if}</span
		>{DOT}{#if keys.on}<button class="link-button" type="button" onclick={() => keys.toggle()}
				>keys off</button
			>{:else}keys are off.{' '}<button
				class="link-button"
				type="button"
				onclick={() => keys.toggle()}>turn them on</button
			>{/if}
	</p>
{/if}
