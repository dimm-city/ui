import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/svelte';
import { createRawSnippet, tick } from 'svelte';
import ConfirmDialog from './ConfirmDialog.svelte';

// jsdom has no modal dialogs: open it as a plain one
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
	this.setAttribute('open', '');
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
	this.removeAttribute('open');
};

const chip = createRawSnippet(() => ({
	render: () => '<div data-testid="chip">IoT Security</div>'
}));

const props = {
	open: true,
	title: 'Execute Script?',
	message: 'Attack 3 · Defense 3',
	destructive: false,
	onconfirm() {},
	oncancel() {}
};

describe('ConfirmDialog', () => {
	it('renders its children above the message', () => {
		render(ConfirmDialog, { ...props, children: chip });
		const item = document.querySelector('[data-testid="chip"]');
		const message = document.querySelector('.dcg-confirm__message');
		expect(item?.textContent).toBe('IoT Security');
		expect(message?.textContent).toBe('Attack 3 · Defense 3');
		expect(item!.compareDocumentPosition(message!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
	});

	it('renders the message alone without children', () => {
		render(ConfirmDialog, props);
		expect(document.querySelector('.dcg-confirm__message')?.textContent).toBe(
			'Attack 3 · Defense 3'
		);
		expect(document.querySelector('[data-testid="chip"]')).toBeNull();
	});

	it('renders no message paragraph when only children carry the subject', () => {
		render(ConfirmDialog, { ...props, message: undefined, children: chip });
		expect(document.querySelector('[data-testid="chip"]')).not.toBeNull();
		expect(document.querySelector('.dcg-confirm__message')).toBeNull();
	});

	it('gives the safe answer the back mark', () => {
		render(ConfirmDialog, { ...props, cancelLabel: 'Change Card' });
		const cancel = [...document.querySelectorAll('button')].find((b) =>
			b.textContent?.includes('Change Card')
		);
		expect(cancel?.classList.contains('dc-button--back')).toBe(true);
	});

	it('draws the safe answer quiet and leaves the emphasis to the confirming one', () => {
		for (const destructive of [false, true]) {
			const { unmount } = render(ConfirmDialog, { ...props, destructive, confirmLabel: 'End' });
			const [cancel, answer] = [...document.querySelectorAll('.dcg-dialog__footer button')];
			expect(cancel.textContent).toContain('Cancel');
			expect(cancel.classList.contains('dc-button--outline'), `${destructive}`).toBe(true);
			expect(cancel.classList.contains('dc-button--secondary')).toBe(false);
			expect(answer.classList.contains('dc-button--outline')).toBe(false);
			expect(answer.classList.contains('dc-button--secondary')).toBe(false);
			unmount();
		}
	});

	it("a destroying answer is the Button's danger tone, drawn by the Button", () => {
		render(ConfirmDialog, { ...props, destructive: true, confirmLabel: 'Delete' });
		const answer = [...document.querySelectorAll('button')].find(
			(b) => b.textContent?.trim() === 'Delete'
		);
		expect(answer?.classList.contains('dc-button--danger')).toBe(true);
	});

	it('puts the focus on the safe answer when it opens', async () => {
		render(ConfirmDialog, { ...props, destructive: true, confirmLabel: 'End' });
		await tick();
		expect(document.activeElement?.textContent).toContain('Cancel');
		expect(document.activeElement?.tagName).toBe('BUTTON');
	});

	it('describes the dialog by its message, so the question is heard with the focus on Cancel', async () => {
		render(ConfirmDialog, props);
		await tick();
		const dialog = document.querySelector('dialog')!;
		const id = dialog.getAttribute('aria-describedby');
		expect(id).toBeTruthy();
		expect(document.getElementById(id!)?.textContent).toBe('Attack 3 · Defense 3');
	});

	it('has no description when only children carry the subject', async () => {
		render(ConfirmDialog, { ...props, message: undefined, children: chip });
		await tick();
		expect(document.querySelector('dialog')!.hasAttribute('aria-describedby')).toBe(false);
	});

	it('draws a second way to say yes between Cancel and the confirming answer, Cancel still focused', async () => {
		const answers: string[] = [];
		render(ConfirmDialog, {
			...props,
			destructive: true,
			confirmLabel: 'End without saving',
			alternateLabel: 'Save and end',
			onconfirm: () => answers.push('confirm'),
			onalternate: () => answers.push('alternate')
		});
		await tick();
		const buttons = [...document.querySelectorAll<HTMLButtonElement>('.dcg-dialog__footer button')];
		expect(buttons.map((b) => b.textContent?.trim())).toEqual([
			'Cancel',
			'Save and end',
			'End without saving'
		]);
		expect(buttons[1].classList.contains('dc-button--secondary')).toBe(true);
		expect(document.activeElement).toBe(buttons[0]);
		buttons[1].click();
		expect(answers).toEqual(['alternate']);
	});

	it('draws no second answer without its label', () => {
		render(ConfirmDialog, props);
		expect(document.querySelectorAll('.dcg-dialog__footer button')).toHaveLength(2);
	});

	it('draws no second answer when the label has no handler, and the types refuse it', () => {
		// @ts-expect-error alternateLabel needs onalternate: both or neither
		render(ConfirmDialog, { ...props, alternateLabel: 'Save and end' });
		expect(document.querySelectorAll('.dcg-dialog__footer button')).toHaveLength(2);
	});
});
