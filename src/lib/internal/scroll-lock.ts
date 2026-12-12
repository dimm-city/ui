import type { Attachment } from 'svelte/attachments';

let holders = 0;
let previous = '';

/**
 * An attachment that stops the document scrolling while its element is in the page. Several
 * holders share one lock: the last to leave puts the document's own overflow back.
 */
export const scrollLock: Attachment<HTMLElement> = () => {
	const root = document.documentElement;
	if (holders === 0) {
		previous = root.style.overflow;
		root.style.overflow = 'hidden';
	}
	holders += 1;
	return () => {
		holders -= 1;
		if (holders === 0) root.style.overflow = previous;
	};
};
