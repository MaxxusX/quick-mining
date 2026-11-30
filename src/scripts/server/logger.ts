/* #__NO_SIDE_EFFECTS__ */
function getTime() {
	return new Date().toTimeString().slice(0, 8);
}

export function logDebug(str: string) {
	console.log("§8[Debug]§7[" + getTime() + "]§9[QuickMine]: §r" + str);
}

export function logWarning(str: string) {
	console.warn("§e[Warning]§7[" + getTime() + "]§9[QuickMine]: §r" + str);
}

export function logError(str: string) {
	console.error("§c[Error]§7[" + getTime() + "]§9[QuickMine]: §r" + str);
}
