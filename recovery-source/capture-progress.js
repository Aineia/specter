import './browser-api.js';
import {watchTheme} from './theme.js';
import {ghostClose} from './overlay-controls.js';
chrome.storage.local.get('settings').then(({settings})=>watchTheme(()=>settings?.theme,theme=>document.documentElement.dataset.theme=theme)).catch(()=>{});
const id=new URL(location.href).searchParams.get('id');
// Focus after the document is ready, including a handoff from the action popup.
chrome.windows.getCurrent().then(window=>chrome.windows.update(window.id,{focused:true})).catch(()=>{});
const close=ghostClose(document.getElementById('cancel'));
const cancel=()=>chrome.runtime.sendMessage({type:'cancelCaptureProgress',id}).catch(()=>{});
close.onclick=cancel;document.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();cancel();}});
const render=state=>{
  if(!state)return;document.getElementById('status').textContent=state.text;
  const bar=document.getElementById('progress'),indicator=document.getElementById('indicator'),known=Number.isFinite(state.current)&&state.total>0;
  const percent=known?Math.max(0,Math.min(100,Math.round(state.current/state.total*100))):null;
  document.getElementById('percent').textContent=known?percent+'%':'…';indicator.classList.toggle('indeterminate',!known);indicator.style.width=known?percent+'%':'35%';
  if(known){bar.setAttribute('aria-valuenow',percent);bar.setAttribute('aria-valuetext',state.current+' of '+state.total+' sections');}else{bar.removeAttribute('aria-valuenow');bar.removeAttribute('aria-valuetext');}
};
chrome.runtime.onMessage.addListener(message=>{if(message?.type==='captureProgressState'&&message.id===id)render(message);});
chrome.runtime.sendMessage({type:'readCaptureProgress',id}).then(render).catch(()=>{});
