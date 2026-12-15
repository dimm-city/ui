<script lang="ts">
	/*
	 * Reading: a long text in a panel. Its opening, a heading, a list, a link in a line, and a
	 * table wider than a phone, which scrolls in its own box.
	 */
	import Panel from '#lib/game/Panel.svelte';
	import Reading from '#lib/game/Reading.svelte';
</script>

<div class="spec" id="reading">
	<Panel title="Reading">
		<Reading>
			<p>
				The Burrows run under the Market District, a city of tunnels the Sporos dug before the
				towers rose.
			</p>
			<p>
				Long text in a screen is a <strong>Reading</strong>: the body face at the measure, with
				<a href="#reading">a link in a line</a>.
			</p>
			<blockquote>
				<p>"We dig down so the towers have something to stand on." A Rootwarden's saying.</p>
			</blockquote>
			<h3>What lives there</h3>
			<ul>
				<li>Fungal gardens that feed half the district</li>
				<li>The Rootwardens, who keep the old ways open</li>
			</ul>
			<div data-dc-focus="scroll">
				<div data-dc-scroll role="region" aria-label="Table: Tunnel, Depth, Held by, Notes">
					<table>
						<thead>
							<tr><th>Tunnel</th><th>Depth</th><th>Held by</th><th>Notes</th></tr>
						</thead>
						<tbody>
							<tr>
								<th>Sporewalk</th><td>12 m</td><td>Rootwardens</td><td>Lit by glowcaps</td>
							</tr>
							<tr>
								<th>The Drain</th><td>40 m</td><td>No one</td><td>Floods at the turn</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
		</Reading>
	</Panel>
</div>
