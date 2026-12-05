async function bounded(operation, ms = 15000) {
  let timer;
  try { return await Promise.race([operation,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('The page did not respond. Refresh it and try again.')),ms);})]); }
  finally {clearTimeout(timer);}
}
export async function runInterfaceScan(api, scan) {
  const [tab] = await api.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) throw new Error('No active page.');
  let entries;
  try { entries = await bounded(api.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: scan })); }
  catch { entries = await bounded(api.scripting.executeScript({ target: { tabId: tab.id }, func: scan })); }
  const top = entries.find(x => x.frameId === 0) || entries[0];
  if (!top?.result?.findings) throw new Error('This page could not be scanned.');
  const previews = top.result.preferredFrameURL ? entries.filter(x => x.frameId !== 0 && x.result?.url === top.result.preferredFrameURL) : [];
  const selected = previews.length === 1 ? previews[0] : top;
  const snapshot = { ...selected.result, tabId: tab.id, frameId: selected.frameId || 0, pageURL: tab.url || top.result.url, scope: selected === top ? 'This page' : 'App preview', scopeNote: top.result.preferredFrameURL && previews.length !== 1 ? 'Preview unavailable; results describe the outer page.' : '' };
  const key = 'specter-review:' + tab.id;
  const old = (await api.storage.local.get(key))[key];
  const previous = old?.latest;
  const comparable = previous?.schema === snapshot.schema && previous.pageURL === snapshot.pageURL && previous.url === snapshot.url && previous.scope === snapshot.scope && previous.width === snapshot.width && previous.height === snapshot.height && previous.dpr === snapshot.dpr;
  const previousIDs = new Set(comparable ? previous.findings.map(x => x.id) : []), currentIDs = new Set(snapshot.findings.map(x => x.id));
  snapshot.comparison = comparable ? { resolved: previous.findings.filter(x => !currentIDs.has(x.id)), still: snapshot.findings.filter(x => previousIDs.has(x.id)).length, added: snapshot.findings.filter(x => !previousIDs.has(x.id)).length } : null;
  snapshot.findings = snapshot.findings.map(x => ({ ...x, status: comparable ? previousIDs.has(x.id) ? 'Still present' : 'New' : null }));
  try { await api.storage.local.set({ [key]: { latest: snapshot, previous: comparable ? previous : null } }); }
  catch { snapshot.persistenceError = 'Results could not be saved. Download a report before closing this popup.'; }
  return snapshot;
}

export async function restoreInterfaceScan(api) {
  const [tab] = await api.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return null;
  const entry = (await api.storage.local.get('specter-review:' + tab.id))['specter-review:' + tab.id];
  if (!entry?.latest || entry.latest.schema !== 2 || tab.url && entry.latest.pageURL !== tab.url) return null;
  let stale = true;
  try {
    const [current] = await api.scripting.executeScript({target:{tabId:tab.id,frameIds:[entry.latest.frameId]},func:()=>({url:location.href,documentId:String(performance.timeOrigin),width:innerWidth,height:innerHeight,dpr:devicePixelRatio})});
    stale = current?.result?.url !== entry.latest.url || current?.result?.documentId !== entry.latest.documentId || current?.result?.width !== entry.latest.width || current?.result?.height !== entry.latest.height || current?.result?.dpr !== entry.latest.dpr;
  } catch {}
  return {...entry.latest,stale};
}
