// TODO: shouldn't this be type import?
import { type Block } from "cicada-lib/block.js";
import { type Entity } from "@minecraft/server";

// Assumed length of the entity hitbox
const DELTA = 0.3;

/* #__NO_SIDE_EFFECTS__ */
export function isStandingOn(entity: Entity, block: Block): boolean {
	const loc = entity.location;

	const locX = loc.x;
	const locY = loc.y;
	const locZ = loc.z;
	const blockX = block.x;
	const blockY = block.y;
	const blockZ = block.z;

	// block.y < loc.y because we don't want to consider an entity to be
	// standing on the block if the block is non-solid and the player is
	// *inside* it.
	return (
		blockX - DELTA <= locX &&
		locX < blockX + 1 + DELTA &&
		blockY < locY &&
		locY < blockY + 2 &&
		blockZ - DELTA <= locZ &&
		locZ < blockZ + 1 + DELTA
	);
}
