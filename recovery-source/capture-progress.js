import './browser-api.js';
import {ghostClose} from './overlay-controls.js';
const id=new URL(location.href).searchParams.get('id');
const close=ghostClose(document.getElementById('cancel'));
const cancel=()=>chrome.runtime.sendMessage({type:'cancelCaptureProgress',id}).catch(()=>{});
close.onclick=cancel;document.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();cancel();}});
const render=state=>{if(!state)return;document.getElementById('status').textContent=state.text;const bar=document.getElementById('progress');if(Number.isFinite(state.current)&&state.total>0){bar.max=state.total;bar.value=state.current;bar.setAttribute('aria-valuetext',state.current+' of '+state.total+' sections');}else{bar.removeAttribute('value');bar.removeAttribute('aria-valuetext');}};
chrome.runtime.onMessage.addListener(message=>{if(message?.type==='captureProgressState'&&message.id===id)render(message);});
chrome.runtime.sendMessage({type:'readCaptureProgress',id}).then(render).catch(()=>{});
