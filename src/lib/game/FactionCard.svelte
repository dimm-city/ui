<!--
@component
FactionCard: an organization's profile, a sheet whose silhouette, top band and badge say which
kind it is. A megacorp is clean corporate hardware (a stepped outline under a blue band with a
cyan edge), a cabal is violet and secretive (long slashes, a band top and foot), a cult is torn
along its top and foot under a blood band, an enforcer is a civic sign plate (an octagon in a
heavy frame, a hazard-tape band, its name on a yellow label).

`kind`: `megacorp` (by default), `cabal`, `cult`, `enforcer`; the kind is also told in a badge
with its word, so it is not shape and colour alone. `title`: the organization, the card's heading,
of `level` (3 by default). `tagline`: one short line under the name (headquarters and head).
The profile's words are `children`: paragraphs, a short list.

Ported from the plugin's `faction` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type FactionKind = 'megacorp' | 'cabal' | 'cult' | 'enforcer';

	export interface FactionCardProps {
		/** The profile's words: paragraphs, a short list */
		children: Snippet;
		/** The organization's name: the card's heading */
		title: string;
		/** What kind of organization; a megacorp by default */
		kind?: FactionKind;
		/** The name's heading level; 3 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		/** One short line under the name: where it stands, who leads it */
		tagline?: string;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import Sheet from './Sheet.svelte';

	let {
		children,
		title,
		kind = 'megacorp',
		level = 3,
		tagline,
		...passthrough
	}: FactionCardProps = $props();

	const id = $props.id();

	/** Each kind's word, in its badge */
	const words: Record<FactionKind, string> = {
		megacorp: 'Megacorp',
		cabal: 'Cabal',
		cult: 'Cult',
		enforcer: 'Enforcer'
	};
</script>

<article
	{...passthrough}
	class={['dcg-faction-card', `dcg-faction-card--${kind}`]}
	style:--_shape="var(--dcg-faction-{kind}-shape)"
	data-dc="faction-card"
	aria-labelledby="{id}-name"
>
	<Sheet shape="var(--_shape)" lineWidth="var(--_line-width)">
		<span class="dcg-faction-card__band" aria-hidden="true"></span>
		<div class="dcg-faction-card__inner">
			<div class="dcg-faction-card__head">
				<svelte:element this={`h${level}`} class="dcg-faction-card__name" id="{id}-name">
					{title}
				</svelte:element>
				<span class="dcg-faction-card__kind">{words[kind]}</span>
			</div>
			{#if tagline}<p class="dcg-faction-card__tagline">{tagline}</p>{/if}
			<div class="dcg-faction-card__body">{@render children()}</div>
		</div>
	</Sheet>
</article>

<style>
	.dcg-faction-card {
		/* A kind sets these: its hue (the name), its fill and the type on it (the badge), how far
		   its band reaches down, what its foot's cut takes, and the layers it draws */
		--_hue: var(--dcg-hue-blue);
		--_fill: var(--dcg-hue-blue-fill);
		--_on: var(--dcg-hue-blue-on);
		--_band: var(--dcg-faction-megacorp-band);
		--_foot: 0px;
		--_decor: none;
		--_shape: none;
		--_line-width: var(--dcg-sheet-line-width);
		min-inline-size: 0;
		margin-inline-end: var(--dcg-sheet-shadow-x);
		margin-block-end: var(--dcg-sheet-shadow-y);
		color: var(--dc-text-body);
	}

	/* The band and the rail: one layer on the sheet's fill, cut to the sheet's shape */
	.dcg-faction-card__band {
		position: absolute;
		inset: var(--_line-width);
		z-index: var(--dcg-z-sheet-fill);
		background: var(--_decor);
		clip-path: var(--_shape);
		pointer-events: none;
	}

	.dcg-faction-card__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		min-inline-size: 0;
		/* The band, then a step; the rail and a step; the foot's cut and a step */
		padding-block: calc(var(--_band) + var(--dc-space-sm)) calc(var(--_foot) + var(--dc-space-md));
		padding-inline: calc(var(--dcg-card-rail-width) + var(--dc-space-md)) var(--dc-space-md);
	}

	.dcg-faction-card__head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--dc-space-xs) var(--dc-space-sm);
	}

	.dcg-faction-card__name {
		margin: 0;
		min-inline-size: 0;
		color: var(--_hue);
		font: var(--dcg-type-panel-title);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		text-wrap: balance;
		overflow-wrap: break-word;
	}

	.dcg-faction-card__kind {
		padding: var(--dc-space-xs) var(--dc-space-sm);
		background: var(--_fill);
		color: var(--_on);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
	}

	.dcg-faction-card__tagline {
		margin: 0;
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
		overflow-wrap: break-word;
	}

	.dcg-faction-card__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		min-inline-size: 0;
		font: var(--dc-type-small);
		overflow-wrap: break-word;
	}

	.dcg-faction-card__body > :global(*) {
		margin: 0;
		max-inline-size: var(--dc-measure);
	}

	/* Megacorp: a blue band with a cyan edge */
	.dcg-faction-card--megacorp {
		--_decor:
			linear-gradient(
					to bottom,
					var(--dcg-hue-blue-fill) var(--dcg-faction-megacorp-band),
					var(--dcg-hue-cyan-fill) var(--dcg-faction-megacorp-band)
				)
				top / 100% calc(var(--dcg-faction-megacorp-band) + var(--dcg-faction-megacorp-edge))
				no-repeat,
			linear-gradient(var(--_fill), var(--_fill)) left / var(--dcg-card-rail-width) 100% no-repeat;
		--_band: calc(var(--dcg-faction-megacorp-band) + var(--dcg-faction-megacorp-edge));
	}

	/* Cabal: a deep violet band at the top and a violet foot */
	.dcg-faction-card--cabal {
		--_hue: var(--dcg-hue-violet);
		--_fill: var(--dcg-hue-violet-fill);
		--_on: var(--dcg-hue-violet-on);
		--_band: var(--dcg-faction-cabal-band);
		--_foot: var(--dcg-faction-cabal-foot);
		--_decor:
			linear-gradient(
					color-mix(in srgb, var(--dcg-hue-violet-fill) 72%, var(--dcg-fill-ink)),
					color-mix(in srgb, var(--dcg-hue-violet-fill) 72%, var(--dcg-fill-ink))
				)
				top / 100% var(--dcg-faction-cabal-band) no-repeat,
			linear-gradient(var(--_fill), var(--_fill)) bottom / 100% var(--dcg-faction-cabal-foot)
				no-repeat,
			linear-gradient(var(--_fill), var(--_fill)) left / var(--dcg-card-rail-width) 100% no-repeat;
	}

	/* Cult: a blood band under the torn top, a torn foot */
	.dcg-faction-card--cult {
		--_hue: var(--dcg-hue-red);
		--_fill: var(--dcg-hue-red-fill);
		--_on: var(--dcg-hue-red-on);
		--_band: var(--dcg-faction-cult-band);
		--_foot: var(--dcg-faction-cult-foot);
		--_decor:
			linear-gradient(var(--_fill), var(--_fill)) top / 100% var(--dcg-faction-cult-band) no-repeat,
			linear-gradient(var(--_fill), var(--_fill)) left / var(--dcg-card-rail-width) 100% no-repeat;
	}

	/* Enforcer: an ink plate in a heavy frame, a hazard-tape band, its name on a yellow label */
	.dcg-faction-card--enforcer {
		--_line-width: var(--dcg-faction-enforcer-frame-width);
		--_hue: var(--dcg-hue-yellow-on);
		--_fill: var(--dcg-fill-ink);
		--_on: var(--dcg-hue-yellow-fill);
		--_band: var(--dcg-faction-enforcer-band);
		--_decor:
			repeating-linear-gradient(
					135deg,
					var(--dcg-fill-ink) 0 var(--dcg-faction-enforcer-tape),
					var(--dcg-hue-yellow-fill) var(--dcg-faction-enforcer-tape)
						calc(2 * var(--dcg-faction-enforcer-tape))
				)
				top / 100% var(--dcg-faction-enforcer-band) no-repeat,
			linear-gradient(var(--_fill), var(--_fill)) left / var(--dcg-card-rail-width) 100% no-repeat;
	}

	.dcg-faction-card--enforcer .dcg-faction-card__name {
		padding: 0 var(--dc-space-sm);
		background: var(--dcg-hue-yellow-fill);
	}

	/* Forced colours: no layers, a real edge on the badge; the word says the kind */
	@media (forced-colors: active) {
		.dcg-faction-card__band {
			display: none;
		}

		.dcg-faction-card__kind {
			border: var(--dcg-dialog-forced-border);
		}
	}
</style>
