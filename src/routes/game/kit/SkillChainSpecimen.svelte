<script lang="ts">
	/*
	 * SkillChain: a learning path, the specialty's band and silhouette over the numbered chain of
	 * its skills, then the skill cards.
	 */
	import SkillChain from '#lib/game/SkillChain.svelte';
	import Skill from '#lib/game/Skill.svelte';
	import Ability from '#lib/game/Ability.svelte';
</script>

<div class="spec" id="skill-chain">
	<p class="spec__note">
		A learning path: the specialty's band and silhouette, the numbered chain of its skills, then the
		skill cards under the shell (`skills`), as the book sets them.
	</p>

	<div class="spec__row">
		<div data-dc-specialty="augmerc">
			<SkillChain
				title="Example Path"
				code="AUG1"
				intro="Fair fights are for nice mercs who lose."
				steps={['Dirty Work', 'Hard Cover', 'Overclock']}
			>
				<p>Dirty Work: once per round, outside your turn, you exploit a target in reach.</p>
				{#snippet skills()}
					<Skill title="Dirty Work" tier="AUG1.1" flavor="See an opening, ya take it.">
						<Ability cost={1}>Snag their balance: the target is off guard.</Ability>
					</Skill>
				{/snippet}
			</SkillChain>
		</div>

		<div data-dc-specialty="gutterdruid">
			<SkillChain
				title="Beastmode"
				code="GDR1"
				intro="Some adapt and overcome."
				steps={['Feralmorph', 'Environmental Assimilation', 'Adaptive Mutation']}
			>
				<p>Feralmorph: you drop into a shape that hides in cracks or hunts the street.</p>
			</SkillChain>
		</div>

		<div data-dc-specialty="technosorcerer">
			<SkillChain
				title="Code and Candle"
				code="TCS1"
				intro="The ritual is the program."
				steps={['Compile Sigil', 'Run Hex']}
			>
				<p>Compile Sigil: write a short ritual and hold it ready until you speak it.</p>
			</SkillChain>
		</div>

		<SkillChain
			title="No specialty"
			code="XX-1"
			intro="Without a specialty the shell is a rectangle and the band the book's bar."
			steps={['First skill', 'Second skill']}
		>
			<p>The skill cards go here.</p>
		</SkillChain>

		<SkillChain title="Band alone" />
	</div>
</div>

<style>
	.spec {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-lg);
	}

	.spec__note {
		max-inline-size: var(--dc-measure);
		margin: 0;
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
	}

	.spec__row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		gap: var(--dc-space-lg);
		padding-inline-end: var(--dc-space-sm);
	}

	.spec__row > * {
		min-inline-size: 0;
	}

	.spec p {
		margin: 0;
		color: var(--dc-text-body);
		font: var(--dc-type-small);
		overflow-wrap: break-word;
	}
</style>
