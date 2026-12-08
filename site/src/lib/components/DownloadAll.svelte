<script lang="ts">
	import { fileSize } from '$lib/format';
	import { saveAs } from '$lib/download';

	type Entry = { name: string; url: string };
	type Props = {
		label: string;
		zip: string | null;
		bytes: number | null;
		entries: Entry[];
		filename: string;
		email: string;
		suffix?: boolean;
		href: string;
	};
	let { label, zip, bytes, entries, filename, email, suffix = true, href }: Props = $props();

	type Status =
		| { kind: 'idle' }
		| { kind: 'making'; percent: number }
		| { kind: 'ready'; url: string }
		| { kind: 'failed' };
	let status: Status = $state({ kind: 'idle' });
	let fellBack = false;

	const CELLS = 16;
	const bar = (percent: number) => {
		const filled = Math.round((percent / 100) * CELLS);
		return `[${'#'.repeat(filled)}${'.'.repeat(CELLS - filled)}]`;
	};

	async function make(event: MouseEvent) {
		if (
			zip ||
			event.metaKey ||
			event.ctrlKey ||
			event.shiftKey ||
			event.altKey ||
			event.button !== 0
		)
			return;
		event.preventDefault();
		if (status.kind === 'making') return;
		status = { kind: 'making', percent: 0 };
		try {
			const { downloadZip } = await import('client-zip');
			let loaded = 0;
			const total = bytes ?? 0;
			const counted = async function* () {
				for (const entry of entries) {
					const res = await fetch(entry.url, { cache: 'no-cache' });
					if (!res.ok || !res.body) throw new Error(`${entry.url}: ${res.status}`);
					const reader = res.body.getReader();
					const chunks: Uint8Array[] = [];
					for (;;) {
						const { done, value } = await reader.read();
						if (done) break;
						chunks.push(value);
						loaded += value.byteLength;
						if (total)
							status = {
								kind: 'making',
								percent: Math.min(99, Math.round((loaded / total) * 100))
							};
					}
					yield { name: entry.name, input: new Blob(chunks as BlobPart[]) };
				}
			};
			const blob = await downloadZip(counted()).blob();
			const url = URL.createObjectURL(blob);
			status = { kind: 'ready', url };
			const a = document.createElement('a');
			a.href = url;
			a.download = filename;
			a.click();
		} catch (error) {
			console.error('zip', error);
			if (!fellBack) {
				fellBack = true;
				status = { kind: 'idle' };
				location.assign(href);
				return;
			}
			status = { kind: 'failed' };
		}
	}

	const size = $derived(fileSize(bytes));
</script>

{#if status.kind === 'making'}
	<span role="status"
		>making the zip… {status.percent}%<br /><span class="mono">{bar(status.percent)}</span></span
	>
{:else if status.kind === 'ready'}
	<span role="status"
		>ready. if it didn’t start, <a href={status.url} download={filename}>download it here</a>.</span
	>
{:else if status.kind === 'failed'}
	<span role="status"
		>that didn’t work. <button class="link-button" type="button" onclick={make}>try again</button>,
		<a href={zip ? saveAs(zip, filename) : href} download={filename}>download it straight from us</a
		>, or
		<a href="mailto:{email}?subject={encodeURIComponent(filename)}">write to us</a> and we’ll send it.</span
	>
{:else}
	<a href={zip ? saveAs(zip, filename) : href} download={filename} onclick={make}>{label}</a
	>{#if suffix}{' '}(.zip{size ? `, ${size}` : ''}){/if}
{/if}
