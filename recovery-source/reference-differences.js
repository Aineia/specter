import {installTokenViewer} from './token-viewer.js';

// Injected on demand so existing tabs receive the current differences viewer.
if(globalThis.__specterDifferencesViewer?.version!==2){
  globalThis.__specterDifferencesViewer?.clear();
  let theme='light';
  const viewer=installTokenViewer(()=>{},()=>theme,finding=>chrome.runtime.sendMessage({type:'locateReferenceDifference',finding}));
  chrome.runtime.onMessage.addListener((message,sender,reply)=>{
    if(message?.type!=='showReferenceDifferencesV2')return;
    if(!Array.isArray(message.differences)||!message.differences.length){
      reply({error:'Compare the page again before opening differences.'});
      return;
    }
    (async()=>{
      const {settings}=await chrome.storage.local.get('settings');
      theme=settings?.theme||'light';
      reply(viewer.show({...message,mode:'differences',graph:{tokens:[]}}));
    })().catch(()=>reply({error:'Could not open differences. Compare this page again.'}));
    return true;
  });
  viewer.version=2;
  globalThis.__specterDifferencesViewer=viewer;
  window.addEventListener('pagehide',()=>viewer.clear());
}
