import { world } from "@minecraft/server";
import { GameMode, Player, PlayerPermissionLevel } from "cicada-lib/player.js";
import { Latch } from "cicada-lib/sync/latch.js";
import { spawn } from "cicada-lib/thread.js";
import { world as cicadaWorld } from "cicada-lib/world.js";
import { BlockPermutation } from "cicada-lib/block/permutation.js";
import { Player } from "cicada-lib/player.js";
import { ItemStack } from "cicada-lib/item/stack.js";
import { Color } from "./colors.js";
import { logDebug } from "./logger.js";
import { runProtected } from "./pcall.js";
import { blockProps } from "./block-properties.js";
import { MinerThread, TOOL_PROTECTION_MARGIN, HUNGER_BAR_THRESHOLD } from "./miner-thread.js";
import { QuickMiningMode } from "./player-prefs.js";
import { PlayerSession } from "./player-session.js";
import { isStandingOn } from "./utils.js";
import { worldPrefs } from "./world-prefs.js";
import pkg from "package.json";
import * as MinecraftProps from "./block-properties/minecraft.js";
import "./commands.js";
// import "./commands/legacy.js";

const SHOW_DEBUG_INFO = false;

const propsLoaded = new Latch(1);
cicadaWorld.afterEvents.worldLoad.subscribe((_) => {
	cicadaWorld.usePlayerSessions(PlayerSession);

	spawn(async function* () {
		yield* MinecraftProps.load();
		propsLoaded.countDown();
	});
});

world.beforeEvents.playerBreakBlock.subscribe((ev) => {
	const player = ev.player;
	const cicadaPlayer = new Player(player);
	if (player.getGameMode() !== GameMode.Survival) return;
	const session = cicadaPlayer.getSession<PlayerSession>();
	const prefs = session.playerPrefs;
	switch (prefs.mode) {
		case QuickMiningMode.AlwaysDisabled:
			return;
		case QuickMiningMode.WhenSneaking:
			if (!player.isSneaking) return;
			break;
		case QuickMiningMode.UnlessSneaking:
			if (player.isSneaking) return;
			break;
		case QuickMiningMode.AlwaysEnabled:
			break;
	}

	const tool = ev.itemStack;
	if (!tool) return;
	const cicadaTool = new ItemStack(tool);

	const block = ev.block;
	const props = blockProps.get(block);

	if (SHOW_DEBUG_INFO) {
		logDebug(`${player.name} is breaking a block ${block.typeId} using ${cicadaTool.typeId}`);
	}

	const perm = new BlockPermutation(block.permutation);
	if (props.isProtected(perm, cicadaPlayer, prefs)) {
		// This block is not meant to be mined. See below for the reason
		// why we teleport the player.
		ev.cancel = true;
		if (isStandingOn(player, block)) {
			const loc = player.location;
			runProtected(() => player.teleport(loc));
		}
		return;
	}

	if (
		ABORT_BEFORE_NAMED_TOOL_BREAKS &&
		cicadaTool.nameTag &&
		(cicadaTool.durability?.current ?? Infinity) <= TOOL_PROTECTION_MARGIN
	) {
		ev.cancel = true;
		return;
	}

	if (worldPrefs.consumeHungerBar && cicadaPlayer.hunger.current < HUNGER_BAR_THRESHOLD) return;

	if (!props.isToolSuitable(perm, cicadaTool, prefs)) return;

	// Now we know we should do a quick-mining. We are going to break
	// blocks in our own way, so we first need to cancel the regular
	// breakage before leaving this event handler.
	ev.cancel = true;

	// When a player initiates a quick-mining by breaking a block they are
	// standing on, the block briefly disappears on the client side
	// (because it's broken) and then the server immediately puts it
	// back. Since the client predicts the movement, this causes the player
	// to start falling and then get pushed to a side and fall after
	// all. Work around the issue by teleporting the player to the location
	// where they initially were.
	if (isStandingOn(player, block)) {
		// But of course we can only do it after exiting the read-only mode.
		const loc = player.location;
		runProtected(() => player.teleport(loc));
	}

	if (session.runningMiner) {
		// The miner thread this player spawned in the past has not
		// finished yet. We don't want to spawn more. Do nothing and
		// forget about this attempt.
	} else {
		// There are currently no running miner threads spawned by this
		// player. We can spawn one.
		const slot = cicadaPlayer.inventory.slot(cicadaPlayer.selectedSlotIndex);
		(async () => {
			session.runningMiner = new MinerThread(cicadaPlayer, slot, cicadaTool, block, perm).start();
			await session.runningMiner.join();
			session.runningMiner = null;
		})();
	}
});

cicadaWorld.afterEvents.playerSpawn.subscribe(async (ev) => {
	if (!ev.initialSpawn) return;

	await propsLoaded.wait();

	const plr = ev.player;

	plr.sendMessage([
		Color.Orange,
		"Quick Mining Addon v" + pkg.version,
		Color.Green,
		{ translate: "game.quick-mining.message.welcome.installed" },
		{
			translate: (() => {
				switch (plr.getSession<PlayerSession>().playerPrefs.mode) {
					case QuickMiningMode.WhenSneaking:
						return "game.quick-mining.message.welcome.mode.when-sneaking";
					case QuickMiningMode.UnlessSneaking:
						return "game.quick-mining.message.welcome.mode.unless-sneaking";
					case QuickMiningMode.AlwaysEnabled:
						return "game.quick-mining.message.welcome.mode.always-enabled";
					case QuickMiningMode.AlwaysDisabled:
						return "game.quick-mining.message.welcome.mode.always-disabled";
				}
			})(),
		},
		Color.Reset,
	]);

	plr.sendMessage([
		Color.Green,
		{ translate: "game.quick-mining.message.welcome.prefs-cmd.0" },
		Color.WarmLightGray,
		"/qmine-prefs",
		Color.Green,
		{ translate: "game.quick-mining.message.welcome.prefs-cmd.1" },
		Color.Reset,
	]);

	if (plr.permissionLevel >= PlayerPermissionLevel.Operator) {
		plr.sendMessage([
			Color.Green,
			{ translate: "game.quick-mining.message.welcome.admin-cmd.0" },
			Color.WarmLightGray,
			"/qmine-admin",
			Color.Green,
			{ translate: "game.quick-mining.message.welcome.admin-cmd.1" },
			Color.Reset,
		]);
	}
});
