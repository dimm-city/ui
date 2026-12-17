<script lang="ts">
	/*
	 * The focus mark's three opt-in layout rules (design.md §3.4), each live: a scrolled menu that keeps a
	 * focused item clear of its edges (data-dc-focus-room), a toolbar that ends in a rule
	 * (data-dc-focus-bar), and a canvas or picture whose marks take a backing line
	 * (data-dc-focus-backing). The page writes no focus rule of its own. The look comes from the
	 * address: ?theme=paper, neon, print or system (the default), or brand for none.
	 */
	import '#lib/core/focus.css';
	import { page } from '$app/state';
	import { onMount } from 'svelte';

	const themes = ['paper', 'neon', 'print', 'system'] as const;
	const theme = $derived.by(() => {
		const asked = typeof window !== 'undefined' ? page.url.searchParams.get('theme') : null;
		if (asked === 'brand') return undefined;
		return themes.find((t) => t === asked) ?? 'system';
	});

	const items = Array.from({ length: 14 }, (_, i) => `Menu item ${i + 1}`);
	const tools = ['Pen', 'Eraser', 'Select', 'Text', 'Colour', 'Pan', 'Undo', 'Redo', 'Clear'];

	let canvas: HTMLCanvasElement;
	onMount(() => {
		// Strokes in the focus colours and the page colours, so no mark can sit on a plain ground
		const ctx = canvas.getContext('2d')!;
		const colours = ['#ffd700', '#1f1f2e', '#0b3d91', '#00e5ff', '#f4ecd8', '#6b21a8', '#888888'];
		colours.forEach((c, i) => {
			ctx.fillStyle = c;
			ctx.fillRect(0, i * (canvas.height / colours.length), canvas.width, canvas.height);
		});
		ctx.lineWidth = 6;
		for (let i = 0; i < 24; i++) {
			ctx.strokeStyle = colours[i % colours.length];
			ctx.beginPath();
			ctx.moveTo(0, (i * 13) % canvas.height);
			ctx.lineTo(canvas.width, (i * 29) % canvas.height);
			ctx.stroke();
		}
	});
</script>

<svelte:head>
	<title>Focus room, bar and backing line</title>
</svelte:head>

<main class="ref" data-dc-theme={theme}>
	<div class="ref-frame">
		<h1>Focus room, bar and backing line</h1>
		<p class="ref-lead">
			Look: {theme ?? 'brand'}. Tab through each; the marks are never cut or lost.
		</p>

		<section aria-labelledby="menu-heading">
			<h2 id="menu-heading">A scrolled menu: <code>data-dc-focus-room</code></h2>
			<div class="menu" data-testid="menu" data-dc-focus-room role="group" aria-label="Menu">
				{#each items as item (item)}
					<button type="button" class="item" data-dc-focus>{item}</button>
				{/each}
				<div class="field" data-dc-focus="within">
					<input aria-label="Name" value="A field" />
				</div>
				<button type="button" class="item" data-dc-focus>Last item</button>
			</div>
		</section>

		<section aria-labelledby="bar-heading">
			<h2 id="bar-heading">A toolbar ending in a rule: <code>data-dc-focus-bar</code></h2>
			<div class="bar" data-testid="bar" data-dc-focus-bar role="toolbar" aria-label="Tools">
				<div class="row">
					{#each tools.slice(0, 5) as tool (tool)}
						<button type="button" class="tool" data-dc-focus>{tool}</button>
					{/each}
				</div>
				<div class="row row--fill">
					{#each tools.slice(5) as tool (tool)}
						<button type="button" class="tool" data-dc-focus>{tool}</button>
					{/each}
				</div>
			</div>
			<div class="under" aria-hidden="true"></div>
		</section>

		<section aria-labelledby="back-heading">
			<h2 id="back-heading">Over art: <code>data-dc-focus-backing</code></h2>
			<div class="art-wrap">
				<div class="art" data-testid="art" data-dc-focus="within" data-dc-focus-backing>
					<canvas bind:this={canvas} width="320" height="140" aria-hidden="true"></canvas>
					<textarea class="art__field" aria-label="Canvas keyboard field"></textarea>
				</div>
			</div>
			<p class="ref-lead">A picture with a button over it:</p>
			<div class="art-wrap">
				<button
					type="button"
					class="pic"
					data-testid="pic"
					aria-label="Open the picture"
					data-dc-focus
					data-dc-focus-backing
				></button>
			</div>
		</section>
	</div>
</main>

<style>
	.ref {
		min-height: 100vh;
		background: var(--dc-surface-page);
		color: var(--dc-text-body);
		font: var(--dc-type-body);
	}

	.ref-frame {
		max-width: 40rem;
		margin-inline: auto;
		padding: var(--dc-space-2xl) var(--dc-frame-gutter) var(--dc-space-4xl);
	}

	h1,
	h2 {
		margin: var(--dc-space-xl) 0 var(--dc-space-md);
		color: var(--dc-text-heading);
		font: var(--dc-type-heading);
	}

	.ref-lead {
		margin: var(--dc-space-md) 0;
	}

	/* A scroller shorter than its content, with the panel's own line round it */
	.menu {
		display: flex;
		flex-direction: column;
		gap: var(--dc-space-sm);
		max-block-size: 11rem;
		overflow-y: auto;
		padding-inline: var(--dc-space-md);
		border: 1px solid var(--dc-border);
	}

	.item,
	.tool {
		flex: none;
		min-block-size: var(--dc-target-min);
		padding-inline: var(--dc-space-md);
		border: 1px solid var(--dc-border);
		background: var(--dc-surface-raised);
		color: var(--dc-text-body);
		font: inherit;
		text-align: start;
	}

	.field input {
		inline-size: 100%;
		min-block-size: var(--dc-target-min);
		padding-inline: var(--dc-space-md);
		border: 1px solid var(--dc-border);
		background: var(--dc-surface-raised);
		color: var(--dc-text-body);
		font: inherit;
	}

	/* The bar ends in a rule; its rows carry no fill (the bar does) */
	.bar {
		display: flex;
		flex-direction: column;
		padding-inline: var(--dc-space-md);
		border-block-end: 1px solid var(--dc-border);
		background: var(--dc-surface-raised);
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-sm);
	}

	.row--fill {
		margin-block-start: var(--dc-space-sm);
	}

	.tool {
		text-align: center;
	}

	.under {
		block-size: 4rem;
		background: repeating-linear-gradient(45deg, #ffd700 0 8px, #0b3d91 8px 16px);
	}

	/* Art all round the marks, so they sit on it as they would on a drawing */
	.art-wrap {
		padding: var(--dc-space-lg);
		background: repeating-linear-gradient(
			135deg,
			#ffd700 0 10px,
			#0b3d91 10px 20px,
			#00e5ff 20px 30px
		);
	}

	.art {
		inline-size: 20rem;
		max-inline-size: 100%;
		line-height: 0;
	}

	.art canvas {
		inline-size: 100%;
		block-size: auto;
	}

	.art__field {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
		opacity: 0;
		resize: none;
	}

	.pic {
		display: block;
		inline-size: 20rem;
		max-inline-size: 100%;
		block-size: 7rem;
		border: 0;
		background: #888;
	}
</style>
