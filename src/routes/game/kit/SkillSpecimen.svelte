<script lang="ts">
	/*
	 * Skill, Ability, RollTheDie: a skill card, a tab over a body in the specialty's colours and
	 * cuts, with no specialty and with each of the ten.
	 */
	import Skill from '#lib/game/Skill.svelte';
	import Ability from '#lib/game/Ability.svelte';
	import RollTheDie from '#lib/game/RollTheDie.svelte';
</script>

<div class="spec" id="skill">
	<p class="spec__note">
		A tab over a body, in the specialty's colours and cuts. The first card has no specialty; the
		rest are the ten, set with <code>data-dc-specialty</code>.
	</p>

	<div class="spec__row">
		<Skill
			level={3}
			title="Dirty Work"
			tier="Tier 1"
			flavor="Fair fights are for nice mercs who lose."
			kicker="Nobody keeps score in an alley."
		>
			<p>Once per round, outside your turn, you exploit a target in reach:</p>
			<Ability cost={0} kind="free">
				<em>Off-Hand Insurance:</em> Slip in a hidden strike that deals 1 damage.
			</Ability>
			<Ability cost={1}>
				<em>Street Tricks:</em> Snag their balance. Gain Lucidity on your next roll against the target.
			</Ability>
			<Ability cost="VAR" kind="variable">
				<em>Break the Read:</em>
				<RollTheDie>ROLL THE DIE!</RollTheDie> On a hit the target is Dazed; extend it for 1 AP per round.
			</Ability>
		</Skill>

		<Skill
			level={3}
			title="Dirty Work"
			tier="Tier 1"
			flavor="Fair fights are for nice mercs who lose."
			kicker="Nobody keeps score in an alley."
			data-dc-specialty="augmerc"
		>
			<p>Once per round, outside your turn, you exploit a target in reach:</p>
			<Ability cost={0} kind="free">
				<em>Off-Hand Insurance:</em> Slip in a hidden strike that deals 1 damage.
			</Ability>
			<Ability cost={1}>
				<em>Street Tricks:</em> Snag their balance. Gain Lucidity on your next roll against the target.
			</Ability>
			<Ability cost="VAR" kind="variable">
				<em>Break the Read:</em>
				<RollTheDie>ROLL THE DIE!</RollTheDie> On a hit the target is Dazed; extend it for 1 AP per round.
			</Ability>
		</Skill>

		<Skill
			level={3}
			title="Borrowed Mercy"
			tier="Tier 2"
			flavor="For a moment, suffering looks elsewhere."
			data-dc-specialty="proxy"
		>
			<Ability cost={2}>
				You invoke your devotion. You and all nearby allies immediately heal 2 HP.
			</Ability>
			<Ability cost="3–X" kind="variable">
				You may commit more of yourself to the cause. For each AP, increase the healing by +1 HP.
			</Ability>
		</Skill>

		<Skill
			level={3}
			title="Gut Sense"
			tier="Tier 1"
			flavor="The alley stinks wrong. The silence is too wide."
			data-dc-specialty="streetwarden"
		>
			<Ability cost={0} kind="free">
				When you enter a new location you may ask the Dream Master one question. The DM gives you
				one true insight about the area.
			</Ability>
		</Skill>

		<Skill
			level={3}
			title="Feralmorph"
			tier="Tier 1"
			flavor="You drop into a shape that hides in cracks or hunts the street."
			data-dc-specialty="gutterdruid"
		>
			<Ability cost={2}>
				Your body rewrites into a natural form, flesh, bone, and instinct taking over.
			</Ability>
		</Skill>

		<Skill
			level={3}
			title="Steel Says No"
			tier="Tier 1"
			flavor="Two blades. One argument."
			data-dc-specialty="dualist"
		>
			<Ability cost={0} kind="free">
				When an enemy in reach rolls a hard choice or worse on a basic attack, knock it off line. On
				a Failure or worse, <RollTheDie>ROLL THE DIE!</RollTheDie> and make a basic attack.
			</Ability>
			<Ability cost={2}>
				<em>Bullet to Blood:</em> Slip a ranged shot as it screams past, surge forward, and make a basic
				attack.
			</Ability>
		</Skill>

		<Skill
			level={3}
			title="Take Control"
			tier="Tier 1"
			flavor="Life is flexible."
			data-dc-specialty="cybersurgeon"
		>
			<Ability cost={1}>
				Overpower one target in reach and place them in a painful hold. A controlled target cannot
				react out of turn.
			</Ability>
			<Ability cost={4}>
				<em>Applied Leverage:</em> Each round you sustain control, disable one limb or pry one item free.
			</Ability>
			<Ability cost={3}>
				<em>Lights Out:</em> The target goes unconscious at the end of your turn.
			</Ability>
		</Skill>

		<Skill
			level={3}
			title="Push the Fail"
			tier="Tier 1"
			flavor="Slip past locks, firewalls, and people."
			data-dc-specialty="wirephreak"
		>
			<Ability cost={2}>A Failure becomes a Hard Choice.</Ability>
			<Ability cost={1} kind="reduced">
				<em>Salvage the Choice:</em> A Hard Choice becomes a Success.
			</Ability>
			<Ability cost={4} kind="increased">
				<em>Drag It Up:</em> A Catastrophe becomes a Hard Choice.
			</Ability>
		</Skill>

		<Skill
			level={3}
			title="Make It Legend"
			tier="Tier 3"
			flavor="The razor's edge between magic and technology."
			kicker="One is no different than the other."
			data-dc-specialty="technosorcerer"
		>
			<Ability cost={3} kind="special">A Success becomes a Triumph.</Ability>
		</Skill>

		<Skill
			level={3}
			title="Full Send"
			tier="Tier 1"
			flavor="Secrets are currency."
			data-dc-specialty="etherlock"
		>
			<Ability cost={0} kind="free">
				Throw everything into a reckless attack. Describe the chaos and <RollTheDie>
					ROLL THE DIE!
				</RollTheDie>
			</Ability>
			<Ability cost={2}>
				<em>All Gas, No Brakes:</em> Two basic attacks against one target. If either roll is a 1, both
				fail.
			</Ability>
		</Skill>

		<Skill
			level={3}
			title="Scavenged Know-How"
			tier="Tier 1"
			flavor="Master of none. Useful to everyone."
			data-dc-specialty="generalist"
		>
			<Ability cost={1}>
				Borrow one skill from any specialty's first tier until the end of the scene.
			</Ability>
		</Skill>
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
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		gap: var(--dc-space-xl) var(--dc-space-lg);
		padding-inline-end: var(--dc-space-sm);
	}

	.spec__row > :global(*) {
		min-inline-size: 0;
		align-self: start;
	}
</style>
