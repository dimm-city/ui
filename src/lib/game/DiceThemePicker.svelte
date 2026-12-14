<!--
@component
DiceThemePicker: choose how the dice look, from a small picture of a die per theme. It is
`PickOne` with a picture in each tile (design.md §5.2), so the group, the arrow keys, the focus
marks and the chosen tile's bar and check are PickOne's. It only chooses: the dice themselves, the
renders and what choosing does (apply it, save it) stay in the game, which passes the themes in and
hears `onchange`. A game that shows it in a dialog wraps it in `Dialog`.

The picture is decorative (the name is the label, so a screen reader hears "Fire, 2 of 5"). A theme
with no `preview` shows a d20 outline in the muted text colour.
-->
<script lang="ts" module>
	export interface DiceTheme {
		/** What `value` holds while this theme is chosen */
		key: string;
		/** The theme's name, always shown */
		name: string;
		/** The URL of a picture of a die in this theme (a square; transparent suits every look); a d20 outline when missing */
		preview?: string;
	}

	export interface DiceThemePickerProps {
		/** The themes, in order */
		themes: DiceTheme[];
		/** The chosen theme's `key`; empty while none is. Bindable: `bind:value` */
		value?: string;
		/** Called when the visitor chooses a theme, with its key, after `value` has updated */
		onchange?: (key: string) => void;
		/** The group's name, shown above the tiles and read as the group's label */
		legend?: string;
		/** The radios' shared name; a unique one by default */
		name?: string;
		/** The group's id; a unique one by default */
		id?: string;
	}
</script>

<script lang="ts">
	import PickOne from '../components/PickOne.svelte';

	let {
		themes,
		value = $bindable(''),
		onchange,
		legend = 'Dice theme',
		name,
		id
	}: DiceThemePickerProps = $props();

	const options = $derived(themes.map((theme) => ({ value: theme.key, label: theme.name })));
	const previewOf = (key: string) => themes.find((theme) => theme.key === key)?.preview;
</script>

{#snippet preview(option: { value: string })}
	{@const src = previewOf(option.value)}
	{#if src}
		<img class="dc-dice__image" {src} alt="" loading="lazy" decoding="async" />
	{:else}
		<svg class="dc-dice__image dc-dice__glyph" viewBox="0 0 64 64" fill="none">
			<path
				d="M32 4 56 18v28L32 60 8 46V18zM32 4l24 14M32 4 8 18M8 18l24 12 24-12M32 30v30M8 46l24-16 24 16"
				stroke="currentColor"
				stroke-width="2"
				stroke-linejoin="round"
			/>
		</svg>
	{/if}
{/snippet}

<div class="dc-dice">
	<PickOne {legend} {options} bind:value {onchange} {name} {id} {preview} />
</div>

<style>
	/* Tiles are narrower than PickOne's, with less padding at the sides: a picture over a name fits
	   three to a row on a phone, as Solo's picker does */
	.dc-dice {
		--dc-pick-tile-min: var(--dcg-dice-tile-min);
		--dc-pick-padding-inline: var(--dc-space-xs);
	}

	.dc-dice :global(.dc-dice__image) {
		box-sizing: border-box;
		inline-size: var(--dcg-dice-preview-size);
		block-size: var(--dcg-dice-preview-size);
		object-fit: contain;
	}

	.dc-dice :global(.dc-dice__glyph) {
		padding: var(--dc-space-xs);
		color: var(--dc-text-muted);
	}
</style>
