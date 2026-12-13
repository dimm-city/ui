<!--
@component
AmbientBackground: a still scan grid and a slow drift of glowing motes, behind a game's screens.
From the Solo RPG's NeuralBackground.

The motes are the screen's one ambient loop: each lives one `--dcg-dur-ambient` cycle, fading
in and out, in the colours `--dcg-ambient-1` and `--dcg-ambient-2`. The loop pauses while a
dialog or an overlay covers the page (a `:modal` element, or one with `aria-modal="true"`),
while the tab is hidden, under reduced motion (then only the grid shows), and in forced colours
(where nothing is drawn). It fills its
positioned parent; `--dcg-z-ambient` sets its layer. Decorative: hidden from assistive
technology, and not drawn in forced colours.
-->
<script lang="ts">
	import {
		createMote,
		moteAlpha,
		parseTime,
		shouldAnimate,
		stepMote,
		type Mote
	} from '../internal/ambient-motes.js';

	/** A soft disc, in px, that stands in for a blurred glow */
	const SPRITE = 32;
	const COVERS = ':modal, [aria-modal="true"]';

	/** The colour a custom property resolves to, as r, g, b */
	function rgbOf(host: HTMLElement, property: string): string {
		const probe = document.createElement('span');
		probe.style.color = `var(${property})`;
		host.appendChild(probe);
		const color = getComputedStyle(probe).color;
		probe.remove();
		const parts = color.match(/[\d.]+/g) ?? ['0', '0', '0'];
		return parts.slice(0, 3).join(', ');
	}

	/** One radial-gradient disc per colour, drawn once */
	function makeSprites(colors: string[]) {
		return colors.map((rgb) => {
			const sprite = document.createElement('canvas');
			sprite.width = sprite.height = SPRITE;
			const g = sprite.getContext('2d')!;
			const r = SPRITE / 2;
			const gradient = g.createRadialGradient(r, r, 0, r, r, r);
			gradient.addColorStop(0, `rgba(${rgb}, 1)`);
			gradient.addColorStop(0.25, `rgba(${rgb}, 0.6)`);
			gradient.addColorStop(1, `rgba(${rgb}, 0)`);
			g.fillStyle = gradient;
			g.fillRect(0, 0, SPRITE, SPRITE);
			return sprite;
		});
	}

	function motes(canvas: HTMLCanvasElement) {
		const ctx = canvas.getContext('2d');
		// No 2D canvas (tests, old browsers): the grid alone is fine
		if (!ctx || typeof ctx.drawImage !== 'function') return;
		const host = canvas.parentElement!;
		let sprites: HTMLCanvasElement[];
		try {
			sprites = makeSprites([rgbOf(host, '--dcg-ambient-1'), rgbOf(host, '--dcg-ambient-2')]);
		} catch {
			return;
		}
		const life = parseTime(getComputedStyle(host).getPropertyValue('--dcg-dur-ambient'), 8000);
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
		const forced = window.matchMedia('(forced-colors: active)');
		const field: Mote[] = [];
		let width = 0;
		let height = 0;
		let raf = 0;
		let last = 0;
		let running = false;

		function resize() {
			width = canvas.width = canvas.offsetWidth;
			height = canvas.height = canvas.offsetHeight;
			const target = width < 768 ? 16 : 36;
			field.length = Math.min(field.length, target);
			while (field.length < target) field.push(createMote(width, height, life));
		}

		function draw() {
			ctx!.clearRect(0, 0, width, height);
			for (const mote of field) {
				const r = mote.size * 3;
				ctx!.globalAlpha = moteAlpha(mote, life);
				ctx!.drawImage(sprites[mote.hue], mote.x - r, mote.y - r, r * 2, r * 2);
			}
			ctx!.globalAlpha = 1;
		}

		function frame(now: number) {
			// Cap the step, so a stalled frame does not make the field jump
			const dt = Math.min(now - last, 50);
			last = now;
			for (let i = 0; i < field.length; i++) {
				if (!stepMote(field[i], dt, width, height, life)) {
					field[i] = { ...createMote(width, height, life), age: 0 };
				}
			}
			draw();
			raf = requestAnimationFrame(frame);
		}

		/** Start or stop the loop to match what the visitor can see */
		function sync() {
			const run = shouldAnimate({
				hidden: document.hidden,
				reducedMotion: reduce.matches,
				forcedColors: forced.matches,
				covered: document.querySelector(COVERS) !== null
			});
			canvas.dataset.running = String(run);
			if (run && !running) {
				running = true;
				last = performance.now();
				raf = requestAnimationFrame(frame);
			} else if (!run && running) {
				running = false;
				cancelAnimationFrame(raf);
				if (reduce.matches) ctx!.clearRect(0, 0, width, height);
			}
		}

		// Dialogs open and close anywhere in the page: check again once per batch of changes
		let queued = false;
		const observer = new MutationObserver(() => {
			if (queued) return;
			queued = true;
			queueMicrotask(() => {
				queued = false;
				sync();
			});
		});
		observer.observe(document.body, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ['aria-modal', 'open']
		});
		const resizer = new ResizeObserver(() => {
			resize();
			if (!running && !reduce.matches) draw();
		});
		resizer.observe(canvas);
		document.addEventListener('visibilitychange', sync);
		reduce.addEventListener('change', sync);
		forced.addEventListener('change', sync);
		resize();
		sync();

		return () => {
			running = false;
			cancelAnimationFrame(raf);
			observer.disconnect();
			resizer.disconnect();
			document.removeEventListener('visibilitychange', sync);
			reduce.removeEventListener('change', sync);
			forced.removeEventListener('change', sync);
		};
	}
</script>

<div class="dcg-ambient" aria-hidden="true">
	<div class="dcg-ambient__grid"></div>
	<canvas class="dcg-ambient__motes" {@attach motes}></canvas>
</div>

<style>
	.dcg-ambient {
		position: absolute;
		inset: 0;
		z-index: var(--dcg-z-ambient);
		pointer-events: none;
	}

	.dcg-ambient__motes {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	/* A still grid: the motes are the screen's one ambient loop */
	.dcg-ambient__grid {
		position: absolute;
		inset: 0;
		background-image:
			linear-gradient(0deg, var(--dcg-ambient-grid-line) 1px, transparent 1px),
			linear-gradient(90deg, var(--dcg-ambient-grid-line) 1px, transparent 1px);
		background-size: 40px 40px;
		opacity: 0.4;
	}

	/* Decorative art behind text: where the visitor's own colours replace the site's, text sits on
	   Canvas, never on the motes behind a backplate */
	@media (forced-colors: active) {
		.dcg-ambient {
			display: none;
		}
	}

	@media (max-width: 768px) {
		.dcg-ambient__grid {
			background-size: 30px 30px;
		}
	}

	@media (max-width: 450px) {
		.dcg-ambient__grid {
			background-size: 25px 25px;
		}
	}
</style>
