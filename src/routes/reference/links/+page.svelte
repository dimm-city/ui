<script lang="ts">
	// Links as the website uses them, for the focus review: a nav bar, a footer link list, a menu,
	// and a link in running text. The page writes no focus rule of its own: every mark comes from
	// focus.css's base rule for links.
	import '#lib/core/focus.css';
</script>

<main class="links">
	<nav class="links__bar" aria-label="Demo bar">
		<a href="#world">World</a>
		<a href="#play">Play</a>
		<a href="#shop">Shop</a>
		<a href="#lore">Lore</a>
	</nav>

	<section class="links__prose">
		<h1 class="links__title">Links in running text</h1>
		<p>
			The Field Guide covers the five districts. Backers can read <a href="#updates">
				the latest backer updates and the late pledge schedule
			</a> before the store opens, and the short answers sit in the FAQ.
		</p>
	</section>

	<section class="links__menu" aria-label="Demo menu">
		<a href="#account">Account</a>
		<a href="#orders">Orders</a>
		<a href="#sign-out">Sign out</a>
	</section>

	<footer class="links__footer">
		<div>
			<h2 class="links__head">Dimm City</h2>
			<ul>
				<li><a href="#about">About</a></li>
				<li><a href="#press">Press kit</a></li>
				<li><a href="#contact">Contact</a></li>
			</ul>
		</div>
		<div>
			<h2 class="links__head">Legal</h2>
			<ul>
				<li><a href="#privacy">Privacy</a></li>
				<li><a href="#terms">Terms of service</a></li>
				<li><a href="#cookies">Cookies</a></li>
			</ul>
		</div>
	</footer>
</main>

<style>
	.links {
		display: grid;
		gap: var(--dc-space-xl);
		max-inline-size: 60rem;
		margin-inline: auto;
		padding: var(--dc-space-lg);
		color: var(--dc-text-body);
		font: var(--dc-type-body);
	}

	.links a {
		color: var(--dc-link);
		text-underline-offset: var(--dc-link-underline-offset);
	}

	.links__bar,
	.links__menu {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-lg);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: uppercase;
	}

	.links__bar a,
	.links__menu a {
		text-decoration: none;
	}

	.links__menu {
		flex-direction: column;
		align-items: start;
		gap: var(--dc-space-sm);
	}

	.links__prose {
		max-inline-size: var(--dc-measure);
	}

	.links__title,
	.links__head {
		margin: 0 0 var(--dc-space-sm);
		color: var(--dc-text-heading);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: uppercase;
	}

	.links__footer {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-xl);
		padding-block-start: var(--dc-space-lg);
		border-block-start: var(--dc-border-thin) solid var(--dc-border-subtle);
	}

	.links__footer ul {
		display: grid;
		gap: var(--dc-space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
	}
</style>
