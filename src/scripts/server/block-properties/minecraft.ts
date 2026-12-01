export async function* load() {
	await import("./minecraft/bones.js");
	await import("./minecraft/bookshelves.js");
	await import("./minecraft/clay.js");
	await import("./minecraft/corals.js");
	await import("./minecraft/crystals.js");
	await import("./minecraft/dirt.js");
	await import("./minecraft/fungi.js");
	await import("./minecraft/glowstone.js");
	await import("./minecraft/ice.js");
	await import("./minecraft/leaves.js");
	await import("./minecraft/minerals.js");
	await import("./minecraft/moss.js");
	await import("./minecraft/netherrack.js");
	await import("./minecraft/obsidian.js");
	await import("./minecraft/ores.js");
	await import("./minecraft/plants.js");
	await import("./minecraft/rocks/abundant.js");
	await import("./minecraft/rocks/common.js");
	await import("./minecraft/rocks/uncommon.js");
	await import("./minecraft/sand.js");
	await import("./minecraft/sculk-family.js");
	await import("./minecraft/soul-sand.js");
	await import("./minecraft/shrooms.js");
	await import("./minecraft/terracotta.js");
	await import("./minecraft/trees.js");
}
