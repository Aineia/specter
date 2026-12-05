import {installTokenViewer} from './token-viewer.js';

// Injected on demand so existing tabs receive the current differences viewer.
if(!globalThis.__specterDifferencesViewer){
  let theme='light';
  const viewer=installTokenViewer(()=>{},()=>theme,()=>{});
  chrome.runtime.onMessage.addListener((message,sender,reply)=>{
    if(message?.type!=='showReferenceDifferences')return;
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
  globalThis.__specterDifferencesViewer=viewer;
  window.addEventListener('pagehide',()=>viewer.clear());
}
