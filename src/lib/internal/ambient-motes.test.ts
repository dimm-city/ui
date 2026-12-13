import { describe, expect, it } from 'vitest';
import {
	createMote,
	moteAlpha,
	parseTime,
	shouldAnimate,
	stepMote,
	MOTE_MAX_ALPHA
} from './ambient-motes.js';

const LIFE = 8000;
const fixed = (value: number) => () => value;

describe('ambient motes', () => {
	it('a mote starts inside the field', () => {
		const mote = createMote(100, 50, LIFE, fixed(0.5));
		expect(mote).toMatchObject({ x: 50, y: 25, vx: 0, vy: 0, hue: 1, age: LIFE / 2 });
	});

	it('wraps at the edges, and ends at the end of its life', () => {
		const mote = { ...createMote(100, 100, LIFE, fixed(0)), x: 99, vx: 8, age: 0 };
		expect(stepMote(mote, 500, 100, 100, LIFE)).toBe(true);
		expect(mote.x).toBeCloseTo(3);
		expect(stepMote(mote, LIFE, 100, 100, LIFE)).toBe(false);
	});

	it('fades in and out: 0 at birth and death, brightest halfway', () => {
		const mote = createMote(10, 10, LIFE, fixed(0));
		expect(moteAlpha({ ...mote, age: 0 }, LIFE)).toBe(0);
		expect(moteAlpha({ ...mote, age: LIFE / 2 }, LIFE)).toBeCloseTo(MOTE_MAX_ALPHA);
		expect(moteAlpha({ ...mote, age: LIFE }, LIFE)).toBeCloseTo(0);
	});

	it('runs only when visible, uncovered, without reduced motion and outside forced colours', () => {
		const clear = { hidden: false, reducedMotion: false, forcedColors: false, covered: false };
		expect(shouldAnimate(clear)).toBe(true);
		expect(shouldAnimate({ ...clear, hidden: true })).toBe(false);
		expect(shouldAnimate({ ...clear, reducedMotion: true })).toBe(false);
		expect(shouldAnimate({ ...clear, forcedColors: true })).toBe(false);
		expect(shouldAnimate({ ...clear, covered: true })).toBe(false);
	});

	it('reads a CSS time', () => {
		expect(parseTime('8s', 1)).toBe(8000);
		expect(parseTime(' 250ms ', 1)).toBe(250);
		expect(parseTime('', 1)).toBe(1);
	});
});
