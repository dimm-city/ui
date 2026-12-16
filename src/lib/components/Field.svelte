<!--
@component
Field: a labelled text input, select or textarea, with an optional hint and error. The native
element is the control; a wrapper round it holds the focus marks (an input cannot hold a
pseudo-element). Its look comes from the roles and the --dc-field-* tokens.

The hint and the error are the control's description (aria-describedby); an error also sets
aria-invalid and is announced when it appears (role="alert"). A select takes its `<option>`s as
children.

`layout="row"` is a settings row: the label and hint at the start, the control at the end. Where
the row is too narrow for both (a phone, large text), the control goes under the label and fills
the row.

`type="file"` is the browser's file field, which takes a file chosen or dropped on it; `accept`
names the types it offers. A page cannot fill one in, so it has no `value` binding: `oninput` and
`onchange` give the browser's value (the file's name), and the form sends the file. `maxBytes` is
the largest file it takes: a larger one is refused as it is chosen, with a message that names the
limit, and the form will not send it. Without `maxBytes` it takes a file of any size; without
scripts it checks nothing, and the server's check answers.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { AriaAttributes, HTMLInputAttributes } from 'svelte/elements';

	export interface FieldProps extends AriaAttributes {
		/** The label: always shown, and the control's name */
		label: string;
		/** A line under the label that helps fill it in. A snippet may hold a link */
		hint?: string | Snippet;
		/** What is wrong with the value, in words; empty when nothing is. Sets aria-invalid */
		error?: string;
		/** Which control: a one-line input (default), a select (its options are the children), or
		 *  a textarea */
		control?: 'input' | 'select' | 'textarea';
		/** For an input: the kind of text, or `file` for a file field */
		type?: 'text' | 'email' | 'url' | 'password' | 'search' | 'tel' | 'file';
		/** For a file field: the types it offers (`image/png,image/jpeg`, `.pdf`) */
		accept?: string;
		/** For a file field: the largest file it takes, in bytes. A larger one is refused as it is
		 *  chosen, and the form will not send it. No limit without it */
		maxBytes?: number;
		/** The value. Bindable: `bind:value`. A file field has none */
		value?: string;
		/** Called on every edit, with the new value */
		oninput?: (value: string) => void;
		/** Called when the value is committed (a select's choice, or an input left after an edit) */
		onchange?: (value: string) => void;
		/** `stack` (default): label, hint, control. `row`: a settings row */
		layout?: 'stack' | 'row';
		/** The control's id, for a link to it; a unique one by default */
		id?: string;
		name?: string;
		/** The id of the form the control belongs to, when it stands outside it */
		form?: string;
		placeholder?: string;
		required?: boolean;
		disabled?: boolean;
		readonly?: boolean;
		autocomplete?: HTMLInputAttributes['autocomplete'];
		autocapitalize?: HTMLInputAttributes['autocapitalize'];
		spellcheck?: boolean;
		inputmode?: HTMLInputAttributes['inputmode'];
		maxlength?: number;
		minlength?: number;
		pattern?: string;
		/** For a textarea: its height in lines */
		rows?: number;
		/** A select's `<option>`s */
		children?: Snippet;
		/** Beside the control, in its line: a button that acts on the value ("Add") */
		beside?: Snippet;
		[key: `data-${string}`]: string | undefined;
		[key: symbol]: Attachment<HTMLElement> | false | null | undefined;
	}
</script>

<script lang="ts">
	import '../core/focus.css';
	import { keptChoice } from '../internal/kept-choice.js';

	const uid = $props.id();

	let {
		label,
		hint,
		error = '',
		control = 'input',
		type = 'text',
		accept,
		maxBytes,
		value = $bindable(''),
		oninput,
		onchange,
		layout = 'stack',
		id = `${uid}-control`,
		name,
		form,
		placeholder,
		required = false,
		disabled = false,
		readonly = false,
		autocomplete,
		autocapitalize,
		spellcheck,
		inputmode,
		maxlength,
		minlength,
		pattern,
		rows = 3,
		children,
		beside,
		// What is left can only be data-*, aria-* and {@attach}: the type allows nothing else
		...passthrough
	}: FieldProps = $props();

	/** What the control takes as given: the passthrough, and `form` only when it is set, so that
	 *  without it the attribute is left alone (each update of a control with a spread writes every
	 *  key it is given, and would clear one a script set) */
	const attributes = $derived(form === undefined ? passthrough : { ...passthrough, form });

	/** Why the chosen file is refused: it is over `maxBytes`. Empty when it fits */
	let tooLarge = $state('');
	/** What the field shows as wrong: a refused file first, then the page's error */
	const shownError = $derived(tooLarge || error);

	const hintId = $derived(`${id}-hint`);
	const errorId = $derived(`${id}-error`);
	const describedBy = $derived(
		[hint && hintId, shownError && errorId, passthrough['aria-describedby']]
			.filter(Boolean)
			.join(' ') || undefined
	);

	/** A select's choice made before the scripts ran: the bound value takes it, and the caller
	 *  hears it as a change */
	const keep = keptChoice(
		() => value,
		(choice) => {
			value = choice;
			onchange?.(choice);
		}
	);

	/** The value the caller gets from an event, read from the control */
	const valueOf = (event: Event) => (event.currentTarget as HTMLInputElement).value;

	/** A size in words: `10 MB`, `500 KB`, `100 bytes` (a KB is 1024 bytes) */
	function sizeText(bytes: number) {
		const [unit, size] = bytes >= 1024 ** 2 ? ['MB', 1024 ** 2] : ['KB', 1024];
		return bytes < 1024 ? `${bytes} bytes` : `${Number((bytes / size).toFixed(1))} ${unit}`;
	}

	/** A file field's choice checked against `maxBytes`, as it is made: the browser will not send a
	 *  larger file (its custom validity is the message), and a choice that fits clears it */
	function checkSize(event: Event) {
		if (maxBytes === undefined) return;
		const input = event.currentTarget as HTMLInputElement;
		const over = Array.from(input.files ?? []).some((file) => file.size > maxBytes);
		tooLarge = over ? `The file is over ${sizeText(maxBytes)}. Choose a smaller one.` : '';
		input.setCustomValidity(tooLarge);
	}
</script>

<div
	class={['dc-field', layout === 'row' && 'dc-field--row', disabled && 'dc-field--disabled']}
	data-dc="field"
>
	<div class="dc-field__text">
		<label class="dc-field__label" for={id}>{label}</label>
		{#if hint}
			<p class="dc-field__hint" id={hintId}>
				{#if typeof hint === 'string'}{hint}{:else}{@render hint()}{/if}
			</p>
		{/if}
	</div>
	<div class="dc-field__end">
		<div class="dc-field__line">
			<div
				class={['dc-field__host', control === 'select' && 'dc-field__host--select']}
				data-dc-focus="within"
			>
				{#if control === 'select'}
					<select
						{...attributes}
						class="dc-field__control"
						{id}
						{name}
						{required}
						{disabled}
						{autocomplete}
						aria-describedby={describedBy}
						aria-invalid={shownError ? 'true' : undefined}
						{@attach keep}
						bind:value
						oninput={(event) => oninput?.(valueOf(event))}
						onchange={(event) => onchange?.(valueOf(event))}
					>
						{@render children?.()}
					</select>
				{:else if control === 'textarea'}
					<textarea
						{...attributes}
						class="dc-field__control dc-field__control--textarea"
						{id}
						{name}
						{placeholder}
						{required}
						{disabled}
						{readonly}
						{autocomplete}
						{autocapitalize}
						{spellcheck}
						{inputmode}
						{maxlength}
						{minlength}
						{rows}
						aria-describedby={describedBy}
						aria-invalid={shownError ? 'true' : undefined}
						bind:value
						oninput={(event) => oninput?.(valueOf(event))}
						onchange={(event) => onchange?.(valueOf(event))}></textarea>
				{:else if type === 'file'}
					<!-- A branch of its own: a file field's value is the browser's, and Svelte refuses
					     bind:value on one -->
					<input
						{...attributes}
						class="dc-field__control dc-field__control--file"
						type="file"
						{id}
						{name}
						{accept}
						{required}
						{disabled}
						aria-describedby={describedBy}
						aria-invalid={shownError ? 'true' : undefined}
						oninput={(event) => {
							checkSize(event);
							oninput?.(valueOf(event));
						}}
						onchange={(event) => onchange?.(valueOf(event))}
					/>
				{:else}
					<input
						{...attributes}
						class="dc-field__control"
						{type}
						{id}
						{name}
						{placeholder}
						{required}
						{disabled}
						{readonly}
						{autocomplete}
						{autocapitalize}
						{spellcheck}
						{inputmode}
						{maxlength}
						{minlength}
						{pattern}
						aria-describedby={describedBy}
						aria-invalid={shownError ? 'true' : undefined}
						bind:value
						oninput={(event) => oninput?.(valueOf(event))}
						onchange={(event) => onchange?.(valueOf(event))}
					/>
				{/if}
			</div>
			{#if beside}
				<div class="dc-field__beside">{@render beside()}</div>
			{/if}
		</div>
		{#if shownError}
			<p class="dc-field__error" id={errorId} role="alert">{shownError}</p>
		{/if}
	</div>
</div>

<style>
	.dc-field,
	.dc-field__control {
		box-sizing: border-box;
	}

	.dc-field {
		display: flex;
		flex-direction: column;
		gap: var(--dc-field-gap);
		min-width: 0;
		container-type: inline-size;
	}

	/* A settings row: the text takes what the control leaves; where both don't fit on one line the
	   control goes under the text and fills the row */
	.dc-field--row {
		flex-flow: row wrap;
		align-items: center;
		column-gap: var(--dc-field-row-gap);
	}

	.dc-field--row .dc-field__text {
		flex: 999 1 var(--dc-field-text-basis);
	}

	.dc-field--row .dc-field__end {
		flex: 1 1 var(--dc-field-control-basis);
	}

	.dc-field__text,
	.dc-field__end {
		display: flex;
		flex-direction: column;
		gap: var(--dc-field-gap);
		min-width: 0;
	}

	/* A field over its control (not a settings row): the label, its control, then the error and the
	   hint under the control. What is wrong stands next to the control's line, before the hint,
	   also where a button beside the control wraps under it. Fields side by side keep their labels
	   on one line and their controls on another, whichever has a hint (the finish, K3); the hint is
	   still the control's description. The label stands its own gap over the control (S5) */
	.dc-field:not(.dc-field--row) > :is(.dc-field__text, .dc-field__end) {
		display: contents;
	}

	.dc-field:not(.dc-field--row) .dc-field__label {
		order: 0;
		margin-block-end: calc(var(--dc-field-label-gap) - var(--dc-field-gap));
	}

	.dc-field:not(.dc-field--row) .dc-field__line {
		order: 1;
	}

	.dc-field:not(.dc-field--row) .dc-field__error {
		order: 2;
	}

	.dc-field:not(.dc-field--row) .dc-field__hint {
		order: 3;
	}

	.dc-field__label {
		color: var(--dc-text-label);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		overflow-wrap: normal;
	}

	.dc-field__hint,
	.dc-field__error {
		max-inline-size: var(--dc-measure);
		margin: 0;
		font: var(--dc-type-small);
	}

	.dc-field__hint {
		color: var(--dc-text-muted);
	}

	/* An error says what is wrong in words: never colour alone */
	.dc-field__error {
		color: var(--dc-danger);
	}

	/* The control and a button beside it; the button goes under the control where they don't fit */
	.dc-field__line {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-field-beside-gap);
		align-items: center;
	}

	.dc-field__host {
		flex: 1 1 var(--dc-field-control-basis);
		min-width: 0;
		color: var(--dc-text-strong);
	}

	.dc-field__beside {
		flex: none;
		max-width: 100%;
	}

	.dc-field__control {
		display: block;
		inline-size: 100%;
		/* A button's face high, so a field, a select and a button on one row share a height (K2) */
		min-block-size: max(var(--dc-target-min), var(--dc-button-face-height));
		margin: 0;
		padding: var(--dc-field-padding-block) var(--dc-field-padding-inline);
		border-width: var(--dc-field-border-width);
		border-style: solid;
		border-color: var(--dc-border-strong);
		border-radius: 0;
		background: var(--dc-surface-sunken);
		color: var(--dc-text-strong);
		font: var(--dc-type-body);
		color-scheme: var(--dc-color-scheme);
		box-shadow: none;
		transition: border-color var(--dc-dur-state) ease-out;
	}

	.dc-field__control::placeholder {
		color: var(--dc-text-muted);
		opacity: 1;
	}

	.dc-field__control--textarea {
		resize: vertical;
	}

	/* A file field: a text input's box round the browser's button, which has the secondary
	   Button's look (its fill, label, stencil line and cut corners). The box's padding is the
	   smallest space, so the button fills its height; an error's bar keeps it where it was */
	.dc-field__control--file {
		--dc-field-padding-block: var(--dc-space-xs);
		--dc-field-padding-inline: var(--dc-space-xs);
		cursor: pointer;
	}

	.dc-field__control--file::file-selector-button {
		margin: 0;
		margin-inline-end: var(--dc-space-sm);
		padding: var(--dc-space-sm) var(--dc-space-md);
		border: 0;
		border-block-end: var(--dc-button-stencil);
		border-radius: var(--dc-button-radius);
		background: var(--dc-button-alt-fill);
		color: var(--dc-button-text, var(--dc-button-alt-text, var(--dc-text-on-accent)));
		font: var(--dc-type-button);
		letter-spacing: var(--dc-button-tracking);
		text-transform: var(--dc-button-text-case);
		clip-path: polygon(
			0 0,
			calc(100% - var(--dc-button-corner-cut)) 0,
			100% var(--dc-button-corner-cut),
			100% 100%,
			var(--dc-button-corner-cut) 100%,
			0 calc(100% - var(--dc-button-corner-cut))
		);
		cursor: pointer;
		transition: background-color var(--dc-dur-state) ease-out;
	}

	@media (hover: hover) {
		.dc-field__control:not(:disabled):hover {
			border-color: var(--dc-link);
		}

		/* The button's hover is the Button's: the white fill and a dark label */
		.dc-field__control--file:not(:disabled):hover::file-selector-button {
			background: var(--dc-button-alt-fill-hover);
			color: var(--dc-button-text-hover);
		}
	}

	/* A select draws its own chevron, in the text colour, on the host (the control's arrow is
	   gone with its appearance) */
	select.dc-field__control {
		appearance: none;
		/* The chevron's place and a step of the scale after it: 32px, 24px in a narrow field */
		padding-inline-end: calc(
			var(--dc-field-padding-inline) + var(--dc-field-chevron-size) + var(--dc-space-sm)
		);
		cursor: pointer;
	}

	.dc-field__host--select::before {
		position: absolute;
		inset-block: 0;
		inset-inline-end: var(--dc-field-padding-inline);
		inline-size: var(--dc-field-chevron-size);
		margin-block: auto;
		block-size: calc(var(--dc-field-chevron-size) * 0.6);
		background: currentColor;
		clip-path: var(--dc-field-chevron-shape);
		content: '';
		pointer-events: none;
	}

	/* A narrow field (a phone, large text) gives a select's value more room: the side padding, and
	   with it the room kept for the chevron, drops to the smallest space. A text field there takes
	   the same padding, so the two keep one inset (the finish, K2) */
	@container (width < 16rem) {
		.dc-field__host {
			--dc-field-padding-inline: var(--dc-space-xs);
		}
	}

	/* An error: the danger line, and a thick bar at the start (the card's edge), so the state is a
	   shape too and shows in forced colours. The text stays where it was */
	.dc-field__control[aria-invalid='true'] {
		border-color: var(--dc-danger);
		border-inline-start-width: var(--dc-field-error-edge);
		padding-inline-start: calc(
			var(--dc-field-padding-inline) - var(--dc-field-error-edge) + var(--dc-field-border-width)
		);
	}

	/* Cannot be used: a dashed line and muted text */
	.dc-field__control:disabled {
		border-style: dashed;
		border-color: var(--dc-text-muted);
		color: var(--dc-text-muted);
		cursor: not-allowed;
	}

	.dc-field--disabled .dc-field__host {
		color: var(--dc-text-muted);
	}

	.dc-field__control--file:disabled::file-selector-button {
		background: var(--dc-button-disabled-fill);
		color: var(--dc-button-disabled-text);
		cursor: not-allowed;
	}

	@media (prefers-reduced-motion: reduce) {
		.dc-field__control,
		.dc-field__control--file::file-selector-button {
			transition: none;
		}
	}

	/* The visitor's own colours: the chevron is a background, which they drop; it takes the text's
	   system colour */
	@media (forced-colors: active) {
		.dc-field__host--select::before {
			forced-color-adjust: none;
			background: var(--dc-control-forced-line);
		}

		.dc-field--disabled .dc-field__host--select::before {
			background: var(--dc-control-forced-disabled);
		}

		/* The file field's button keeps the system's button colours, with the Button's line */
		.dc-field__control--file::file-selector-button {
			border: var(--dc-button-forced-border);
		}
	}
</style>
