<!--
@component
Name: a screen's or a pane's title when it is a name someone typed (a character, a place, an
entry). The label face in capitals, never the display face, which a typed name of forty letters
would break; it wraps and balances its lines.

A heading of `level`. A `kicker` (where this is, or what is being done to it: "Edit") is written
inside the heading, on its own line before the name, so a screen reader hears "Edit Mox Ashgrin"
as the one heading. It can take the focus (`tabindex="-1"`), so a screen or a pane that opens
can send the keyboard to it; it shows no ring of its own, being no control.
-->
<script lang="ts" module>
	export interface NameProps {
		/** The name, as it was typed */
		name: string;
		/** The heading's level; 2 by default, 1 on the screen it names */
		level?: 1 | 2 | 3 | 4;
		/** A line over the name, inside the heading: where this is, or what is done to it */
		kicker?: string;
		/** The heading's id, for a Panel's `labelledby` or a focus to land on */
		id?: string;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { name, level = 2, kicker, id, ...passthrough }: NameProps = $props();
</script>

<svelte:element
	this={`h${level}`}
	{...passthrough}
	class="dcg-name"
	data-dc="name"
	{id}
	tabindex="-1"
>
	{#if kicker}<span class="dcg-kicker">{kicker}</span>{/if}{kicker ? ` ${name}` : name}
</svelte:element>

<style>
	.dcg-name {
		margin: 0;
		color: var(--dc-text-strong);
		font: var(--dcg-type-name);
		letter-spacing: var(--dcg-type-name-tracking);
		text-transform: uppercase;
		text-wrap: balance;
		overflow-wrap: break-word;
	}

	/* A heading that takes the focus when its screen or its pane opens is no control */
	.dcg-name:focus {
		outline: none;
	}

	/* The kicker's own line: the space after it, which a screen reader needs, is not drawn */
	.dcg-kicker {
		display: block;
		margin-block-end: var(--dc-space-xs);
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-type-mono-small-tracking);
		text-transform: uppercase;
		text-wrap: wrap;
	}
</style>
