<!--
@component
QuietLink: a link that stands alone (not in a sentence), or a form's quiet button, in the link's
colour with its underline, a whole target high. All characters, Cancel, a selection's Publish.

`href` makes it a link; without one it is a `button` of `type` (submit by default), with the
`name` and `value` it sends and the `form` it belongs to where it stands outside it. `tone="danger"`: the one that destroys, in the danger colour with
the octagon before its word. `out`: the link leaves this app, the out mark after its words and
`outLabel` for a screen reader. `glyph`: an app's Icon before the words. In an `ActionBar` it
takes the tab face.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';

	interface QuietLinkCommon {
		/** The words */
		children: Snippet;
		/** A glyph before the words (an app's Icon), in a part hidden from a screen reader: in a
		 * Panel's tools it stands alone where the place has no room for the words, and the name is
		 * the same */
		glyph?: Snippet;
		/** `danger`: it destroys */
		tone?: 'danger';
		/** The link leaves this app: the out mark, and `outLabel` */
		out?: boolean;
		/** What a screen reader hears after an out link's words */
		outLabel?: string;
		[key: `data-${string}`]: string | undefined;
		[key: `aria-${string}`]: string | undefined;
		/** An attachment (`{@attach}`), as on `Button`: the caller's action */
		[key: symbol]: Attachment<HTMLAnchorElement | HTMLButtonElement> | false | null | undefined;
	}

	/** A link */
	interface QuietLinkLinkProps extends QuietLinkCommon {
		/** The address: it is then a link */
		href: string;
		type?: never;
		name?: never;
		value?: never;
		/** A link belongs to no form */
		form?: never;
	}

	/** A form's quiet button */
	interface QuietLinkButtonProps extends QuietLinkCommon {
		href?: never;
		/** The button's type; submit by default */
		type?: 'submit' | 'button';
		/** The name a submit sends */
		name?: string;
		/** The value a submit sends */
		value?: string;
		/** The id of the form it belongs to, where it stands outside that form (as `Button`'s) */
		form?: string;
	}

	/** A link or a button: the props of one and not the other */
	export type QuietLinkProps = QuietLinkLinkProps | QuietLinkButtonProps;
</script>

<script lang="ts">
	import { OctagonAlert } from '../icons/index.js';
	let {
		children,
		glyph,
		href,
		type = 'submit',
		name,
		value,
		form,
		tone,
		out = false,
		outLabel = 'Leaves the app',
		...passthrough
	}: QuietLinkProps = $props();

	const linkClass = $derived(['dcg-quiet-link', tone && `dcg-quiet-link--${tone}`]);
</script>

{#snippet words()}
	{#if tone === 'danger'}
		<OctagonAlert class="dcg-quiet-link__mark" data-dc-mark="tone" />
	{/if}
	{#if glyph}<span class="dcg-quiet-link__glyph" aria-hidden="true">{@render glyph()}</span>{/if}
	<span class="dcg-quiet-link__words">{@render children()}</span>
	{#if out}
		<i class="dcg-quiet-link__out" data-dc-mark="out" aria-hidden="true"></i>
		<span class="dcg-quiet-link__unseen">{outLabel}</span>
	{/if}
{/snippet}

{#if href !== undefined}
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a {...passthrough} class={linkClass} {href} data-dc="quiet-link" data-dc-focus>
		{@render words()}
	</a>
{:else}
	<button
		{...passthrough}
		class={linkClass}
		{type}
		{name}
		{value}
		{form}
		data-dc="quiet-link"
		data-dc-focus
	>
		{@render words()}
	</button>
{/if}

<style>
	.dcg-quiet-link {
		display: inline-flex;
		align-items: center;
		gap: var(--dc-space-xs);
		min-inline-size: var(--dc-target-min);
		min-block-size: var(--dc-target-min);
		/* A whole target high, its own box, so links stacked keep a 44px pitch. A place where a link
		   meets a surface's edge, alone on its line, takes the target's extra back with
		   --dcg-quiet-link-trim, so nothing round it is dead space (S6) */
		padding-block: calc((var(--dc-target-min) - 1lh) / 2);
		margin-block: var(--dcg-quiet-link-trim, 0px);
		box-sizing: border-box;
		color: var(--dc-link);
		font: var(--dc-type-small);
		text-decoration: underline;
		text-underline-offset: var(--dc-link-underline-offset);
		overflow-wrap: break-word;
		max-inline-size: 100%;
		transition: color var(--dc-dur-state) ease-out;
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-quiet-link {
			transition: none;
		}
	}

	/* A word no line can hold breaks. The link is never wider than its place, and its words never
	   wider than the link less its marks: a flex item's least width is its longest word, held to
	   that most. Where the words fit they are drawn as they were, and the link's own least width
	   (what a row of links shrinks it to) is its longest word still. A place that must take the
	   words narrower than a word (a stacked Table's cell) sets their least width to 0 with
	   --dcg-quiet-link-words-min; a place that keeps a link's words whole whatever its width (an
	   ActionBar's verbs, as its buttons' are) sets --dcg-quiet-link-words-max to none */
	.dcg-quiet-link {
		--_beside: 0px;
	}

	.dcg-quiet-link:has(> :global(.dcg-quiet-link__mark)) {
		--_beside: calc(var(--dcg-tone-mark-size) + var(--dc-space-xs));
	}

	.dcg-quiet-link:has(> .dcg-quiet-link__glyph) {
		--_beside: calc(var(--dcg-icon-size) + var(--dc-space-xs));
	}

	.dcg-quiet-link:has(> .dcg-quiet-link__out) {
		--_beside: calc(var(--dcg-mark-size) + var(--dc-space-xs));
	}

	.dcg-quiet-link__words {
		min-inline-size: var(--dcg-quiet-link-words-min, auto);
		/* Half a pixel over: the sum is rounded, and words that fit are never squeezed by it */
		max-inline-size: var(--dcg-quiet-link-words-max, calc(100% - var(--_beside) + 0.5px));
	}

	.dcg-quiet-link__glyph {
		display: inline-flex;
		flex: none;
	}

	button.dcg-quiet-link {
		padding-inline: 0;
		border: 0;
		background: none;
		cursor: pointer;
	}

	@media (hover: hover) {
		.dcg-quiet-link:hover {
			color: var(--dc-link-hover);
		}
	}

	/* The one that destroys: the danger colour, the octagon before its word */
	.dcg-quiet-link--danger,
	.dcg-quiet-link--danger:hover {
		color: var(--dc-danger);
	}

	.dcg-quiet-link > :global(.dcg-quiet-link__mark) {
		flex: none;
		inline-size: var(--dcg-tone-mark-size);
		block-size: var(--dcg-tone-mark-size);
		stroke-width: var(--dcg-chip-mark-stroke);
	}

	.dcg-quiet-link__out {
		flex: none;
		inline-size: var(--dcg-mark-size);
		block-size: var(--dcg-mark-size);
		background: currentColor;
		clip-path: var(--dc-mark-out-shape);
	}

	.dcg-quiet-link__unseen {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (forced-colors: active) {
		.dcg-quiet-link__out {
			forced-color-adjust: none;
			background: var(--dc-focus-forced-link);
		}
	}
</style>
