<!--
@component
Slots: `Slot`s laid out. By default each as wide as a form's field, as many to a line as fit (the
inventory's lines). `layout="body"`: a body, read (a body's augs), two to a line, a left
beside its right, and a `wide` slot (a slot that is the whole body's) a line of its own; one to a line where two
would break a word. `layout="controls"`: a body, chosen (in a form), one slot a line, so a
select shows the whole of what is chosen, two from 50rem of the panel.

Read slots are a list (`ul`), so each is heard as an entry: the default layout and `body` take
read Slots only. A control Slot is a `label`, never a list's entry: put controls in
`layout="controls"`, a group of labels (`div`). Its width is its container's.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface SlotsProps {
		/** The slots: read Slots, or control Slots (with `options`) in `layout="controls"` only */
		children: Snippet;
		/** A body read (`body`), a body chosen (`controls`), or lines (none) */
		layout?: 'body' | 'controls';
		/** The list's name, where its panel does not name it */
		label?: string;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { children, layout, label, ...passthrough }: SlotsProps = $props();
</script>

<div {...passthrough} class="dcg-slots-frame" data-dc="slots">
	<svelte:element
		this={layout === 'controls' ? 'div' : 'ul'}
		class={['dcg-slots', layout && `dcg-slots--${layout}`]}
		aria-label={label}
		role={layout === 'controls' && label ? 'group' : undefined}
	>
		{@render children()}
	</svelte:element>
</div>

<style>
	.dcg-slots-frame {
		container-type: inline-size;
		min-inline-size: 0;
	}

	/* Lines that hold a thing each: as many to a line as fit */
	.dcg-slots {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--dcg-field-min)), 1fr));
		gap: var(--dc-space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* A body, read: two to a line, a slot with no pair a line of its own */
	.dcg-slots--body {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	@container (width < 20rem) {
		.dcg-slots--body {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	/* A body, chosen: one slot a line, two where the panel is wide enough for two */
	.dcg-slots--controls {
		grid-template-columns: minmax(0, 1fr);
	}

	@container (width >= 50rem) {
		.dcg-slots--controls {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
