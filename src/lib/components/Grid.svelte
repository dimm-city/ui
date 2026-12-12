<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * Grid: cards in rows. It has as many columns as fit its own width, up to `columns`: one on
	 * a phone, two on a tablet, three in the full frame. No row holds one card with an empty
	 * space beside it: where the cards do not fill the rows, the first rows have fewer cards
	 * and those share the row's width. A card that gets a row to itself that way is wide, and a
	 * wide Card with a row to itself puts its picture beside its text.
	 */
	export interface GridProps {
		/**
		 * The most cards in a row. `auto`: as many as fit at a comfortable card width, which
		 * in the site's frame is three. `4` is for a set of four or eight: four across in the
		 * frame, two on a tablet.
		 */
		columns?: 1 | 2 | 3 | 4 | 'auto';
		/** The space between the cards */
		gap?: 'md' | 'lg';
		/**
		 * With `columns={2}`: cards that open with several lines of their own (a label, a name,
		 * a slogan). They stand two across only where each is at least 26rem wide, so that
		 * none of those lines wraps in one card and not in the card beside it, and what
		 * follows them is level across the row.
		 */
		roomy?: boolean;
		/** The cards */
		children: Snippet;
	}

	let { columns = 'auto', gap = 'lg', roomy = false, children }: GridProps = $props();
</script>

<div
	class={[
		'grid',
		{
			two: columns === 2,
			three: columns === 3 || columns === 'auto',
			four: columns === 4,
			tight: gap === 'md',
			roomy
		}
	]}
	data-dc="grid"
>
	<div class="tracks">{@render children()}</div>
</div>

<style>
	/* The columns follow the grid's own width, not the screen's, so a grid in a narrow part of
	   a page has the columns that fit there */
	.grid {
		container-type: inline-size;
	}

	.tracks {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-gap-grid-lg);
	}

	.tight > .tracks {
		gap: var(--dc-gap-grid-md);
	}

	.tracks > :global(*) {
		min-width: 0;
	}

	/* Two columns, each at least 19rem wide. An odd number of cards: the first takes a row. */
	@container (width >= 40rem) {
		.two:not(.roomy) > .tracks {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		/* A card that shares its row is not a lead card, however wide a large screen makes it:
		   it gives up the container name by which a Card puts its picture beside its text. The
		   card with a row to itself, below, has it back. */
		.two:not(.roomy) > .tracks > :global(*),
		.three > .tracks > :global(*),
		.four > .tracks > :global(*) {
			container-name: none;
		}

		.two:not(.roomy) > .tracks > :global(:first-child:nth-last-child(odd)) {
			grid-column: 1 / -1;
			container-name: dc-lead;
		}
	}

	/* `roomy`: the same two columns, from where each card is at least 26rem wide. Below that
	   the cards stand one to a row, as on a phone. */
	@container (width >= 54rem) {
		.two.roomy > .tracks {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.two.roomy > .tracks > :global(*) {
			container-name: none;
		}

		.two.roomy > .tracks > :global(:first-child:nth-last-child(odd)) {
			grid-column: 1 / -1;
			container-name: dc-lead;
		}
	}

	/* Four columns need more room than three: each card at least 16.5rem wide */
	@container (40rem <= width < 72rem) {
		.four > .tracks {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.four > .tracks > :global(:first-child:nth-last-child(odd)) {
			grid-column: 1 / -1;
			container-name: dc-lead;
		}
	}

	@container (width >= 72rem) {
		.four > .tracks {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	@container (40rem <= width < 64rem) {
		.three > .tracks {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.three > .tracks > :global(:first-child:nth-last-child(odd)) {
			grid-column: 1 / -1;
			container-name: dc-lead;
		}
	}

	/* An odd set of cards without a picture is a set of equal things (three steps, five
	   places): a wide first card over halves would read as a headline over footnotes. They
	   stand one to a row until three fit across, and take the three columns from there. With a
	   picture the wide first card is a lead, and stays. */
	@container (40rem <= width < 52rem) {
		.three
			> .tracks:has(> :global(:first-child:nth-last-child(odd))):not(
				:has(:global([data-dc='media']))
			) {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@container (52rem <= width < 64rem) {
		.three
			> .tracks:has(> :global(:first-child:nth-last-child(odd))):not(
				:has(:global([data-dc='media']))
			) {
			grid-template-columns: repeat(6, minmax(0, 1fr));

			& > :global(*) {
				grid-column: span 2;
			}

			/* As from 64rem, below: the first two, or the first four, are rows of halves */
			& > :global(:first-child:nth-last-child(3n + 2)),
			& > :global(:nth-child(2):nth-last-child(3n + 1)),
			& > :global(:first-child:nth-last-child(3n + 4)),
			& > :global(:nth-child(2):nth-last-child(3n)),
			& > :global(:nth-child(3):nth-last-child(3n + 2)),
			& > :global(:nth-child(4):nth-last-child(3n + 1)) {
				grid-column: span 3;
			}

			& > :global(:only-child) {
				grid-column: 1 / -1;
			}
		}
	}

	/* Three columns: six tracks, a card across two of them. A card across three is half a row. */
	@container (width >= 64rem) {
		.three > .tracks {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}

		.three > .tracks > :global(*) {
			grid-column: span 2;
		}

		/* Two cards over (2, 5, 8...): the first two are a row of halves */
		.three > .tracks > :global(:first-child:nth-last-child(3n + 2)),
		.three > .tracks > :global(:nth-child(2):nth-last-child(3n + 1)),
		/* One card over (4, 7, 10...): the first four are two rows of halves */
		.three > .tracks > :global(:first-child:nth-last-child(3n + 4)),
		.three > .tracks > :global(:nth-child(2):nth-last-child(3n)),
		.three > .tracks > :global(:nth-child(3):nth-last-child(3n + 2)),
		.three > .tracks > :global(:nth-child(4):nth-last-child(3n + 1)) {
			grid-column: span 3;
		}

		/* One card alone is the row */
		.three > .tracks > :global(:only-child) {
			grid-column: 1 / -1;
			container-name: dc-lead;
		}
	}
</style>
