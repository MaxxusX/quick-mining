import { BlockPermutation } from "@minecraft/server";
import { ItemStack } from "cicada-lib/item/stack.js";
import { Constructor } from "cicada-lib/mixin.js";
import { BlockProperties } from "../block-properties.js";
import {
	LootTable,
	LootCondition,
	LootEntry,
	LootPool,
	randomIntInClosedInterval,
} from "../loot-table.js";
import { PlayerPrefs } from "../player-prefs.js";

/**
 * Interface for objects that has a concrete implementation of {@link BlockProperties.prototype.isToolSuitable}.
 */
export interface IIsToolSuitable {
	isToolSuitable(perm: BlockPermutation, tool: ItemStack, prefs: PlayerPrefs): boolean;
}

/**
 * Mixin for blocks that should be considered equivalent ignoring a certain block state.
 * This mixin overrides `isEquivalentTo`.
 */
/* #__NO_SIDE_EFFECTS__ */
export function IgnoringState<T extends Constructor<BlockProperties>>(base: T, state: string) {
	abstract class IgnoringState extends base {
		/* #__NO_SIDE_EFFECTS__ */
		public override isEquivalentTo(pa: BlockPermutation, pb: BlockPermutation): boolean {
			if (pa.type.id !== pb.type.id) return false;

			for (const [key, value] of pa.states) {
				if (key === state) continue;
				if (pb.getState(key) !== value) return false;
			}

			return true;
		}
	}

	return IgnoringState;
}

/**
 * Mixin for blocks that should be considered equivalent ignoring any block states.
 * This mixin overrides `isEquivalentTo`.
 */
/* #__NO_SIDE_EFFECTS__ */
export function IgnoringAllStates<T extends Constructor<BlockProperties>>(base: T) {
	abstract class IgnoringAllStates extends base {
		/* #__NO_SIDE_EFFECTS__ */
		public override isEquivalentTo(pa: BlockPermutation, pb: BlockPermutation): boolean {
			return pa.type.id === pb.type.id;
		}
	}

	return IgnoringAllStates;
}

/**
 * Mixin for blocks requiring a silk-touch tool to quick-mine.
 */
/* #__NO_SIDE_EFFECTS__ */
export function SilkTouchForQuickMining<T extends Constructor<BlockProperties & IIsToolSuitable>>(
	base: T
) {
	abstract class SilkTouchForQuickMining extends base {
		/* #__NO_SIDE_EFFECTS__ */
		public override isToolSuitable(perm: BlockPermutation, tool: ItemStack, prefs: PlayerPrefs) {
			return tool.enchantments.has("silk_touch") && super.isToolSuitable(perm, tool, prefs)
		}
	}

	return SilkTouchForQuickMining;
}

/**
 * Mixin for blocks that drop something other than the mined blocks themselves.
 */
/* #__NO_SIDE_EFFECTS__ */
export function Drops<T extends Constructor<BlockProperties>>(base: T, loot: LootPool | ItemStack) {
	abstract class Drops extends base {
		readonly #loots = new LootTable().always([
			loot instanceof LootPool ? loot : new LootPool().entry(loot),
		]);

		/* #__NO_SIDE_EFFECTS__ */
		public override lootTable(): LootTable {
			return this.#loots;
		}
	}

	return Drops;
}

/**
 * Mixin for blocks requiring a silk-touch tool to drop itself, and drop nothing otherwise.
 */
/* #__NO_SIDE_EFFECTS__ */
export function SilkTouchForDrop<T extends Constructor<BlockProperties>>(base: T) {
	return Fragile(base, new LootPool());
}

/**
 * Combination of `SilkTouchForQuickMining` and `SilkTouchForDrop`.
 */
/* #__NO_SIDE_EFFECTS__ */
export function SilkTouchRequired<T extends Constructor<BlockProperties & IIsToolSuitable>>(
	base: T
) {
	return SilkTouchForQuickMining(SilkTouchForDrop(base));
}

/**
 * Mixin for blocks that use a different loot table when mined with a non-silk-touch tool.
 * This is a generalization of {@link SilkTouchForDrop}.
 */
/* #__NO_SIDE_EFFECTS__ */
export function Fragile<T extends Constructor<BlockProperties>>(
	base: T,
	degraded: LootPool | ItemStack
) {
	abstract class Fragile extends base {
		/* #__NO_SIDE_EFFECTS__ */
		public override lootTable(perm: BlockPermutation): LootTable {
			const stack = perm.getItemStack(1);
			if (stack) {
				return new LootTable()
					.when(LootCondition.matchTool().enchantment("silk_touch"), [
						// 100% drop
						new LootPool().entry(new ItemStack(rawStack)),
					])
					.otherwise([
						// 100% drop
						degraded instanceof LootPool ? degraded : new LootPool().entry(degraded),
					]);
			} else {
				// No corresponding items exist for this block. Drop nothing.
				return new LootTable();
			}
		}
	}

	return Fragile;
}

/**
 * Mixin for blocks that yield experience when mined with a non-silk-touch tool.
 */
/* #__NO_SIDE_EFFECTS__ */
export function YieldsExperience<T extends Constructor<BlockProperties>>(
	base: T,
	min: number,
	max: number
) {
	max ??= min;

	abstract class YieldsExperience extends base {
		/* #__NO_SIDE_EFFECTS__ */
		public override experience(_: BlockPermutation, tool: ItemStack): number {
			return tool.enchantments.has("silk_touch")
				? 0
				: randomIntInClosedInterval(min, max)
		}
	}

	return YieldsExperience;
}

/**
 * Mixin for blocks whose drops are affected multiplicatively by Fortune.
 */
/* #__NO_SIDE_EFFECTS__ */
export function MultiplicativeDrops<T extends Constructor<BlockProperties>>(/
	base: T,
	block: ItemStack,
	minRolls: number,
	maxRolls: number,
	drop: ItemStack
) {
	const loots = new LootTable()
		.when(LootCondition.matchTool().enchantment("silk_touch"), [
			new LootPool().entry(block) // 100% drop
		])
		.otherwise([
			new LootPool().entry(LootEntry.item(drop).amount(minRolls, maxRolls).multiplicative()),
		]);

	abstract class MultiplicativeDrops extends base {
		/* #__NO_SIDE_EFFECTS__ */
		public override lootTable(_: BlockPermutation): LootTable {
			return loots;
		}
	}

	return MultiplicativeDrops;
}

/**
 * Mixin for blocks whose drops use discrete uniform distribution.
 */
/* #__NO_SIDE_EFFECTS__ */
export function DiscreteUniformDrops<T extends Constructor<BlockProperties>>(
	base: T,
	block: ItemStack,
	minRolls: number,
	maxRolls: number,
	limit: number | undefined,
	drop: ItemStack
) {
	const loots = new LootTable()
		.when(LootCondition.matchTool().enchantment("silk_touch"), [
			new LootPool().entry(block), // 100% drop
		])
		.otherwise([
			new LootPool().entry(
				LootEntry.item(drop).amount(minRolls, maxRolls).discreteUniform(limit)
			),
		]);

	abstract class DiscreteUniformDrops extends base {
		/* #__NO_SIDE_EFFECTS__ */
		public override lootTable(_: BlockPermutation): LootTable {
			return loots;
		}
	}

	return DiscreteUniformDrops;
}

/**
 * Mixin for blocks requiring stone-tier tools to mine.
 */
/* #__NO_SIDE_EFFECTS__ */
export function StoneTier<T extends Constructor<BlockProperties & IIsToolSuitable>>(base: T) {
	abstract class StoneTier extends base {
		/* #__NO_SIDE_EFFECTS__ */
		public override isToolSuitable(
			perm: BlockPermutation,
			tool: ItemStack,
			prefs: PlayerPrefs
		) {
			return (
				tool.tags.has("minecraft:stone_tier") ||
				tool.tags.has("minecraft:iron_tier") ||
				tool.tags.has("minecraft:diamond_tier") ||
				tool.tags.has("minecraft:netherite_tier")
			) && super.isToolSuitable(perm, tool, prefs);
		}
	}

	return StoneTier;
}

/**
 * Mixin for blocks requiring iron-tier tools to mine.
 */
/* #__NO_SIDE_EFFECTS__ */
export function IronTier<T extends Constructor<BlockProperties & IIsToolSuitable>>(base: T) {
	abstract class IronTier extends base {
		/* #__NO_SIDE_EFFECTS__ */
		public override isToolSuitable(
			perm: BlockPermutation,
			tool: ItemStack,
			prefs: PlayerPrefs
		) {
			return (
				tool.tags.has("minecraft:iron_tier") ||
				tool.tags.has("minecraft:diamond_tier") ||
				tool.tags.has("minecraft:netherite_tier")
			) && super.isToolSuitable(perm, tool, prefs);
		}
	}

	return IronTier;
}

/**
 * Mixin for blocks requiring diamond-tier tools to mine.
 */
/* #__NO_SIDE_EFFECTS__ */
export function DiamondTier<T extends Constructor<BlockProperties & IIsToolSuitable>>(base: T) {
	abstract class DiamondTier extends base {
		/* #__NO_SIDE_EFFECTS__ */
		public override isToolSuitable(
			perm: BlockPermutation,
			tool: ItemStack,
			prefs: PlayerPrefs
		) {
			return (
				tool.tags.has("minecraft:diamond_tier") ||
				tool.tags.has("minecraft:netherite_tier")
			) && super.isToolSuitable(perm, tool, prefs);
		}
	}

	return DiamondTier;
}
