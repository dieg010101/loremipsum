<script lang="ts">
	import '$lib/styles/tokens.css';
	import '$lib/styles/base.css';
	import { beforeNavigate, goto } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Offline from '$lib/components/Offline.svelte';
	import PreviewBar from '$lib/components/PreviewBar.svelte';
	import LoadingBar from '$lib/components/LoadingBar.svelte';
	import GateBar from '$lib/components/GateBar.svelte';
	import { isShortcut, keys } from '$lib/keys.svelte';
	import { onMount } from 'svelte';
	import { jsonld, whole } from '$lib/seo';

	let { children } = $props();

	const title = $derived(page.data.title ? `${page.data.title} · lorem ipsum` : 'lorem ipsum');
	const description = $derived(page.data.description ?? page.data.settings.description);
	const image = $derived(
		whole(page.url.origin, page.data.image) ?? `${page.url.origin}/web-app-manifest-512x512.png`
	);

	onMount(() => {
		keys.load();
		document.documentElement.setAttribute('data-ready', '');
		const held = (window as { __full?: HTMLElement }).__full;
		delete (window as { __full?: HTMLElement }).__full;
		if (held?.isConnected) held.click();
	});

	let busy: ReturnType<typeof setTimeout> | undefined;

	beforeNavigate(({ willUnload }) => {
		if (willUnload) return;
		clearTimeout(busy);
		busy = setTimeout(() => document.documentElement.setAttribute('data-loading', ''), 150);
	});

	$effect(() => {
		if (navigating.to) return;
		clearTimeout(busy);
		document.documentElement.removeAttribute('data-loading');
	});

	function onkeydown(event: KeyboardEvent) {
		if (event.key !== '/' || !isShortcut(event)) return;
		event.preventDefault();
		if (page.url.pathname === '/index') document.getElementById('find')?.focus();
		else goto('/index?find=');
	}
</script>

<svelte:window {onkeydown} />

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta property="og:site_name" content="lorem ipsum art group" />
	<meta property="og:type" content={page.data.type ?? 'website'} />
	<meta property="og:title" content={page.data.title ?? 'lorem ipsum'} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={page.url.href} />
	<meta property="og:image" content={image} />
	<meta name="twitter:card" content={page.data.image ? 'summary_large_image' : 'summary'} />
	{#if page.status === 200}<link rel="canonical" href={page.url.origin + page.url.pathname} />
	{:else}<meta name="robots" content="noindex" />{/if}
	{#if page.data.schema}{@html jsonld(page.data.schema)}{/if}
</svelte:head>

{#if page.data.bare}
	<!-- the password page: only the card. -->
	{@render children()}
{:else}
	<a class="visually-hidden skip" href="#main">skip to the page</a>
	<Header />
	<main id="main" class="page" tabindex="-1">
		{@render children()}
	</main>
	<Footer />
	<Offline />
	<LoadingBar />
	{#if page.data.preview}<PreviewBar preview={page.data.preview} />
	{:else if page.data.gate?.inside}<GateBar />{/if}
{/if}
