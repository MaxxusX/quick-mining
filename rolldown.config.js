import { defineConfig } from "rolldown";

export default defineConfig({
	input: "dist/build/quick-mining-addon-bp/scripts/server/index.js",
	platform: "neutral",
	output: {
		dir: "dist/build/bp-min/scripts/server",
		format: "esm",
		comments: false,
		minify: true,
	},
	external: ["@minecraft/server", "@minecraft/server-ui", "@minecraft/common"],
	optimization: {
		inlineConst: { mode: "smart", pass: 5 },
	},
	preserveEntrySignatures: false,
	transform: {
		jsx: false,
		target: "es2025",
	},
});
