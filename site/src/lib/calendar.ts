export function openingText(credit: string | null | undefined, link: string) {
	const who = credit?.replace(/\s*\n\s*/g, ' ').trim();
	return `${who ? `with ${who.replace(/\.?$/, '.')} ` : ''}online, at ${link}. it stays open.`;
}

const stamp = (date: Date) =>
	date
		.toISOString()
		.replace(/[-:]/g, '')
		.replace(/\.\d{3}/, '');

export function googleEventHref(
	e: { number: number; title: string; opens: string },
	link: string,
	credit?: string | null
) {
	const start = new Date(e.opens);
	const end = new Date(start.getTime() + 60 * 60 * 1000);
	const params = new URLSearchParams({
		action: 'TEMPLATE',
		text: `${e.title}, exhibition ${e.number} opens`,
		dates: `${stamp(start)}/${stamp(end)}`,
		details: openingText(credit, link),
		location: link,
		trp: 'false'
	});
	return `https://calendar.google.com/calendar/render?${params}`;
}

export function subscribeHrefs(origin: string) {
	const feed = `${origin}/calendar.ics`;
	const webcal = feed.replace(/^https?:/, 'webcal:');
	return {
		feed,
		webcal,
		google: `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}`,
		outlook: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(feed)}&name=${encodeURIComponent('lorem ipsum')}`
	};
}
