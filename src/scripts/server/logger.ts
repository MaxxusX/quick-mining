export function logDebug(str: string) {
	console.log("§8[Debug]§7[" + new Date().toLocaleTimeString() + "]§9[QuickMine]: §r"+str);
}

export function logWarning(str: string) {
	console.warn("§e[Warning]§7[" + new Date().toLocaleTimeString() + "]§9[QuickMine]: §r"+str);
}

export function logError(str: string) {
	console.error("§c[Error]§7[" + new Date().toLocaleTimeString() + "]§9[QuickMine]: §r"+str);
}
