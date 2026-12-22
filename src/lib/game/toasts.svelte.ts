/**
 * The toast queue: the list a ToastRegion shows. An app makes one, shares it from a module of its
 * own, and pushes to it from anywhere, a plain JS file included:
 *
 *     export const toasts = new ToastQueue();
 *     toasts.push('Connection lost. Reconnecting…', { tone: 'warning' });
 *
 * The queue holds only the list. The region shows the oldest few, runs each one's timer from the
 * moment it is shown, and removes it when the timer ends or its dismiss button is pressed.
 */
import type { ToastTone } from './ToastCard.svelte';

export type { ToastTone };

export interface ToastOptions {
	/** status (the default) and warning are announced politely; an error at once */
	tone?: ToastTone;
	/** How long it stays once shown, in milliseconds; 0 keeps it until it is dismissed. The
	 * default is the tone's: 4 s for a status, 6 s for a warning, 10 s for an error (design §5.2:
	 * an error stays at least 10 s). A toast with an action stays until it is answered or
	 * dismissed: a keyboard or screen reader user needs the time to reach its button (WCAG 2.2.1) */
	timeout?: number;
	/** A button in the toast that answers it ("Remove token"): pressing it calls `onaction`, then
	 * dismisses the toast. Its label is the button's name, so say the action in it */
	action?: ToastAction;
}

export interface ToastAction {
	label: string;
	onaction: () => void;
}

export interface ToastItem {
	readonly id: number;
	readonly message: string;
	readonly tone: ToastTone;
	readonly timeout: number;
	readonly action?: ToastAction;
}

/** Each tone's default time on screen, in milliseconds */
export const toastTimeout = { status: 4000, warning: 6000, error: 10000 } as const satisfies Record<
	ToastTone,
	number
>;

export class ToastQueue {
	#items: ToastItem[] = $state([]);
	#next = 1;

	/** Every toast not yet dismissed, oldest first: those shown, then those waiting */
	get items(): readonly ToastItem[] {
		return this.#items;
	}

	/** Adds a toast at the end of the queue, and returns its id */
	push(
		message: string,
		{ tone = 'status', action, timeout = action ? 0 : toastTimeout[tone] }: ToastOptions = {}
	) {
		const id = this.#next++;
		this.#items = [...this.#items, { id, message, tone, timeout, action }];
		return id;
	}

	/** Removes one toast, shown or waiting */
	dismiss(id: number) {
		this.#items = this.#items.filter((item) => item.id !== id);
	}

	/** Removes every toast */
	clear() {
		this.#items = [];
	}
}
