// Firefox does not implement chrome.debugger. Do not request that permission.
export async function forceState() { return false; }
export async function detachState() {}
export function registerDebuggerCleanup() {}
