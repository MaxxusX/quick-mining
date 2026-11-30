import { TicksPerSecond, system } from "@minecraft/server";
import { logError } from "./logger.ts";

// export function runProtected(fn: Function)
export function runProtected(fn: () => void) {
    system.run(() => {
        try {
            fn();
        } catch (e) {
            logError(e.toString());
        }
    });
}

export function runAsyncProtected(fn: () => Promise<void>) {
    system.run(() => {
        try {
            fn().catch((e) => {
                logError(e.toString());
            });
        } catch (e) {
            logError(e.toString());
        }
    });
}

// TODO: check if this return value is actually ever used; remove if not
export function runTimeoutProtected(fn: () => void, tickDelay: number): number {
    return system.runTimeout(() => {
        try {
            fn();
        } catch (e) {
            logError(e.toString());
        }
    }, tickDelay);
}

// TODO: check if this return value is actually ever used; remove if not
export function runAsyncTimeoutProtected(fn: () => Promise<void>, tickDelay: number): number {
    return system.runTimeout(() => {
        try {
            fn().catch((e) => {
                logError(e.toString());
            });
        } catch (e) {
            logError(e.toString());
        }
    }, tickDelay);
}

// TODO: check if this return value is actually ever used; remove if not
export function runIntervalProtected(fn: () => void, tickInterval: number): number {
    return system.runInterval(() => {
        try {
            fn();
        } catch (e) {
            logError(e.toString());
        }
    }, tickInterval);
}

// TODO: check if this return value is actually ever used; remove if not
export function runAsyncIntervalProtected(fn: () => Promise<void>, tickInterval: number): number {
    return system.runInterval(() => {
        try {
            fn().catch((e) => {
                logError(e.toString());
            });
        } catch (e) {
            logError(e.toString());
        }
    }, tickInterval);
}

/* #__NO_SIDE_EFFECTS__ */
export function msToTicks(ms: number): number {
    return Math.floor((ms / 1000) * TicksPerSecond);
}
