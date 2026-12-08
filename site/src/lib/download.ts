export async function downloadWithProgress(
	url: string,
	filename: string,
	onprogress: (loaded: number, total: number | null) => void
) {
	const res = await fetch(url);
	if (!res.ok || !res.body) throw new Error(`download ${res.status}`);
	const total = Number(res.headers.get('content-length')) || null;
	const reader = res.body.getReader();
	const chunks: BlobPart[] = [];
	let loaded = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		chunks.push(value);
		loaded += value.byteLength;
		onprogress(loaded, total);
	}
	const blob = new Blob(chunks, {
		type: res.headers.get('content-type') ?? 'application/octet-stream'
	});
	const href = URL.createObjectURL(blob);
	const a = Object.assign(document.createElement('a'), { href, download: filename });
	document.body.append(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(href), 60_000);
}

export const megabytes = (bytes: number) => (bytes / 1_000_000).toFixed(1).replace(/\.0$/, '');

export function saveAs(url: string, filename: string) {
	if (!url.startsWith('https://cdn.sanity.io/')) return url;
	const address = new URL(url);
	address.searchParams.set('dl', plainName(filename));
	return address.href;
}

export function plainName(filename: string) {
	return (
		filename
			.normalize('NFD')
			.replace(/[̀-ͯ]/g, '')
			.replace(/[^A-Za-z0-9._-]+/g, '-')
			.replace(/-+(\.|$)/g, '$1')
			.replace(/^-+/, '') || 'download'
	);
}

export const extension = (url: string, fallback: string) =>
	url
		.split('?')[0]
		.match(/\.(\w{2,4})$/)?.[1]
		?.toLowerCase() ?? fallback;
