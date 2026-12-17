<!--
@component
EntryField: one labelled fact in an entry (SPECS, EFFECTS), a small slanted label chip with its
words after it, on a line with a rail at its start. The kinds differ in shape and mark, not in
colour alone: `specs` is the dark strip with a yellow rail (the item's rules), `effect` the
benefit, a solid frame with a + on its chip, `side-effect` the cost, a dashed frame with a
minus on its chip, and `note` (the default) a plain line.

`label`: the chip's word. `children`: the fact, phrasing content only (words, `strong`, a link).

Ported from the plugin's `field` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type EntryFieldKind = 'note' | 'specs' | 'effect' | 'side-effect';

	export interface EntryFieldProps {
		/** The chip's word (Specs, Effects, Side effects) */
		label: string;
		/** The fact: phrasing content only */
		children: Snippet;
		/** What kind of fact; a plain note by default */
		kind?: EntryFieldKind;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { label, children, kind = 'note', ...passthrough }: EntryFieldProps = $props();
</script>

<div {...passthrough} class={['dcg-entry-field', `dcg-entry-field--${kind}`]} data-dc="entry-field">
	<span class="dcg-entry-field__label">
		{#if kind === 'effect'}<span class="dcg-entry-field__mark" aria-hidden="true">
				+
			</span>{:else if kind === 'side-effect'}<span
				class="dcg-entry-field__mark"
				aria-hidden="true"
			>
				&ndash;
			</span>{/if}{label}
	</span>
	<span class="dcg-entry-field__text">{@render children()}</span>
</div>

<style>
	.dcg-entry-field {
		min-inline-size: 0;
		--_accent: var(--dcg-hue-slate);
		--_chip: var(--dcg-hue-slate-fill);
		--_on: var(--dcg-hue-slate-on);
		--_surface: transparent;
		--_text: var(--dc-text-body);
		padding: var(--dc-space-xs) var(--dc-space-sm);
		border-style: solid;
		border-width: var(--dc-hairline-width);
		border-color: transparent;
		border-inline-start-width: var(--dcg-stat-block-rail-width);
		border-inline-start-color: var(--_accent);
		background: var(--_surface);
		color: var(--_text);
		font: var(--dc-type-small);
		overflow-wrap: break-word;
		/* The label floats: it holds its own line, so a word it cannot hold breaks there */
		display: flow-root;
	}

	.dcg-entry-field--specs {
		--_accent: var(--dcg-hue-yellow-fill);
		--_chip: var(--dcg-hue-yellow-fill);
		--_on: var(--dcg-hue-yellow-on);
		--_surface: var(--dcg-fill-ink);
		--_text: var(--dcg-on-fill-ink);
	}

	.dcg-entry-field--effect {
		--_accent: var(--dcg-hue-blue);
		--_chip: var(--dcg-hue-blue-fill);
		--_on: var(--dcg-hue-blue-on);
		--_surface: var(--dcg-surface-panel);
		border-color: var(--_accent);
	}

	.dcg-entry-field--side-effect {
		--_accent: var(--dcg-hue-red);
		--_chip: var(--dcg-hue-red-fill);
		--_on: var(--dcg-hue-red-on);
		--_surface: var(--dcg-surface-panel);
		border-style: dashed;
		border-color: var(--_accent);
	}

	.dcg-entry-field--effect,
	.dcg-entry-field--side-effect {
		border-inline-start-style: solid;
	}

	.dcg-entry-field__label {
		float: inline-start;
		max-inline-size: 100%;
		overflow-wrap: break-word;
		margin-inline-end: var(--dc-space-sm);
		padding: 0 var(--dc-space-md) 0 var(--dc-space-sm);
		background: var(--_chip);
		clip-path: var(--dcg-entry-label-shape);
		color: var(--_on);
		font: var(--dc-type-label);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		hyphens: none;
	}

	.dcg-entry-field__mark {
		margin-inline-end: var(--dc-space-xs);
	}

	.dcg-entry-field__text {
		overflow-wrap: break-word;
	}

	.dcg-entry-field__text :global(strong) {
		color: inherit;
	}

	@media (forced-colors: active) {
		.dcg-entry-field {
			border: var(--dcg-dialog-forced-border);
		}

		.dcg-entry-field__label {
			border: var(--dcg-dialog-forced-border);
			clip-path: none;
		}
	}
</style>
