<!--
@component
Panel: a titled surface of a game's screen (a list, a record, a form). A head
band with the title, an optional index before it and a meta line at its end, then the body,
then an optional foot pinned to the panel's end however little the body holds. The head has two
places for a control: `tools`, right after the title (drawn whenever the snippet is given, empty
or not, so a link that arrives later moves nothing), and `action`, at its end. `above` is a band
of the head over the title's: what the panel is a part of and how far along it is (a form's
chapter and its pips). `busy` puts `aria-busy` on the panel while its content changes.

Plain by default: a hairline and the panel's fill. `lit` (`data-dc-lit` on it, for a caller to
find it by) wears the game frame (the cyan-to-magenta edge, cut at top-left and bottom-right):
the one panel a screen is about, so a screen has one at most. The frame is two layers behind the
content, so nothing inside is clipped (a Combobox's list hangs out of a panel).

It is a `section` named by its title, a heading of `level`. Where a name someone typed inside it
is the panel's heading (a record's Name), `labelledby` gives that heading's id: the title is
then a label over it, not a heading; or there is no `title`, and the panel draws no title of its
own (a `Plate` with `panel`: one region named by its name, nothing else drawn or heard). A panel
with no title draws its head only for an index, a meta, tools or an action. `region={false}`: a
panel that repeats many times on a screen is no landmark (an unnamed `section`), still titled by
its heading. `metaLive`: the meta is a polite status, always in the page, for a count that changes
while the reader stays (a filter applied with scripts). `id` is its own element's, an anchor a
link can open; its title's id stays its own.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	interface PanelCommon {
		/** The title's heading level; 2 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		/** A number before the title ("01"), in the mono face */
		index?: string;
		/** One short line at the head's end ("9 places") */
		meta?: string;
		/** The game frame: the one panel the screen is about */
		lit?: boolean;
		/** The body without padding, for a list whose rows run to the panel's edges */
		flush?: boolean;
		/**
		 * The place right after the title for a quiet link the few who may see (an editor's way in). The
		 * place is drawn whenever the snippet is given, empty or not, so nothing moves when the link
		 * arrives. A QuietLink in it shows its glyph alone where the place has no room for its words
		 */
		tools?: Snippet;
		/** The head's end: the one button that makes a new thing of the list below, or a close button */
		action?: Snippet;
		/** The foot: buttons, a quiet link, a pager */
		foot?: Snippet;
		/**
		 * A band of the head above the title's: what the panel is a part of and how far along it is
		 * (a form's chapter, "Loadout", and its pips, "12 of 13 filled in"). The head's height and
		 * inset; its words in the tab face, a meta or Pips in their own
		 */
		above?: Snippet;
		/** Its content is changing (a pane loading the next): `aria-busy` on the panel */
		busy?: boolean;
		/**
		 * A landmark (a named `section`, the region role); true by default. `false` for a panel that
		 * repeats many times on a screen (one for each ability): a plain part of the page, still
		 * titled by its heading, so the landmarks list stays short
		 */
		region?: boolean;
		/**
		 * The meta is a polite status (`role="status"`), kept in the page while its words change, so
		 * a change is heard: a count that changes while the reader stays on the screen (a filter
		 * applied). Never with a second, unseen status for the same words
		 */
		metaLive?: boolean;
		/**
		 * The panel's own element's id: an anchor a link can open (`#abilities`). Its title's id is
		 * its own, so the panel's name does not change with it
		 */
		id?: string;
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
	}

	/** Named by its title, a heading; or by a heading inside, the title a label over it */
	interface PanelTitled extends PanelCommon {
		/** The panel's title: its heading, and its name */
		title: string;
		/** The id of a heading inside that names the panel (a Name); the title is then a label */
		labelledby?: string;
	}

	/** Named by a heading inside alone: no title of its own */
	interface PanelUntitled extends PanelCommon {
		title?: never;
		/** The id of the heading inside that names the panel (a Plate's name) */
		labelledby: string;
	}

	/** A panel has a name: its title, or a heading inside it */
	export type PanelProps = PanelTitled | PanelUntitled;
</script>

<script lang="ts">
	let {
		title,
		level = 2,
		index,
		meta,
		lit = false,
		flush = false,
		tools,
		action,
		foot,
		above,
		busy = false,
		labelledby,
		region = true,
		metaLive = false,
		id: anchor,
		children,
		...passthrough
	}: PanelProps = $props();

	const id = $props.id();
</script>

<section
	{...passthrough}
	id={anchor}
	class={['dcg-panel', lit && 'dcg-panel--lit']}
	data-dc="panel"
	data-dc-lit={lit ? '' : undefined}
	aria-labelledby={region ? (labelledby ?? `${id}-title`) : undefined}
	aria-busy={busy ? 'true' : undefined}
>
	{#if above}<div class="dcg-panel__head dcg-panel__above">{@render above()}</div>{/if}
	{#if title !== undefined || index || tools || meta || metaLive || action}
		<header class="dcg-panel__head">
			<div class="dcg-panel__lead">
				{#if title !== undefined}
					<svelte:element
						this={labelledby ? 'p' : `h${level}`}
						class="dcg-panel__title"
						id={labelledby ? undefined : `${id}-title`}
					>
						<!-- A space between the index and the title, so neither is read into the other -->
						{#if index}<span class="dcg-panel__index">{index}</span>{/if}{index
							? ` ${title}`
							: title}
					</svelte:element>
				{:else if index}
					<span class="dcg-panel__title"><span class="dcg-panel__index">{index}</span></span>
				{/if}
				{#if tools}<span class="dcg-panel__tools">{@render tools()}</span>{/if}
				{#if metaLive}
					<!-- Always in the page, so a change of its words is heard -->
					<p class="dcg-panel__meta" role="status">{meta ?? ''}</p>
				{:else if meta}<p class="dcg-panel__meta">{meta}</p>{/if}
			</div>
			{#if action}<span class="dcg-panel__action">{@render action()}</span>{/if}
		</header>
	{/if}
	<div class={['dcg-panel__body', flush && 'dcg-panel__body--flush']}>
		{@render children()}
	</div>
	{#if foot}<footer class="dcg-panel__foot">{@render foot()}</footer>{/if}
</section>

<style>
	.dcg-panel {
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		min-inline-size: 0;
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dcg-line);
		background: var(--dcg-surface-panel);
		color: var(--dc-text-body);
		container-type: inline-size;
	}

	/* The frame never clips the panel's children: it is two layers behind them, the gradient and
	   the fill, each cut at top-left and bottom-right */
	.dcg-panel--lit {
		--_cut: var(--dcg-panel-corner);
		/* The fill's cut, a border's width in along the 45° edge */
		--_cut-inner: calc(var(--dcg-panel-corner) - 0.5858 * var(--dcg-panel-border-width));

		padding: var(--dcg-panel-border-width);
		border: 0;
		background: none;
	}

	.dcg-panel--lit::before,
	.dcg-panel--lit::after {
		position: absolute;
		z-index: var(--dcg-z-behind);
		content: '';
	}

	.dcg-panel--lit::before {
		inset: 0;
		background: var(--dcg-frame-border);
		clip-path: polygon(
			var(--_cut) 0,
			100% 0,
			100% calc(100% - var(--_cut)),
			calc(100% - var(--_cut)) 100%,
			0 100%,
			0 var(--_cut)
		);
	}

	.dcg-panel--lit::after {
		inset: var(--dcg-panel-border-width);
		background: var(--dcg-surface-panel);
		clip-path: polygon(
			var(--_cut-inner) 0,
			100% 0,
			100% calc(100% - var(--_cut-inner)),
			calc(100% - var(--_cut-inner)) 100%,
			0 100%,
			0 var(--_cut-inner)
		);
	}

	/* One head (S3): the same height and padding with a tool, an action or neither, so heads of
	   panels side by side line up; a 44px target (a tool, an icon button) and a head's button fit
	   inside it. A head that wraps (a phone) grows by its lines and keeps its padding */
	.dcg-panel__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--dc-space-xs) var(--dc-space-md);
		min-block-size: var(--dcg-head-height);
		padding: var(--dcg-head-padding-block) var(--dcg-panel-padding);
		border-block-end: var(--dc-hairline-width) solid var(--dcg-line);
		box-sizing: border-box;
		background: var(--dcg-surface-panel-raised);
	}

	/* The band above the title's: the head's height and inset, its words in the tab face, its
	   first part at the start and its last at the end, as the title and the meta are below it */
	.dcg-panel__above {
		color: var(--dc-text-strong);
		font: var(--dcg-type-tab);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
	}

	/* The band follows the frame's cut */
	.dcg-panel--lit > .dcg-panel__head:first-child {
		clip-path: polygon(var(--_cut-inner) 0, 100% 0, 100% 100%, 0 100%, 0 var(--_cut-inner));
	}

	.dcg-panel__title {
		margin: 0;
		color: var(--dc-text-strong);
		font: var(--dcg-type-panel-title);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		text-wrap: balance;
		overflow-wrap: break-word;
		/* A flex item: without it, a word wider than the band would push the band wider */
		min-inline-size: 0;
	}

	.dcg-panel__index {
		margin-inline-end: var(--dc-space-sm);
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono);
		letter-spacing: var(--dcg-tracking-mono);
	}

	/* A fact someone reads ("2 of 10", "9 places"): the small text face, as written */
	.dcg-panel__meta {
		margin: 0;
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
		font-variant-numeric: tabular-nums;
	}

	.dcg-panel__body {
		display: flex;
		flex-direction: column;
		gap: var(--dc-space-md);
		padding: var(--dcg-panel-padding);
	}

	/* A paragraph of the body keeps the measure, however wide the panel (S7) */
	.dcg-panel__body > :global(p) {
		max-inline-size: var(--dc-measure);
	}

	.dcg-panel__body--flush {
		padding: 0;
		gap: 0;
	}

	.dcg-panel__body > :global(p) {
		margin: 0;
	}

	/* The foot stands at the panel's end, however little the panel holds */
	.dcg-panel__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		margin-block-start: auto;
		gap: var(--dc-space-sm) var(--dc-button-row-gap);
		padding: var(--dcg-panel-padding);
		border-block-start: var(--dc-hairline-width) solid var(--dcg-line);
	}

	/* A foot that draws nothing (a pager of one page: only the comments Svelte leaves) takes no room
	   and draws no rule; one with words alone, or any element, is drawn */
	.dcg-panel__foot:empty {
		display: none;
	}

	/* A link alone in the foot meets the panel's edge: its target's extra is taken back, so the
	   foot keeps its inset (S6) */
	.dcg-panel__foot > :global([data-dc='quiet-link']:only-child) {
		--dcg-quiet-link-trim: calc((1lh - var(--dc-target-min)) / 2);
	}

	/* The head's two places for a control. Tools: right after the title, a quiet link for the few
	   who may (an editor's way in), one target square for everyone, empty or not, so nothing moves when
	   the link arrives. Action: at the band's end, the one button that makes a new thing */
	/* The tools take what the band's line has left after its title, its count and its action */
	.dcg-panel__tools {
		display: flex;
		flex: 1 1 var(--dc-target-min);
		align-items: center;
		min-inline-size: var(--dc-target-min);
		min-block-size: var(--dc-target-min);
		container-type: inline-size;
	}

	.dcg-panel__tools > :global([data-dc='quiet-link']) {
		justify-content: center;
		min-inline-size: var(--dc-target-min);
		white-space: nowrap;
	}

	/* The head's button is the head's size: its face 40px high. Its layout box is its face's, and
	   its box is the head's content box with the face centred in it, and its plate (5px) hangs below
	   the face inside the head's padding, as a tool's 44px target hangs over the line: so the face
	   has 8px over and under it in a one-line head, and in a wrapped one the same room over it (the
	   row gap and the box's) and under it (the box's and the head's padding) */
	.dcg-panel__action {
		/* The head's content box: its height less its padding and its rule */
		--_action-box: calc(
			var(--dcg-head-height) - 2 * var(--dcg-head-padding-block) - var(--dc-hairline-width)
		);
		--dc-button-height: var(--dcg-head-button-height);
		--dc-button-face-height: var(--dcg-head-button-height);
		--dc-button-padding-block: var(--dcg-head-button-padding-block);
		display: flex;
		align-items: flex-start;
		box-sizing: border-box;
		block-size: var(--_action-box);
		padding-block-start: calc((var(--_action-box) - var(--dcg-head-button-height)) / 2);
	}

	/* Where the place has no room for the tool's words, a link with a glyph is its glyph alone:
	   its name is the same. A link with none keeps its words */
	@container (width < 9rem) {
		.dcg-panel__tools
			:global([data-dc='quiet-link']:has(> .dcg-quiet-link__glyph) > .dcg-quiet-link__words) {
			position: absolute;
			inline-size: 1px;
			block-size: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
	}

	/* The title, the tools and the count are the head's lead; the action is its end. A head has two
	   shapes where it is narrow, both on one left edge: the title and the action share the first
	   line while they fit, the count under the title; where they do not fit, the title, the count
	   under it and then the action, each at the start. The lead's width is the title and the tools
	   (the count under them adds none), so the action wraps by the content and never by a width. From
	   30rem of panel the count stands beside the title (at the end of the lead, or by the title
	   where the head has an action) and the head wraps as it fits */
	.dcg-panel__lead {
		display: flex;
		flex: 1 1 auto;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--dc-space-xs) var(--dc-space-md);
		min-inline-size: 0;
	}

	.dcg-panel__head:has(> .dcg-panel__action) {
		column-gap: var(--dc-space-sm);
	}

	.dcg-panel__head:has(> .dcg-panel__action) .dcg-panel__lead {
		justify-content: flex-start;
	}

	.dcg-panel__head:has(> .dcg-panel__action) .dcg-panel__meta {
		margin-inline-end: auto;
	}

	@container (width < 30rem) {
		.dcg-panel__lead {
			display: grid;
			grid-template-columns: auto minmax(0, 1fr);
			align-items: center;
			column-gap: 0;
		}

		.dcg-panel__lead > .dcg-panel__tools:not(:empty) {
			margin-inline-start: var(--dc-space-md);
		}

		.dcg-panel__lead > .dcg-panel__title {
			grid-column: 1;
		}

		.dcg-panel__lead > .dcg-panel__tools {
			grid-column: 2;
			grid-row: 1;
		}

		.dcg-panel__lead > .dcg-panel__meta {
			grid-column: 1 / -1;
			margin-inline-end: 0;
		}
	}

	/* An empty tools place (a guest's) never takes a line of its own: it has no least width, and
	   takes what the line has left. A link that arrives has its 44px where the line has them */
	@container (width >= 15rem) {
		/* The tool's 44px target overhangs the head's line, as the action's plate does, so the head is as
		   high with a tool as without one (S3) */
		.dcg-panel__tools {
			margin-block: calc(-0.5 * var(--dc-target-min));
		}

		.dcg-panel__tools:empty {
			flex-basis: 0;
			min-inline-size: 0;
		}
	}

	/* Large text on a phone: the panel gives its padding to the words, and a button its line */
	@container (width < 15rem) {
		.dcg-panel__head,
		.dcg-panel__body:not(.dcg-panel__body--flush),
		.dcg-panel__foot {
			padding-inline: var(--dcg-inset-narrow);
		}

		.dcg-panel__foot,
		.dcg-panel__action {
			--dc-button-min-width: 100%;
			--dc-button-padding-inline: var(--dc-space-sm);
		}

		/* A button in a panel this narrow gives its mark's room to its words */
		.dcg-panel__head,
		.dcg-panel__body,
		.dcg-panel__foot {
			--dc-button-mark-display: var(--dcg-button-mark-none);
			--dc-button-mark-gap: var(--dcg-here);
		}

		.dcg-panel__action {
			flex-basis: 100%;
		}

		/* The tools stand at the end of the first line that has room for them, after the meta: a
		   title that does not fit beside them takes a line of its own, whole, and breaks a word only
		   where no line can hold it. A 44px square, its glyph alone; a row gap of the band's
		   padding keeps its target off the line above */
		.dcg-panel__lead {
			display: flex;
		}

		.dcg-panel__lead:has(> .dcg-panel__tools) {
			row-gap: var(--dcg-head-padding-block);
		}

		.dcg-panel__meta {
			order: 1;
		}

		.dcg-panel__lead > .dcg-panel__tools,
		.dcg-panel__lead > .dcg-panel__tools:not(:empty) {
			flex: none;
			order: 2;
			margin-inline-start: auto;
		}

		.dcg-panel__action {
			order: 3;
		}
	}

	/* A narrow band: the title's tracking goes before a word of it breaks (it breaks only where
	   no line of the band can hold it, a long typed name) */
	@container (width < 18rem) {
		.dcg-panel__title {
			letter-spacing: 0;
		}
	}

	/* Forced colours drop the frame's layers: the lit panel draws a plain edge */
	@media (forced-colors: active) {
		.dcg-panel--lit {
			border: var(--dcg-dialog-forced-border);
		}

		.dcg-panel--lit::before,
		.dcg-panel--lit::after {
			display: none;
		}

		.dcg-panel--lit > .dcg-panel__head:first-child {
			clip-path: none;
		}
	}
</style>
