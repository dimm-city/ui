import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';

/**
 * A select's choice made before the page's scripts ran, kept as they do. The server marks the
 * option it drew as chosen (`selected`, an option's `defaultSelected`); a person may choose
 * another before the scripts arrive, and `bind:value` would write the server's value over it as
 * it hydrates. Put this attachment before `bind:value` on the select: it runs first, once, and
 * where the select's choice is not the server's, it gives that choice to `take` (which sets the
 * bound value, so the binding keeps it, and tells the caller). Where they agree, or nothing was
 * drawn by a server (a select made in the browser), it does nothing.
 */
export const keptChoice =
	(value: () => string, take: (choice: string) => void): Attachment<HTMLSelectElement> =>
	(select) => {
		const drawn = [...select.options].find((option) => option.defaultSelected);
		if (drawn === undefined || select.value === drawn.value) return;
		if (select.value !== untrack(value)) take(select.value);
	};
