import { readFileSync, writeFileSync } from 'node:fs';

const file = '.svelte-kit/cloudflare/_worker.js';
const before = 'let pragma = req.headers.get("cache-control") || "";';
const after =
	'let pragma = (/(?:^|;\\s*)lorem-preview=/.test(req.headers.get("cookie") || "") ? "no-cache" : "") || req.headers.get("cache-control") || "";';

const code = readFileSync(file, 'utf8');
if (code.includes(after)) process.exit(0);
if (code.split(before).length !== 2) {
	console.error(
		`preview-cache: couldn't find the cache check in ${file}. see scripts/preview-cache.mjs.`
	);
	process.exit(1);
}
writeFileSync(file, code.replace(before, after));
console.log('preview-cache: preview requests skip the worker cache.');
