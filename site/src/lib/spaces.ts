export const sp = (n: number) => ' '.repeat(Math.max(0, n - 1)) + ' ';

export const DOT = `${sp(3)}·${sp(3)}`;

export const spaced = (text: string) => text.replace(/ {2,}/g, (run) => sp(run.length));
