<script lang="ts">
	// A copy of the website package's /reference/containers page (dimm-city-web 53699dc), for the
	// pixel comparison of Card and Grid (scripts/compare-reference.mjs). Facts, Media and Tag are
	// the website's, copied beside it as fixtures: they are not part of the library. The district
	// pictures are not in this repository: copy dimm-city-web's static/images/districts into
	// static/images/districts (git ignores it) before you compare.
	import Card from '#lib/components/Card.svelte';
	import Facts from './site/Facts.svelte';
	import Grid from '#lib/components/Grid.svelte';
	import Media from './site/Media.svelte';
	import Tag from './site/Tag.svelte';

	// The five districts, with the taglines and pictures of the site's src/lib/data/districts.ts
	const districts = [
		{
			id: 'the-dark',
			name: 'The Dark',
			tagline: 'A city built along the walls of a gravity well.',
			alt: 'The Dark: a spiral of silhouetted city blocks winding down into the gravity well, pricked with orange lights'
		},
		{
			id: 'market-district',
			name: 'Market District',
			tagline: 'The city eats because the Market keeps growing.',
			alt: "Market District: a rabbit's long ears and brass goggles rising into a misty alley"
		},
		{
			id: 'entertainment-district',
			name: 'Entertainment District',
			tagline: 'Every distraction has a door. Every door has a price.',
			alt: 'Entertainment District: a skyline of towers and a Ferris wheel in silhouette under fireworks and violet haze'
		},
		{
			id: 'tech-district',
			name: 'Tech District',
			tagline: 'Build the future. Steal it before the corps lock the door.',
			alt: 'Tech District: a street of concrete buildings covered in neon signs at night'
		},
		{
			id: 'the-archives',
			name: 'The Archives',
			tagline: 'Knowledge survives in crumbling halls.',
			alt: 'The Archives: domed and spired halls in silhouette under a grey, misty sky, with a bridge on the right'
		}
	].map((district, index) => ({
		...district,
		label: `District 0${index + 1}`,
		href: `/districts/${district.id}`,
		picture: `/images/districts/${district.id}.jpg`
	}));

	// The three Spores, with the descriptions of the site's src/lib/data/spores.ts
	const spores = [
		{
			name: 'The Dark',
			text: 'A district microgame set around the light-drinking Pharos, where powerful forces plot in the dark.'
		},
		{
			name: 'Entertainment District',
			text: 'A district microgame set where celebrity is divinity and some will stop at nothing for fame and fortune.'
		},
		{
			name: 'The Archives',
			text: 'A district microgame where knowledge is power and danger waits inside damaged archives.'
		}
	];

	// The four late-pledge tiers, with the names, formats, slogans and prices of the site's
	// src/lib/data/pledge.ts
	const tiers = [
		{
			name: 'The Market Digital Package',
			format: 'PDF',
			slogan: 'Click to Roll, Click to Riot',
			price: '$33'
		},
		{
			name: 'The Archives',
			format: 'Paperback and PDF',
			slogan: 'Explore the Forgotten—Remember What They Buried',
			price: '$47'
		},
		{
			name: 'The Dark',
			format: 'Hardcover or paperback and PDF',
			slogan: 'Die in the Dark. Or Dance in it.',
			price: '$72'
		},
		{
			name: 'The Dream Master',
			format: 'Signed hardcover',
			slogan: 'Signed, Sealed, Spiked with Slobber',
			price: '$275'
		}
	];

	// Six of the site's text pages, with their headings and descriptions
	const pages = [
		{
			label: 'The game',
			title: 'What Is Dimm City RPG?',
			href: '/what-is-dimm-city-rpg',
			text: 'A Creaturepunk TTRPG where a weird pack shapes a dangerous city with one d20 and choices that leave scars.'
		},
		{
			label: 'The genre',
			title: 'What Is Creaturepunk?',
			href: '/what-is-creaturepunk',
			text: 'Strange, mutable creatures at the center of a world where magic, technology, grime, danger, and wonder collide.'
		},
		{
			label: 'FAQ',
			title: 'Frequently Asked Questions',
			href: '/faq',
			text: 'Players, play time, the free Spores, late pledges and shipping: the short answers.'
		},
		{
			label: 'Compare',
			title: 'Cyberpunk TTRPG Alternatives',
			href: '/cyberpunk-alternatives',
			text: 'Shadowrun, Cyberpunk RED, The Sprawl, Carbon 2185, Interface Zero and Dimm City compared.'
		},
		{
			label: 'Compare',
			title: 'Shadowrun vs Dimm City',
			href: '/shadowrun-vs-dimm-city',
			text: 'Both put magic and technology on dangerous streets. Compare characters, settings, dice and pace.'
		},
		{
			label: 'Compare',
			title: 'D&D Alternatives',
			href: '/dnd-alternatives',
			text: 'Tactical fantasy, story-first games, cyberpunk, horror and heists, and what carries over from D&D.'
		}
	];

	const facts = [
		{ term: 'Players', value: '2 to 6 and a Dream Master' },
		{ term: 'Session', value: '2 to 4 hours' },
		{ term: 'Dice', value: 'One d20' },
		{ term: 'Book', value: 'A5, 220 pages' },
		{ term: 'Ships', value: 'Q1 2027' }
	];
	const factsSentence =
		'Dimm City RPG is a Creaturepunk tabletop roleplaying game for 2 to 6 players and a Dream Master. A session runs 2 to 4 hours and every roll uses one d20. The book is A5, 220 pages, and ships in Q1 2027.';

	// The press fact sheet: the list of the site's src/lib/data/facts.ts, long values included
	const factSheet = [
		{ term: 'Players', value: '2–6' },
		{ term: 'Ages', value: '13+' },
		{ term: 'Sessions', value: '2+ hours' },
		{ term: 'Dice', value: 'One d20: Triumph / Success / Hard Choice / Failure / Catastrophe' },
		{
			term: 'Districts',
			value: 'The Dark, The Archives, Entertainment District, Market District, Tech District'
		},
		{ term: 'Publisher', value: 'Dimm City RPG' },
		{ term: 'Print', value: 'Print on demand through DriveThruRPG' },
		{ term: 'Ships', value: 'Q1 2027' }
	];

	const tags = [
		'Rules',
		'Dream Master',
		'2–6 players',
		'Creaturepunk',
		'One d20',
		'Entertainment District',
		'Free Spores',
		'Late pledge'
	];
</script>

<svelte:head>
	<title>Containers: Card, Grid, Facts, Media, Tag | Dimm City components</title>
</svelte:head>

<!-- Stands in for a ButtonRow of Buttons, which another group builds -->
{#snippet buttons(labels: string[])}
	<div class="stand-in-row">
		{#each labels as label (label)}
			<span class="stand-in-button">{label}</span>
		{/each}
	</div>
{/snippet}

<!-- The page's frame, title and section headings stand in for Frame, PageHeader and Section,
     which another group builds: only the examples are this group's -->
<main class="page">
	<header>
		<p class="label" data-dc="label">Reference</p>
		<h1 class="title">Containers</h1>
		<p class="intro">
			Card, Grid, Facts, Media and Tag, each in every variant, with the site's own words and
			pictures.
		</p>
	</header>

	<section class="section" id="card">
		<h2 class="heading">Card</h2>

		<p class="note">
			Alone: a label, a title and text. A card under another block stands 44px below it.
		</p>
		<div class="example" data-example="card-alone">
			<Card title="The Dark" eyebrow="District 01">
				<p>A city built along the walls of a gravity well.</p>
			</Card>
			<Card title="Entertainment District">
				<p>
					EntD is Dimm City’s hedonistic heart: neon, mist, impossible entertainment, and a constant
					trade between pleasure and peril.
				</p>
				<p>Every distraction has a door. Every door has a price.</p>
			</Card>
			<Card title="Tech District" eyebrow="District 04" />
		</div>

		<p class="note">As a link: the whole card is one link, and the title is its text.</p>
		<div class="example" data-example="card-link">
			<Grid columns={2}>
				<Card title="Frequently Asked Questions" eyebrow="FAQ" href="/faq">
					<p>Players, play time, the free Spores, late pledges and shipping: the short answers.</p>
				</Card>
				<Card title="Cyberpunk TTRPG Alternatives" eyebrow="Compare" href="/cyberpunk-alternatives">
					<p>
						Shadowrun, Cyberpunk RED, The Sprawl, Carbon 2185, Interface Zero and Dimm City
						compared.
					</p>
				</Card>
			</Grid>
		</div>

		<p class="note">
			A label of two parts (a post's date and its author): a dot between them where they share a
			line, and none where the label wraps.
		</p>
		<div class="example" data-example="card-label-parts">
			<Grid columns={2}>
				<Card
					title="Spec Tweaks: Personalized Evolution"
					eyebrow={['December\u00a022,\u00a02025', 'By\u00a0Todd\u00a0Ward']}
				/>
				<Card
					title="Gutterpress Alpha"
					eyebrow={['July\u00a031,\u00a02026', 'By\u00a0Todd\u00a0Ward']}
				/>
			</Grid>
		</div>

		<p class="note">With a picture: it runs edge to edge across the top, beside the bar.</p>
		<div class="example" data-example="card-media">
			<Grid columns={2}>
				<Card title={districts[0].name} eyebrow={districts[0].label}>
					{#snippet media()}
						<Media src={districts[0].picture} alt={districts[0].alt} ratio="16/9" />
					{/snippet}
					<p>
						Gravity pulls outward in The Dark, where residents live along the walls and looking up
						means looking across a vast urban gulf.
					</p>
				</Card>
				<Card
					title={districts[1].name}
					eyebrow={districts[1].label}
					href={districts[1].href}
					cta={`Explore ${districts[1].name}`}
				>
					{#snippet media()}
						<Media src={districts[1].picture} alt={districts[1].alt} ratio="16/9" />
					{/snippet}
					<p>
						Dimm City’s breadbasket surrounds the Great Market, while the shifting Burrows below
						carry its more illicit trade.
					</p>
				</Card>
			</Grid>
		</div>

		<p class="note">
			A card with a row to itself is wide, and a wide card has its picture beside its text; a card
			that shares its row keeps the picture on top, however wide the screen. A linked card may close
			with its `cta` words and the mark.
		</p>
		<div class="example" data-example="card-wide">
			<Grid columns={2}>
				<Card
					title={districts[0].name}
					eyebrow={districts[0].label}
					href={districts[0].href}
					cta={`Explore ${districts[0].name}`}
				>
					{#snippet media()}
						<Media src={districts[0].picture} alt={districts[0].alt} ratio="16/9" />
					{/snippet}
					<p>
						Gravity pulls outward in The Dark, where residents live along the walls and looking up
						means looking across a vast urban gulf.
					</p>
				</Card>
			</Grid>
		</div>

		<p class="note">A small picture stands beside the title: a portrait.</p>
		<div class="example" data-example="card-small-media">
			<Grid columns={2}>
				<Card title={districts[0].name} eyebrow={districts[0].label} mediaSize="small">
					{#snippet media()}
						<Media src={districts[0].picture} alt={districts[0].alt} ratio="1/1" />
					{/snippet}
					<p>Residents live along the walls.</p>
				</Card>
				<Card title={districts[1].name} eyebrow={districts[1].label} mediaSize="small">
					{#snippet media()}
						<Media src={districts[1].picture} alt={districts[1].alt} ratio="1/1" />
					{/snippet}
					<p>The Great Market and the Burrows below it.</p>
				</Card>
			</Grid>
		</div>

		<p class="note">
			With a row of buttons: the card is not a link. The grey outlines stand in for the Button
			primitive, which is not in this branch.
		</p>
		<div class="example" data-example="card-actions">
			<Card title="District signals" headingLevel={4}>
				<p>Pharos light · Wall-dwellers · The Gulf</p>
				{#snippet actions()}
					{@render buttons(['Open the Spore', 'Download PDF'])}
				{/snippet}
			</Card>
		</div>

		<p class="note">
			One line of a short list (<code>row</code>): a title and its button. The button stands close
			under the title in a card narrower than 26rem, and beside it from there.
		</p>
		<div class="example" data-example="card-row">
			<Grid columns={2} gap="md">
				{#each tiers as tier (tier.name)}
					<Card title={tier.name} row>
						{#snippet actions()}
							{@render buttons([`Pledge ${tier.price}`])}
						{/snippet}
					</Card>
				{/each}
			</Grid>
		</div>
	</section>

	<section class="section" id="grid">
		<h2 class="heading">Grid</h2>

		<p class="note">
			Three cards. The cards of a row are one height, and their buttons sit at the bottom.
		</p>
		<div class="example" data-example="grid-3">
			<Grid columns={3}>
				{#each spores as spore (spore.name)}
					<Card title={spore.name} eyebrow="Free Spore">
						<p>{spore.text}</p>
						{#snippet actions()}
							{@render buttons(['Open the Spore', 'Download PDF'])}
						{/snippet}
					</Card>
				{/each}
			</Grid>
		</div>

		<p class="note">
			Five cards, <code>columns="auto"</code>. No card sits alone beside an empty space: the first
			row has fewer cards, and they share its width.
		</p>
		<div class="example" data-example="grid-5">
			<Grid>
				{#each districts as district (district.id)}
					<Card title={district.name} eyebrow={district.label} href={district.href}>
						{#snippet media()}
							<Media src={district.picture} alt={district.alt} ratio="16/9" />
						{/snippet}
						<p>{district.tagline}</p>
					</Card>
				{/each}
			</Grid>
		</div>

		<p class="note">Five cards in two columns.</p>
		<div class="example" data-example="grid-5-two">
			<Grid columns={2}>
				{#each districts as district (district.id)}
					<Card title={district.name} eyebrow={district.label} href={district.href}>
						<p>{district.tagline}</p>
					</Card>
				{/each}
			</Grid>
		</div>

		<p class="note">
			Four cards that open with a label, a name and a slogan (<code>tagline</code>), in a
			<code>roomy</code> grid: two across only from 54rem, where each of those lines keeps to one line,
			so that the prices of a row are level. Below that, one to a row.
		</p>
		<div class="example" data-example="grid-roomy">
			<Grid columns={2} roomy>
				{#each tiers as tier (tier.name)}
					<Card title={tier.name} eyebrow={tier.format} tagline={tier.slogan}>
						<Facts items={[{ term: 'Price', value: tier.price }]} />
					</Card>
				{/each}
			</Grid>
		</div>

		<p class="note">Six cards, with the smaller gap.</p>
		<div class="example" data-example="grid-6">
			<Grid columns={3} gap="md">
				{#each pages as item (item.href)}
					<Card title={item.title} eyebrow={item.label} href={item.href}>
						<p>{item.text}</p>
					</Card>
				{/each}
			</Grid>
		</div>

		<p class="note">One column.</p>
		<div class="example" data-example="grid-1">
			<Grid columns={1}>
				<Card title="Run a Spore" eyebrow="For the Dream Master" href="/start-here">
					<p>A short Dream Master preparation guide for running a free Dimm City district Spore.</p>
				</Card>
				<Card title="D&D Alternatives" eyebrow="Compare" href="/dnd-alternatives">
					<p>
						Tactical fantasy, story-first games, cyberpunk, horror and heists, and what carries over
						from D&D.
					</p>
				</Card>
			</Grid>
		</div>
	</section>

	<section class="section" id="facts">
		<h2 class="heading">Facts</h2>

		<p class="note">The sentence, then the facts.</p>
		<div class="example" data-example="facts-summary">
			<Facts items={facts} summary={factsSentence} />
		</div>

		<p class="note">The facts alone.</p>
		<div class="example" data-example="facts-alone">
			<Facts items={facts} />
		</div>

		<p class="note">A longer list with long values: the press fact sheet.</p>
		<div class="example" data-example="facts-sheet">
			<Facts items={factSheet} />
		</div>
	</section>

	<section class="section" id="media">
		<h2 class="heading">Media</h2>

		<p class="note">The three shapes, each with a caption. The first loads with priority.</p>
		<div class="example" data-example="media">
			<Grid columns={3}>
				<Media
					src={districts[0].picture}
					alt={districts[0].alt}
					ratio="16/9"
					caption="16/9: The Dark"
					priority
				/>
				<Media
					src={districts[3].picture}
					alt={districts[3].alt}
					ratio="4/3"
					caption="4/3: Tech District"
				/>
				<Media
					src={districts[1].picture}
					alt={districts[1].alt}
					ratio="1/1"
					caption="1/1: Market District"
				/>
			</Grid>
		</div>

		<p class="note">Without a caption.</p>
		<div class="example" data-example="media-plain">
			<Grid columns={2}>
				<Media src={districts[2].picture} alt={districts[2].alt} ratio="16/9" />
				<Media src={districts[4].picture} alt={districts[4].alt} ratio="16/9" />
			</Grid>
		</div>
	</section>

	<section class="section" id="tag">
		<h2 class="heading">Tag</h2>

		<p class="note">
			A tag that is not a link is a label; one with <code>href</code> is a chip. A row of labels is a
			plain line of text: a dot stands between two labels on one line, and none where the row wraps. A
			row of chips is the page's own flex row, with 8px between the chips.
		</p>
		<div class="example" data-example="tags">
			{#each tags as tag (tag)}
				<Tag>{tag}</Tag>
			{/each}
		</div>
		<div class="example tags" data-example="tag-links">
			{#each tags as tag (tag)}
				<Tag href="#tag">{tag}</Tag>
			{/each}
		</div>
	</section>
</main>

<style>
	.page {
		/* The website's tokens (tokens.css at 53699dc) for the fixtures and this page's layout,
		   which the library does not hold */
		--dc-gap-section: 3.5rem;
		--dc-border-width-thin: 1px;
		--dc-type-tag: 500 0.6875rem / 1 var(--dc-font-label);
		--dc-tag-tracking: 0.1em;
		--dc-tag-case: uppercase;
		--dc-tag-text: var(--dc-text-label);
		--dc-tag-border: 1px solid var(--dc-text-label);
		--dc-tag-padding: 6px 10px;
		--dc-facts-cell-min: 7rem;

		max-width: var(--dc-frame-max);
		margin-inline: auto;
		padding: var(--dc-space-2xl) var(--dc-frame-gutter) var(--dc-space-4xl);
		background: var(--dc-surface-page);
	}

	.label {
		margin: 0 0 var(--dc-space-md);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		color: var(--dc-text-label);
	}

	.title,
	.heading {
		margin: 0;
		letter-spacing: var(--dc-type-heading-tracking);
		word-spacing: var(--dc-type-heading-word-spacing);
		text-transform: var(--dc-type-heading-case);
		text-shadow: none;
		text-wrap: balance;
	}

	.title {
		font: var(--dc-type-title);
		color: var(--dc-text-title);
	}

	.heading {
		font: var(--dc-type-heading);
		color: var(--dc-text-heading);
	}

	.intro {
		max-width: var(--dc-measure);
		margin: var(--dc-space-md) 0 0;
		font: var(--dc-type-lead);
		color: var(--dc-text-body);
	}

	.section {
		margin-top: var(--dc-gap-section);
	}

	.note {
		max-width: var(--dc-measure);
		margin: var(--dc-space-xl) 0 0;
		font: var(--dc-type-small);
		color: var(--dc-text-muted);
	}

	.heading + .note {
		margin-top: var(--dc-space-md);
	}

	.note code {
		padding: 0;
		background: none;
		font: var(--dc-type-small);
		color: var(--dc-text-strong);
	}

	.example {
		margin-top: var(--dc-space-lg);
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-sm);
	}

	.stand-in-row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-md);
	}

	.stand-in-button {
		display: inline-flex;
		align-items: center;
		min-height: var(--dc-button-height);
		padding-inline: var(--dc-button-padding-inline);
		border-width: var(--dc-border-width-thin);
		border-style: dashed;
		border-color: var(--dc-border-strong);
		font: var(--dc-type-button);
		letter-spacing: var(--dc-button-tracking);
		text-transform: var(--dc-button-text-case);
		color: var(--dc-text-muted);
	}
</style>
