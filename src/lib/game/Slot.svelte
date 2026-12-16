<!--
@component
Slot: a socket that holds one thing, or nothing (an aug in a slot of the body, an item on a line
of the inventory). Its number at its start, then its `label`, its value and the value's facts
(`meta`). A filled socket has a key in its corner; an empty one is cut into the panel, in a
dashed line, and says so (`emptyLabel`, "Empty").

Read (no `options`), it is an entry of a list (`li`; put it in `Slots`): its label, value and
facts are heard apart. With `href` what it holds is a link to it (an aug's record in the
Codex): the thing's name is the link's words, the socket's label stays plain text before it, the
link stretches over the slot and its focus marks stand inside the slot's edge, as a ListRow's
do; the `data-*` attributes go on the link (`data-sveltekit-reload`). An empty slot links
nowhere. With `options` it is a control: a label round a `select` of `name`, its
value the chosen option's (`value`, bindable), with a glyph at its end (down where it holds a
thing, a plus where it is empty); `none` is the value that means it holds nothing ('' by
default). An option's text is its label and its facts (`meta`):
"Neurolink · 1 EP · 2 Mod Slots". The chosen option's facts stand again under the select, a
repeat a screen reader skips (a select never wraps its text, so with large text its own are cut).
`error` refuses it: the danger line, a bar at its start and the words, which describe the
select. `wide` takes a whole line of `Slots`.
-->
<script lang="ts" module>
	export interface SlotOption {
		/** What the form posts */
		value: string;
		/** What the select shows */
		label: string;
		/** Its facts, after its label in the option, and again under the select while it is
		 *  chosen: "1 EP · 2 Mod Slots" */
		meta?: string;
	}

	interface SlotCommon {
		/** The socket's name: "Left arm" */
		label?: string;
		/** Its number at its start: "01" */
		index?: string;
		/** What it holds: a read slot's words, or a control's chosen option */
		value?: string;
		/** The facts of what it holds: "From the Codex", "1 EP · 2 Mod Slots" */
		meta?: string;
		/** Why the save refused it */
		error?: string;
		/** It takes a whole line of Slots */
		wide?: boolean;
		[key: `data-${string}`]: string | undefined;
	}

	/** A read slot: an entry of a list */
	interface SlotReadProps extends SlotCommon {
		/** What an empty read slot says */
		emptyLabel?: string;
		/** Where what it holds is described: its value becomes a link there (none while empty) */
		href?: string;
		options?: never;
		none?: never;
		name?: never;
		onchange?: never;
	}

	/** A control: a select of its options */
	interface SlotControlProps extends SlotCommon {
		/** The choices of its select (the first, value '', is nothing) */
		options: SlotOption[];
		/** The select's name */
		name?: string;
		/**
		 * The value that means nothing is held, '' by default: a form that posts the slot's key for
		 * nothing ("left-eye:") gives that key, so its empty slot is drawn empty
		 */
		none?: string;
		/** After the chosen option changes, with its value */
		onchange?: (value: string) => void;
		emptyLabel?: never;
		href?: never;
	}

	/** A read slot or a control: the props of one and not the other */
	export type SlotProps = SlotReadProps | SlotControlProps;
</script>

<script lang="ts">
	import { keptChoice } from '../internal/kept-choice.js';

	let {
		label,
		index,
		value = $bindable(''),
		meta,
		options,
		name,
		error,
		wide = false,
		emptyLabel = 'Empty',
		onchange,
		href,
		none = '',
		...passthrough
	}: SlotProps = $props();

	const id = $props.id();
	/** A choice made before the scripts ran: the bound value takes it, and the caller hears it */
	const keep = keptChoice(
		() => value,
		(choice) => {
			value = choice;
			onchange?.(choice);
		}
	);
	const chosen = $derived(options?.find((option) => option.value === value));
	const facts = $derived(options ? chosen?.meta : meta);
	const filled = $derived(options ? value !== none : Boolean(value));
	const linked = $derived(!options && filled && href !== undefined);
	const slotClass = $derived([
		'dcg-slot',
		options && 'dcg-slot--control',
		filled ? 'dcg-slot--filled' : 'dcg-slot--empty',
		error && 'dcg-slot--error',
		wide && 'dcg-slot--wide',
		linked && 'dcg-slot--link'
	]);
</script>

{#snippet number()}
	{#if index}<span class="dcg-slot__index" aria-hidden="true" data-dc-lead>{index}</span>{/if}
{/snippet}

{#if options}
	<label {...passthrough} class={slotClass} data-dc="slot" data-dc-focus="within">
		{@render number()}
		<span class="dcg-slot__body">
			{#if label}<span class="dcg-slot__label" id="{id}-label" data-dc-title>{label}</span>{/if}
			{#if error}
				<span class="dcg-slot__error" id="{id}-error">
					<svg class="dcg-slot__tone" viewBox="0 0 24 24" aria-hidden="true">
						<path d="M8 2h8l6 6v8l-6 6H8l-6-6V8Z M12 7v6.5 M12 16.5h.01" />
					</svg>
					{error}
				</span>
			{/if}
			<select
				class="dcg-slot__select"
				data-dc-title={label ? undefined : ''}
				{name}
				{@attach keep}
				bind:value
				onchange={() => onchange?.(value)}
				aria-labelledby={label ? `${id}-label` : undefined}
				aria-describedby={error ? `${id}-error` : undefined}
				aria-invalid={error ? 'true' : undefined}
			>
				{#each options as option (option.value)}
					<option value={option.value}>
						{option.meta ? `${option.label} · ${option.meta}` : option.label}
					</option>
				{/each}
			</select>
			{#if facts}<span class="dcg-slot__meta" aria-hidden="true">{facts}</span>{/if}
		</span>
		<span class="dcg-slot__state" aria-hidden="true">
			{#if filled}
				<svg viewBox="0 0 24 24"><path d="M6 10l6 6 6-6" /></svg>
			{:else}
				<i class="dcg-slot__plus" data-dc-mark="plus"></i>
			{/if}
		</span>
	</label>
{:else}
	<li
		{...linked ? {} : passthrough}
		class={slotClass}
		data-dc="slot"
		data-dc-focus={linked ? 'within' : undefined}
	>
		{@render number()}
		<span class="dcg-slot__body">
			{#if label}
				<span class="dcg-slot__label" data-dc-title>
					{label}<span class="dcg-slot__unseen">: </span>
				</span>
			{/if}
			{#if linked}
				<!-- eslint-disable svelte/no-navigation-without-resolve -->
				<a
					{...passthrough}
					class="dcg-slot__value dcg-slot__link"
					{href}
					data-dc-title={label ? undefined : ''}
				>
					{value}
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{:else}
				<span class="dcg-slot__value" data-dc-title={label ? undefined : ''}>
					{value || emptyLabel}
				</span>
			{/if}
			{#if filled && meta}
				<span class="dcg-slot__meta"><span class="dcg-slot__unseen">, </span>{meta}</span>
			{/if}
		</span>
	</li>
{/if}

<style>
	.dcg-slot {
		--dcg-slot-edge: var(--dcg-slot-line);
		/* The body's first line, which the number stands beside (L16): the label, else the value
		   (a control's select, a target high) */
		--dcg-slot-first: var(--dcg-title-line);
		--dcg-slot-pad: var(--dc-space-sm);
		position: relative;
		display: grid;
		grid-template-columns: min(var(--dcg-slot-index-width), 18%) minmax(0, 1fr);
		min-block-size: var(--dcg-slot-min-height);
		border: var(--dcg-slot-edge);
		box-sizing: border-box;
		background: var(--dcg-surface-panel-raised);
		container-type: inline-size;
		transition: box-shadow var(--dc-dur-state) ease-out;
	}

	.dcg-slot:has(.dcg-slot__label) {
		--dcg-slot-first: var(--dcg-label-line);
	}

	.dcg-slot--control:not(:has(.dcg-slot__label)) {
		--dcg-slot-first: var(--dc-target-min);
	}

	/* A read slot of one line: the line in the middle of the socket, the number beside it */
	.dcg-slot:not(.dcg-slot--control, :has(.dcg-slot__label, .dcg-slot__meta)) {
		--dcg-slot-pad: max(
			var(--dc-space-sm),
			(var(--dcg-slot-min-height) - 2 * var(--dc-hairline-width) - var(--dcg-slot-first)) / 2
		);
	}

	/* A wide slot takes a whole line of the grid it stands in (Slots) */
	.dcg-slot--wide {
		grid-column: 1 / -1;
	}

	/* No number: the body takes the slot */
	.dcg-slot:not(:has(> .dcg-slot__index)) {
		grid-template-columns: minmax(0, 1fr);
	}

	.dcg-slot__index {
		display: grid;
		align-content: start;
		/* One line as high as the body's first, so the number stands beside it */
		grid-auto-rows: var(--dcg-slot-first);
		align-items: center;
		justify-items: center;
		padding-block-start: var(--dcg-slot-pad);
		border-inline-end: var(--dcg-slot-edge);
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono);
		letter-spacing: var(--dcg-tracking-mono);
		text-indent: var(--dcg-tracking-mono);
	}

	.dcg-slot__body {
		display: flex;
		flex-direction: column;
		/* A title and its meta: the rhythm's smallest step (S5) */
		gap: var(--dcg-gap-meta);
		min-inline-size: 0;
		padding: var(--dcg-slot-pad) var(--dc-space-xl) var(--dcg-slot-pad)
			var(--dcg-row-padding-inline);
	}

	.dcg-slot__label {
		color: var(--dc-text-muted);
		font: var(--dc-type-label);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: var(--dc-type-label-case);
		overflow-wrap: break-word;
	}

	/* In a form the slot is a control, so its label takes the control's colour */
	.dcg-slot--control .dcg-slot__label {
		color: var(--dc-text-label);
	}

	.dcg-slot__value {
		color: var(--dc-text-strong);
		font: var(--dcg-type-value);
		overflow-wrap: break-word;
	}

	/* A linked slot: its marks stand inside its edge (the slot's border and the room the marks
	   take), its link stretches over it, and a pointer over it tints it as a ListRow's */
	.dcg-slot--link {
		--dc-focus-host-edge: calc(-1 * (var(--dc-focus-room) + var(--dc-focus-offset)));
	}

	.dcg-slot__link {
		text-decoration: none;
	}

	.dcg-slot__link::after {
		position: absolute;
		inset: 0;
		content: '';
	}

	@media (hover: hover) {
		/* The state is a wash over the slot's own surface, whichever it is (a filled slot, an empty
		   one, a refused one): an inset layer, which the surface keeps under it */
		.dcg-slot--link:hover,
		.dcg-slot--control:hover {
			box-shadow: var(--dcg-wash-shape)
				color-mix(in srgb, var(--dc-link) var(--dcg-hover-tint), transparent);
		}

		.dcg-slot--link:hover .dcg-slot__link {
			text-decoration: underline;
		}
	}

	.dcg-slot__meta {
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
	}

	/* The select is the slot's value: in the body's flow, a target high, with no box of its own
	   (the slot is its box, and its focus host) */
	.dcg-slot__select {
		inline-size: 100%;
		min-block-size: var(--dc-target-min);
		margin: 0;
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
		color: var(--dc-text-strong);
		font: var(--dcg-type-value);
		color-scheme: var(--dc-color-scheme);
		appearance: none;
		cursor: pointer;
		text-overflow: ellipsis;
	}

	.dcg-slot__select:focus-visible {
		outline: none;
	}

	.dcg-slot--control .dcg-slot__body {
		gap: 0;
		padding-block-end: 0;
	}

	/* The chosen thing's facts under the select: the glyph keeps the select's line */
	.dcg-slot--control .dcg-slot__body:has(> .dcg-slot__meta) {
		padding-block-end: var(--dc-space-sm);
	}

	/* What stands at a control's end: down where it holds a thing, a plus where it is empty */
	.dcg-slot__state {
		position: absolute;
		inset-block-end: 0;
		inset-inline-end: var(--dcg-row-padding-inline);
		display: grid;
		place-items: center;
		block-size: var(--dc-target-min);
		color: var(--dc-text-muted);
		pointer-events: none;
	}

	.dcg-slot--control:has(.dcg-slot__meta) .dcg-slot__state {
		inset-block-end: calc(1lh + var(--dc-space-sm));
		font: var(--dcg-type-mono-small);
	}

	.dcg-slot__state > svg {
		inline-size: var(--dcg-icon-size);
		block-size: var(--dcg-icon-size);
		fill: none;
		stroke: currentColor;
		stroke-width: var(--dcg-icon-stroke);
	}

	.dcg-slot__plus {
		inline-size: var(--dcg-mark-size);
		block-size: var(--dcg-mark-size);
		background: currentColor;
		clip-path: var(--dcg-mark-plus);
	}

	/* The key: a filled socket's corner. On ::before: a focus host's marks are its ::after */
	.dcg-slot--filled::before {
		position: absolute;
		inset-block-end: 0;
		inset-inline-end: 0;
		inline-size: var(--dcg-slot-key);
		block-size: var(--dcg-slot-key);
		background: var(--dc-border-strong);
		clip-path: var(--dcg-mark-key);
		content: '';
	}

	/* Empty: cut into the panel, in a dashed line */
	.dcg-slot--empty {
		--dcg-slot-edge: var(--dcg-slot-empty-line);
		background: var(--dcg-surface-well);
	}

	.dcg-slot--empty .dcg-slot__value,
	.dcg-slot--empty .dcg-slot__select {
		color: var(--dc-text-muted);
	}

	/* Refused: the Field's error, the danger line and a bar at the start */
	.dcg-slot--error {
		--dcg-slot-edge: var(--dc-hairline-width) solid var(--dc-danger);
		border-inline-start-width: var(--dc-field-error-edge);
	}

	.dcg-slot__error {
		display: flex;
		gap: var(--dc-space-xs);
		align-items: start;
		color: var(--dc-danger);
		font: var(--dc-type-small);
	}

	.dcg-slot__tone {
		flex: none;
		inline-size: var(--dcg-tone-mark-size);
		block-size: var(--dcg-tone-mark-size);
		margin-block-start: var(--dc-space-xs);
		fill: none;
		stroke: currentColor;
		stroke-width: var(--dcg-chip-mark-stroke);
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.dcg-slot__unseen {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.dcg-slot--link:active,
	.dcg-slot--control:active {
		box-shadow: var(--dcg-wash-shape)
			color-mix(in srgb, var(--dc-link) var(--dcg-press-tint), transparent);
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-slot {
			transition: none;
		}
	}

	/* Large text on a phone: the words take the room of the number and of the glyph */
	@container (width < 13rem) {
		.dcg-slot__index {
			display: none;
		}

		.dcg-slot__body {
			grid-column: 1 / -1;
			padding-inline-end: var(--dcg-row-padding-inline);
		}

		.dcg-slot__state {
			display: none;
		}
	}

	@media (forced-colors: active) {
		.dcg-slot--filled::before,
		.dcg-slot__plus {
			forced-color-adjust: none;
			background: var(--dc-control-forced-line);
		}
	}
</style>
