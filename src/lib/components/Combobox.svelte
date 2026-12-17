<!--
@component
Combobox: a text field that offers suggestions and takes the visitor's own words (design.md §5.1).
The value is always the text in the field: an option only fills it in.

On the server, and where scripts do not run, it is the library's `Field`, a labelled text input
with its hint and error, so a form that holds it works without JavaScript. Once the page's scripts
run it is the WAI-ARIA editable combobox with list autocomplete and manual selection: typing shows
the options whose key holds the typed text's key, Down Arrow opens the list and moves down, Up
Arrow moves up, Alt+Down opens the list without highlighting an option, Enter takes the
highlighted option (and does not submit the form), Escape closes the list, a click or a tap takes
an option, and leaving the field closes it. The typed text is replaced only when an option is
taken; Enter with nothing highlighted submits the form as a text field does. A line under the
field says whether the value is one of the options or the visitor's own words.

The list hangs from the field's lower edge, over what follows, as wide as the field: nothing moves
when it opens or closes, so a press on the next control lands on it. It scrolls inside a height of
its own.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface ComboboxProps {
		/** The label: always shown, and the field's name */
		label: string;
		/** The form field's name: the form sends the text in the field */
		name?: string;
		/** The text in the field. Bindable: `bind:value` */
		value?: string;
		/** The suggestions, in the order they are offered */
		options: readonly string[];
		/** A text's key: an option is offered when its key holds the typed text's key, and the value
		 *  is "from the list" when its key is an option's. Trimmed and in lower case by default */
		keyOf?: (text: string) => string;
		/** A line under the label that helps fill it in. A snippet may hold a link */
		hint?: string | Snippet;
		/** What is wrong with the value, in words; empty when nothing is. Sets aria-invalid */
		error?: string;
		maxlength?: number;
		required?: boolean;
		/** The input's id, for a link to it; a unique one by default */
		id?: string;
	}
</script>

<script lang="ts">
	import { onMount, tick } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { on } from 'svelte/events';
	import Field from './Field.svelte';

	const uid = $props.id();

	let {
		label,
		name,
		value = $bindable(''),
		options,
		keyOf = (text: string) => text.trim().toLowerCase(),
		hint,
		error = '',
		maxlength,
		required = false,
		id = `${uid}-control`
	}: ComboboxProps = $props();

	// The combobox exists only where the page's scripts run: the server sends a plain text field
	let scripted = $state(false);
	onMount(() => {
		scripted = true;
	});

	/** Whether the visitor has the list open; it shows only while some option matches */
	let expanded = $state(false);
	/** The highlighted option's place in `shown`, or -1 for none */
	let active = $state(-1);
	/** How far below the component's top the list hangs: the field's lower edge */
	let hang = $state(0);
	let root: HTMLElement | undefined;
	let input: HTMLElement | undefined;

	const listId = $derived(`${id}-list`);
	const statusId = $derived(`${id}-status`);
	const optionId = (index: number) => `${id}-option-${index}`;

	const typedKey = $derived(keyOf(value));
	const shown = $derived(options.filter((option) => keyOf(option).includes(typedKey)));
	const open = $derived(scripted && expanded && shown.length > 0);
	/** What the list holds: the matching options, and as it shuts the ones it held last, so that
	    it fades out as it was */
	let held: string[] = [];
	const listed = $derived.by(() => {
		if (open) held = shown;
		return held;
	});
	const status = $derived.by(() => {
		if (!scripted || typedKey === '') return '';
		return options.some((option) => keyOf(option) === typedKey)
			? 'From the list.'
			: 'Your own words.';
	});

	/** Opens the list under the field, as the field stands now */
	function expand() {
		if (root && input) {
			hang = input.getBoundingClientRect().bottom - root.getBoundingClientRect().top;
		}
		expanded = true;
	}

	function close() {
		expanded = false;
		active = -1;
	}

	function take(option: string) {
		value = option;
		close();
	}

	/** Down (1) or up (-1): opens the list at its first or last option, then moves within it */
	async function move(step: 1 | -1) {
		if (shown.length === 0) return;
		const last = shown.length - 1;
		if (!open) {
			expand();
			active = step === 1 ? 0 : last;
		} else {
			active = Math.min(Math.max(active + step, 0), last);
		}
		await tick();
		// Keep the highlighted option in view in a list that scrolls
		root?.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: 'nearest' });
	}

	function keydown(event: KeyboardEvent) {
		if (event.key === 'ArrowDown' && event.altKey) {
			// Alt+Down opens the list and highlights nothing
			event.preventDefault();
			expand();
		} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			void move(event.key === 'ArrowDown' ? 1 : -1);
		} else if (event.key === 'Enter' && open && active >= 0) {
			// The option is taken; the form is not sent
			event.preventDefault();
			take(shown[active]);
		} else if (event.key === 'Escape' && open) {
			event.preventDefault();
			close();
		}
	}

	// The input is the Field's: its role and keys come in as an attachment, which only runs in the
	// browser, so the server's input stays a plain text field
	const combobox: Attachment<HTMLElement> = (field) => {
		input = field;
		field.setAttribute('role', 'combobox');
		const off = [on(field, 'keydown', keydown), on(field, 'blur', close)];
		return () => {
			field.removeAttribute('role');
			off.forEach((stop) => stop());
		};
	};

	// The list opens for the person typing in the field. An input sent by a script (a form that
	// restores a kept copy and sends each field an input) changes the value and opens nothing: the
	// field does not have the focus then
	function typed() {
		active = -1;
		if (input && input.ownerDocument.activeElement === input) expand();
	}
</script>

<div class="dc-combobox" data-dc="combobox" bind:this={root}>
	<Field
		{label}
		{name}
		bind:value
		{hint}
		{error}
		{maxlength}
		{required}
		{id}
		autocomplete={scripted ? 'off' : undefined}
		aria-autocomplete={scripted ? 'list' : undefined}
		aria-expanded={scripted ? open : undefined}
		aria-controls={scripted ? listId : undefined}
		aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
		aria-describedby={scripted ? statusId : undefined}
		oninput={typed}
		{@attach combobox}
	/>
	<p class="dc-combobox__status" id={statusId} aria-live="polite">{status}</p>
	{#if scripted}
		<!-- A press on an option keeps the focus in the field: the list closes when the field is left -->
		<ul
			class="dc-combobox__list"
			id={listId}
			role="listbox"
			aria-label={label}
			hidden={!open}
			style:inset-block-start="{hang}px"
			onmousedown={(event) => event.preventDefault()}
		>
			{#each listed as option, index (index)}
				<!-- An option never takes the focus, which stays in the field (aria-activedescendant):
				     the field's keys move the highlight and take it, and a click takes it here -->
				<!-- svelte-ignore a11y_click_events_have_key_events -->
				<li
					class="dc-combobox__option"
					id={optionId(index)}
					role="option"
					aria-selected={index === active}
					tabindex="-1"
					onclick={() => take(option)}
				>
					{option}
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.dc-combobox {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--dc-field-gap);
		min-width: 0;
	}

	.dc-combobox__status {
		max-inline-size: var(--dc-measure);
		margin: 0;
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
	}

	/* The status is empty for an empty field: it takes no room then */
	.dc-combobox__status:empty {
		margin-block-start: calc(-1 * var(--dc-field-gap));
	}

	/* Over what follows the field, from its lower edge (`hang`), as wide as the component */
	.dc-combobox__list {
		position: absolute;
		inset-inline: 0;
		z-index: var(--dc-combobox-layer);
		box-sizing: border-box;
		max-block-size: var(--dc-combobox-list-max);
		margin: 0;
		padding: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		border-width: var(--dc-field-border-width);
		border-style: solid;
		border-color: var(--dc-border-strong);
		background: var(--dc-surface-overlay);
		list-style: none;
	}

	.dc-combobox__list[hidden] {
		display: none;
	}

	/* It drops into place as it fades in, and goes back up as it fades out, a little faster and
	   taking no press on the way. One transition both ways, so a list shut as it opens turns
	   back from where it is. A browser that cannot hold it on the page while it fades, or has
	   no @starting-style, shows and hides it at once */
	@media (prefers-reduced-motion: no-preference) {
		.dc-combobox__list {
			transition:
				opacity var(--dc-dur-overlay) var(--dc-ease-enter),
				translate var(--dc-dur-overlay) var(--dc-ease-enter),
				display var(--dc-dur-overlay) allow-discrete;
		}

		@starting-style {
			.dc-combobox__list {
				opacity: 0;
				translate: 0 calc(-1 * var(--dc-space-sm));
			}
		}

		.dc-combobox__list[hidden] {
			opacity: 0;
			translate: 0 calc(-1 * var(--dc-space-xs));
			pointer-events: none;
			transition:
				opacity var(--dc-dur-enter) var(--dc-ease-exit),
				translate var(--dc-dur-enter) var(--dc-ease-exit),
				display var(--dc-dur-enter) allow-discrete;
		}
	}

	/* An option is a 44px target; a long one wraps, inside any word, so it never runs past the list.
	   The bar at its start is drawn for the highlighted one only, so nothing moves */
	.dc-combobox__option {
		box-sizing: border-box;
		display: flex;
		align-items: center;
		min-block-size: var(--dc-target-min);
		padding: var(--dc-field-padding-block) var(--dc-field-padding-inline);
		border-inline-start-width: var(--dc-combobox-edge);
		border-inline-start-style: solid;
		border-inline-start-color: transparent;
		color: var(--dc-text-strong);
		font: var(--dc-type-body);
		overflow-wrap: anywhere;
		cursor: pointer;
	}

	.dc-combobox__option[aria-selected='true'] {
		border-inline-start-color: var(--dc-link);
		background: color-mix(
			in srgb,
			var(--dc-link) var(--dc-combobox-tint),
			var(--dc-surface-overlay)
		);
	}

	@media (hover: hover) {
		.dc-combobox__option:hover {
			border-inline-start-color: var(--dc-border-strong);
		}
	}

	/* The visitor's own colours: the highlighted option is Highlight, with its text in HighlightText */
	@media (forced-colors: active) {
		.dc-combobox__list {
			border-color: var(--dc-control-forced-line);
		}

		.dc-combobox__option[aria-selected='true'] {
			forced-color-adjust: none;
			border-inline-start-color: var(--dc-control-forced-on);
			background: var(--dc-control-forced-on);
			color: var(--dc-control-forced-on-text);
		}
	}
</style>
