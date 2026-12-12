import { duration } from '../motion.js';

/** Whether the visitor asked for less motion. False on the server. */
export const reducedMotion = (): boolean =>
	typeof window !== 'undefined' &&
	window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

/** A duration from the motion scale, or 0 under reduced motion */
export const ms = (name: keyof typeof duration): number => (reducedMotion() ? 0 : duration[name]);
