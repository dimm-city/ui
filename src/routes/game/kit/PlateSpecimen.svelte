<script lang="ts">
	/*
	 * Plate: a record's head as its owner sees it (the picture, whose it is, the name, a line,
	 * chips and three actions, which go to two lines and then one as the plate narrows), and as
	 * an operator sees it (words in the chips' place, no picture).
	 */
	import { Button } from '#lib';
	import Panel from '#lib/game/Panel.svelte';
	import Plate from '#lib/game/Plate.svelte';
	import QuietLink from '#lib/game/QuietLink.svelte';

	const picture =
		'data:image/svg+xml,' +
		encodeURIComponent(
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60">' +
				'<rect width="60" height="60" fill="#1d3557"/><circle cx="30" cy="24" r="10" fill="#a8dadc"/>' +
				'<path d="M12 60c2-14 9-20 18-20s16 6 18 20z" fill="#457b9d"/></svg>'
		);
</script>

<div class="spec" id="plate">
	<Panel title="Plates" meta="Plate">
		<Plate
			name="Mox Ashgrin"
			level={3}
			kicker="Rook Mallow's character"
			picture={{ src: picture, alt: 'A figure in a blue coat' }}
			line="Sporos · Wirephreak"
			chips={[{ label: 'Yours' }, { label: 'Shared', tone: 'info' }]}
		>
			{#snippet actions()}
				<Button href="#plate" aria-label="Edit Mox Ashgrin">Edit</Button>
				<Button href="#plate" variant="outline">Journal</Button>
				<Button href="#plate" variant="outline" aria-label="Download PDF">PDF</Button>
			{/snippet}
		</Plate>
	</Panel>
	<Panel title="As an operator sees it" meta="operator">
		<Plate
			name="Saint Velvet"
			level={3}
			kicker="Ada Quell's character"
			line="Sporos · Augmerc and Proxy"
			chips={[{ label: 'Yours' }]}
			operator="Not shared"
			operatorBadge
		>
			{#snippet actions()}
				<Button href="#plate" variant="outline">Journal</Button>
				<Button href="#plate" variant="outline" aria-label="Download PDF">PDF</Button>
			{/snippet}
		</Plate>
	</Panel>
	<Panel title="A long word" meta="Plate">
		<Plate
			name="Undermarketcatacombsofthegloam"
			level={3}
			kicker="Undermarketcatacombsofthegloam"
			line="Undermarketcatacombsofthegloam · Wirephreak"
			chips={[{ label: 'Yours' }]}
		/>
	</Panel>
	<Panel title="A long word, as an operator sees it" meta="operator">
		<Plate name="Saint Velvet" level={3} line="Sporos" operator="Undermarketcatacombsofthegloam" />
	</Panel>
	<!-- The plate as its own panel: one region named by its name (lit on a sheet; plain here,
	     where the Panel specimen is the lit one) -->
	<Plate
		panel
		lit={false}
		name="Wren Okafor"
		level={3}
		kicker="Rook Mallow's character"
		line="Sporos · Wirephreak"
		chips={[{ label: 'Yours' }]}
		data-testid="plate-panel"
	>
		{#snippet actions()}
			<Button href="#plate" variant="outline">Journal</Button>
		{/snippet}
		<QuietLink href="#plate" tone="danger">Delete</QuietLink>
	</Plate>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}
</style>
