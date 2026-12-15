import { describe, expect, it, vi } from 'vitest';
import type { Page } from '@playwright/test';
import { describeFinish, finishOf } from '../src/lib/testing/index.ts';

/** A page that records what finishOf asks it to measure */
const fakePage = () => {
	const evaluate = vi.fn(async () => []);
	return { page: { evaluate } as unknown as Page, evaluate };
};

describe('finishOf', () => {
	it('leaves out a skipped rule, which must carry its reason', async () => {
		const { page, evaluate } = fakePage();
		await finishOf(page, { skip: { S7: 'the licence is set as its publisher sent it' } });
		const [, args] = evaluate.mock.calls[0] as unknown as [unknown, { rules: string[] }];
		expect(args.rules).not.toContain('S7');
		expect(args.rules).toContain('S2');
		await expect(finishOf(page, { skip: { S7: '' } })).rejects.toThrow(/reason/);
		await expect(finishOf(page, { skip: { X1: 'no such rule here' } as never })).rejects.toThrow(
			/not a rule/
		);
	});

	it('prints a violation as one line: rule, piece, where, what, the numbers', () => {
		expect(
			describeFinish([
				{
					rule: 'S2',
					piece: 'panel',
					at: 'p in panel "Abilities"',
					message: 'starts off the panel’s inset',
					numbers: { inset: 16, starts: 13 }
				}
			])
		).toEqual([
			'S2 [panel] p in panel "Abilities": starts off the panel’s inset (inset=16 starts=13)'
		]);
	});
});
