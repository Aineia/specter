// Chromium DevTools protocol support is kept out of the Firefox bundle.
const attached = new Set();
export async function forceState(tabId, selector, states) {
  if (!attached.has(tabId)) {
    await chrome.debugger.attach({tabId}, '1.3');
    attached.add(tabId);
    await chrome.debugger.sendCommand({tabId}, 'DOM.enable');
    await chrome.debugger.sendCommand({tabId}, 'CSS.enable');
  }
  const document = await chrome.debugger.sendCommand({tabId}, 'DOM.getDocument', {depth:1});
  const node = await chrome.debugger.sendCommand({tabId}, 'DOM.querySelector', {nodeId:document.root.nodeId, selector});
  if (!node?.nodeId) return false;
  await chrome.debugger.sendCommand({tabId}, 'CSS.forcePseudoState', {nodeId:node.nodeId, forcedPseudoClasses:states});
  return true;
}
export async function detachState(tabId) {
  try { await chrome.debugger.detach({tabId}); } catch {}
  attached.delete(tabId);
}
export function registerDebuggerCleanup() {
  chrome.debugger?.onDetach.addListener(({tabId})=>attached.delete(tabId));
}
