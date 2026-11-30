import { defineConfig } from "rolldown";

export default defineConfig({
	input: "dist/build/quick-mining-addon-bp/scripts/server/index.js",
	platform: "neutral",
	output: {
		dir: "dist/build/bp-min/scripts/server",
		format: "esm",
		cleanDir: true,
		comments: false,
		minify: {
			compress: {
				target: "esnext",
				joinVars: true,
				sequences: true,
				unused: true,
				treeshake: {
					annotations: true,
					propertyReadSideEffects: false,
					//unknownGlobalSideEffects: false,
					invalidImportSideEffects: false,
				},
			},
		},
	},
	external: ["@minecraft/server", "@minecraft/server-ui", "@minecraft/common"],
	optimization: {
		inlineConst: { mode: "smart", pass: 5 },
	},
	preserveEntrySignatures: false,
	transform: {
		jsx: false,
		target: "esnext",
		typescript: {
			removeClassFieldsWithoutInitializer: true,
			optimizeConstEnums: true,
			optimizeEnums: true,
		},
		assumptions: {
			ignoreFunctionLength: true,
			noDocumentAll: true,
			objectRestNoSymbols: true,
			pureGetters: true,
			setPublicClassFields: true,
		},
	},
});
