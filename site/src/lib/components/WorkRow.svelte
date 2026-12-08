<script lang="ts">
	import { edit } from '$lib/edit';
	import './work-row.css';
	import type { Work } from '$lib/types';
	import WorkMedia from './WorkMedia.svelte';
	import WorkLabel from './WorkLabel.svelte';
	import WorkTombstone from './WorkTombstone.svelte';

	type Props = {
		work: Work;
		eager?: boolean;
		whole?: boolean;
		onfull?: () => void;
		ontogglerecord?: () => void;
		id?: string;
		heading?: 2 | 3;
	};
	let { work, eager, whole, onfull, ontogglerecord, id, heading = 3 }: Props = $props();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex: it is only ever -1. -->
<article
	class="work-row grid"
	{id}
	data-work={work.index}
	data-sanity={edit('work', work.id, 'title')}
	tabindex={id ? -1 : undefined}
	aria-label="{work.number} {work.title}"
>
	<div class="work-row__media">
		<WorkMedia {work} {eager} {whole} {onfull} {heading} />
	</div>
	<div class="work-row__label desktop-only">
		<WorkLabel {work} {onfull} {ontogglerecord} artist={whole} />
	</div>
	<div class="work-row__tombstone mobile-only">
		<WorkTombstone {work} {onfull} />
	</div>
</article>
