import { env } from '$env/dynamic/private';
import { demo } from './demo';
import { sanitySource } from './sanity';
import type { ContentSource } from './source';

export type { ContentSource, NewBookEntry } from './source';

export function content(): ContentSource {
	return isDemo() ? demo : sanitySource;
}

export const isDemo = () => env.DEMO_CONTENT === 'true';
