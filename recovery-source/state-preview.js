// Chromium DevTools protocol support is kept out of the Firefox bundle.
const attached=new Set(),forcedNodes=new Map(),queues=new Map();
function enqueue(tabId,task){
  const next=(queues.get(tabId)||Promise.resolve()).catch(()=>{}).then(task);queues.set(tabId,next);
  next.finally(()=>{if(queues.get(tabId)===next)queues.delete(tabId);}).catch(()=>{});return next;
}
async function clearForced(tabId){
  for(const nodeId of forcedNodes.get(tabId)||[])try{await chrome.debugger.sendCommand({tabId},'CSS.forcePseudoState',{nodeId,forcedPseudoClasses:[]});}catch{}
  forcedNodes.delete(tabId);
}
export function forceState(tabId,selector,states,ancestorSelector){return enqueue(tabId,async()=>{
  if(!attached.has(tabId)){
    await chrome.debugger.attach({tabId},'1.3');attached.add(tabId);
    try{await chrome.debugger.sendCommand({tabId},'DOM.enable');await chrome.debugger.sendCommand({tabId},'CSS.enable');}
    catch(error){try{await chrome.debugger.detach({tabId});}catch{}attached.delete(tabId);throw error;}
  }
  await clearForced(tabId);
  const document=await chrome.debugger.sendCommand({tabId},'DOM.getDocument',{depth:1});
  const node=await chrome.debugger.sendCommand({tabId},'DOM.querySelector',{nodeId:document.root.nodeId,selector});
  if(!node?.nodeId)return false;
  const targetStates=states.includes('active')?[...new Set([...states,'hover'])]:states;
  const nodes=[node.nodeId];forcedNodes.set(tabId,nodes);
  try{
    await chrome.debugger.sendCommand({tabId},'CSS.forcePseudoState',{nodeId:node.nodeId,forcedPseudoClasses:targetStates});
    const ancestorStates=targetStates.includes('active')?['hover','active']:targetStates.includes('hover')?['hover']:targetStates.includes('focus')?['focus-within']:[];
    if(ancestorSelector&&ancestorStates.length){const ancestors=await chrome.debugger.sendCommand({tabId},'DOM.querySelectorAll',{nodeId:document.root.nodeId,selector:ancestorSelector});for(const nodeId of (ancestors.nodeIds||[]).slice(0,12)){nodes.push(nodeId);await chrome.debugger.sendCommand({tabId},'CSS.forcePseudoState',{nodeId,forcedPseudoClasses:ancestorStates});}}
    return true;
  }catch(error){await clearForced(tabId);throw error;}
});}
export function detachState(tabId){return enqueue(tabId,async()=>{try{await chrome.debugger.detach({tabId});}catch{}attached.delete(tabId);forcedNodes.delete(tabId);});}
export function registerDebuggerCleanup(){chrome.debugger?.onDetach.addListener(({tabId})=>{attached.delete(tabId);forcedNodes.delete(tabId);});}
