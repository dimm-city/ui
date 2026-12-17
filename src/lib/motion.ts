/**
 * The brand's motion scale in JavaScript, for code that times something (a timeout, an
 * animation API call). The same values are the --dc-dur-* and --dc-ease-* custom properties in
 * core/tokens.css; a test keeps the two equal. CSS reads the custom properties, never these.
 */

/** Durations in milliseconds */
export const duration = {
	/** A state change: hover, press, a toggle */
	state: 120,
	/** Something arriving: a panel, a message */
	enter: 200,
	/** Something opening: an overlay, a dialog, what a fold holds, a list. What shuts takes `enter` */
	overlay: 300,
	/** A beat in a sequence: a card turning, a roll settling */
	beat: 400
} as const;

/** Easing curves, as CSS timing functions */
export const easing = {
	/** Quint out, for something entering: the curve of Svelte's `quintOut`, which the Overlay's transition takes */
	enter: 'cubic-bezier(0.22, 1, 0.36, 1)',
	/** Ease in, for something leaving */
	exit: 'cubic-bezier(0.32, 0, 0.67, 0)'
} as const;

export type Duration = keyof typeof duration;
export type Easing = keyof typeof easing;
