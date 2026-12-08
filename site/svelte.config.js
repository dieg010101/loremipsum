import adapter from '@sveltejs/adapter-cloudflare';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		adapter: adapter(),
		inlineStyleThreshold: 12_000,
		serviceWorker: { register: true },
		csp: {
			mode: 'auto',
			directives: {
				'default-src': ['self'],
				'script-src': [
					'self',
					'unsafe-hashes',
					'sha256-7dQwUgLau1NFCCGjfn9FsYptB6ZtWxJin6VohGIu20I=',
					'sha256-VUVGOyseGtKszOJYyGJf5Tm3ov6AMeSYcYfhDvSrDMs=',
					'https://challenges.cloudflare.com'
				],
				'style-src': ['self', 'unsafe-inline'],
				'img-src': ['self', 'data:', 'blob:', 'https://cdn.sanity.io'],
				'media-src': ['self', 'blob:', 'https://cdn.sanity.io'],
				'connect-src': ['self', 'https://cdn.sanity.io'],
				'frame-src': ['self', 'https:', 'https://challenges.cloudflare.com'],
				'worker-src': ['self', 'blob:'],
				'font-src': ['self'],
				'object-src': ['none'],
				'base-uri': ['self'],
				'form-action': ['self'],
				'frame-ancestors': ['self']
			}
		}
	}
};

export default config;
