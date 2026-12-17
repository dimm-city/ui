<script lang="ts">
	/*
	 * Sheet: the one surface the book's pieces stand on: a fill, an outline that follows the
	 * shape, and in print a hard shadow behind.
	 */
	import Sheet from '#lib/game/Sheet.svelte';
</script>

<div class="spec" id="sheet">
	<p class="spec__note">
		One surface: a fill, an outline that follows the shape, and in print a hard shadow behind.
	</p>

	<div class="spec__row">
		<Sheet>
			<div class="spec__body">
				<p class="spec__label">Plain sheet</p>
				<p>
					A rectangle on the wall. The outline is the book's ink, one line wide; the fill is the
					look's panel.
				</p>
			</div>
		</Sheet>

		<div data-dc-specialty="augmerc">
			<Sheet
				shape="var(--dcg-spec-body-shape, none)"
				line="var(--dcg-spec-line, var(--dcg-sheet-line))"
			>
				<div class="spec__body">
					<p class="spec__label">Augmerc</p>
					<p>Stair-step cuts, crisp and machined. The line follows every step.</p>
				</div>
			</Sheet>
		</div>

		<div data-dc-specialty="streetwarden">
			<Sheet
				shape="var(--dcg-spec-body-shape, none)"
				line="var(--dcg-spec-line, var(--dcg-sheet-line))"
			>
				<div class="spec__body">
					<p class="spec__label">Streetwarden</p>
					<p>A sign plate: an octagon with deep, even cuts.</p>
				</div>
			</Sheet>
		</div>

		<Sheet flat>
			<div class="spec__body">
				<p class="spec__label">Flat</p>
				<p>No shadow, for a sheet that sits inside another.</p>
			</div>
		</Sheet>
	</div>
</div>

<style>
	.spec {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-md);
	}

	.spec__note {
		max-inline-size: var(--dc-measure);
		margin: 0;
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
	}

	.spec__row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: var(--dc-space-lg);
		padding-inline-end: var(--dc-space-sm);
	}

	.spec__row > * {
		min-inline-size: 0;
	}

	.spec__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-xs);
		padding: var(--dc-space-md);
		color: var(--dc-text-body);
		font: var(--dc-type-body);
		overflow-wrap: break-word;
	}

	.spec__body p {
		margin: 0;
	}

	.spec__label {
		color: var(--dcg-spec-ink, var(--dc-text-strong));
		font: var(--dc-type-label);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
	}
</style>
