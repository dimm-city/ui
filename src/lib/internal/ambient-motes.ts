/**
 * Ambient motes for AmbientBackground: pure helpers, so the canvas loop stays small. From the
 * Solo RPG's ambientMotes. Each mote drifts slowly and lives one ambient cycle
 * (--dcg-dur-ambient), fading in and out.
 */

export interface Mote {
	x: number;
	y: number;
	vx: number;
	vy: number;
	size: number;
	/** Which of the two colours */
	hue: 0 | 1;
	/** Milliseconds into its life */
	age: number;
}

/** Drift speed in px per second, on each axis */
const DRIFT = 8;

/** The brightest a mote gets */
export const MOTE_MAX_ALPHA = 0.35;

/**
 * A new mote somewhere in a w by h field. Its age starts part-way through a life, so a new
 * field does not fade in all at once.
 */
export function createMote(w: number, h: number, life: number, random = Math.random): Mote {
	return {
		x: random() * w,
		y: random() * h,
		vx: (random() - 0.5) * 2 * DRIFT,
		vy: (random() - 0.5) * 2 * DRIFT,
		size: 1 + random() * 1.5,
		hue: random() < 0.5 ? 0 : 1,
		age: random() * life
	};
}

/** Move a mote on by dt milliseconds, wrapping at the edges; false once its life is over */
export function stepMote(mote: Mote, dt: number, w: number, h: number, life: number): boolean {
	mote.age += dt;
	mote.x = (((mote.x + (mote.vx * dt) / 1000) % w) + w) % w;
	mote.y = (((mote.y + (mote.vy * dt) / 1000) % h) + h) % h;
	return mote.age < life;
}

/** Opacity over a mote's life: a sine, 0 at birth and at death */
export function moteAlpha(mote: Mote, life: number): number {
	const t = Math.min(1, Math.max(0, mote.age / life));
	return Math.sin(Math.PI * t) * MOTE_MAX_ALPHA;
}

/** The loop runs only when someone can see it, and never under reduced motion or in forced colours */
export function shouldAnimate(state: {
	hidden: boolean;
	reducedMotion: boolean;
	forcedColors: boolean;
	covered: boolean;
}): boolean {
	return !state.hidden && !state.reducedMotion && !state.forcedColors && !state.covered;
}

/** A CSS time ("8s", "8000ms") in milliseconds; the fallback when it cannot be read */
export function parseTime(value: string, fallback: number): number {
	const match = /^\s*(-?[\d.]+)(ms|s)\s*$/.exec(value);
	if (!match) return fallback;
	return Number(match[1]) * (match[2] === 's' ? 1000 : 1);
}
