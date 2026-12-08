const KEY = 'lorem:keys';

function stored() {
	try {
		return localStorage.getItem(KEY) !== 'off';
	} catch {
		return true;
	}
}

class Keys {
	on = $state(true);

	load() {
		this.on = stored();
	}

	toggle() {
		this.on = !this.on;
		try {
			if (this.on) localStorage.removeItem(KEY);
			else localStorage.setItem(KEY, 'off');
		} catch {}
	}
}

export const keys = new Keys();

export function isShortcut(event: KeyboardEvent) {
	if (!keys.on || event.defaultPrevented) return false;
	if (event.metaKey || event.ctrlKey || event.altKey) return false;
	const target = event.target;
	if (!(target instanceof Element)) return true;
	return !target.closest(
		'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="slider"]'
	);
}
