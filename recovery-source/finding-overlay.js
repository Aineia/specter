import {cancelPicker,registerSelectionCleanup} from "./interaction.js";
import { calloutPosition } from "./finding-copy.js";
export function installFindingOverlay(getRoot) {
  let overlay, keyHandler, frame=0, detach=()=>{};
  const clear=()=>{cancelAnimationFrame(frame);detach();overlay?.remove();overlay=null;document.removeEventListener('keydown',keyHandler,true);};
  registerSelectionCleanup(clear);
  chrome.runtime.onMessage.addListener((message,sender,respond)=>{
    if(message?.type!=='showReviewFinding')return;
    cancelPicker();clear();
    if(message.url!==location.href||message.documentId!==String(performance.timeOrigin)){respond({error:'The page changed. Re-scan before locating this finding.'});return;}
    const fontSelection=message.kind==='font',all=fontSelection||message.kind==='value',nodes=[];
    for(const ref of message.nodes||[]){
      let el;try{el=document.querySelector(ref.selector);}catch{}
      const sameFont=!fontSelection||getComputedStyle(el||document.documentElement).fontFamily.split(',')[0].replace(/["']/g,'').trim()===message.title;
      if(el&&sameFont&&el.tagName.toLowerCase()===ref.tag&&(el.textContent||'').trim().replace(/\s+/g,' ').slice(0,80)===ref.text)nodes.push(el);
    }
    if(fontSelection&&nodes.length<(message.total||0)){
      const seen=new Set(nodes);
      for(const el of document.querySelectorAll('body *')){
        if(nodes.length>=500)break;
        if(seen.has(el)||el.closest('#specter-inspector,[data-specter-ui],[aria-hidden="true"]')||![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
        const style=getComputedStyle(el),rect=el.getBoundingClientRect();
        if(rect.width&&rect.height&&style.visibility==='visible'&&style.fontFamily.split(',')[0].replace(/["']/g,'').trim()===message.title){nodes.push(el);seen.add(el);}
      }
    }
    if(!nodes.length){respond({error:'These elements changed or disappeared. Re-scan the page.'});return;}
    const root=getRoot();overlay=document.createElement('div');overlay.dataset.specterSelection='';
    overlay.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:30';
    const markers=document.createElement('div');
    const colour=all?'#e040fb':'#2563eb';
    const callout=document.createElement('div');callout.setAttribute('role','tooltip');callout.dataset.findingCallout='';
    callout.style.cssText='position:fixed;box-sizing:border-box;max-width:min(290px,calc(100vw - 24px));padding:10px 12px;background:#17171d;color:#fff;border:1px solid '+colour+';border-radius:9px;box-shadow:0 5px 22px #0004;font:14px/1.5 system-ui;pointer-events:none;z-index:2';
    const heading=document.createElement('strong');heading.style.cssText='display:block;font-size:14px;margin-bottom:3px';heading.textContent=message.title||'Selected element';
    const detail=document.createElement('div');detail.textContent=message.advice|| (all?'Matching elements are highlighted.':message.actual?`Scanned: ${message.actual}. ${message.expected?'Common value: '+message.expected+'. ':''}Check whether this difference is intentional.`:'This is the element from your scan.');
    const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.dataset.calloutArrow='';
    arrow.style.cssText='position:absolute;width:10px;height:10px;background:#17171d;transform:rotate(45deg);pointer-events:none';
    callout.append(heading,detail,arrow);
    const bar=document.createElement('div');bar.style.cssText='position:fixed;top:16px;left:50%;transform:translateX(-50%);max-width:calc(100vw - 24px);padding:8px;display:flex;align-items:center;gap:8px;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:10px;pointer-events:auto;box-shadow:0 4px 20px #0003;font:14px system-ui';
    const label=document.createElement('span');label.style.cssText='max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    let index=Math.max(0,nodes.findIndex(node=>{const r=node.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;}));
    const update=(scroll=false)=>{
      if(!nodes[index].isConnected){clear();return;}
      if(scroll)nodes[index].scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      const fragment=document.createDocumentFragment();
      for(const node of all?nodes:[nodes[index]]){
        if(!node.isConnected)continue;
        let rects=[node.getBoundingClientRect()];
        if(fontSelection){rects=[];for(const child of node.childNodes)if(child.nodeType===3&&child.textContent.trim()){const range=document.createRange();range.selectNodeContents(child);rects.push(...range.getClientRects());}}
        for(const r of rects){if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;const marker=document.createElement('div');marker.dataset.selectionMarker='';marker.style.cssText=`position:fixed;box-sizing:border-box;left:${r.left-6}px;top:${r.top-6}px;width:${r.width+12}px;height:${r.height+12}px;border:4px solid ${colour};border-radius:3px;background:${all?'rgba(224,64,251,.13)':'rgba(37,99,235,.08)'};pointer-events:none`;fragment.append(marker);}
      }
      markers.replaceChildren(fragment);
      const r=nodes[index].getBoundingClientRect();
      if(all&&message.total>nodes.length)detail.textContent=`${nodes.length} matching elements are selected (${message.total} found in the scan).`;
      const pos=calloutPosition(r,callout.offsetWidth||290,callout.offsetHeight||100,innerWidth,innerHeight);
      callout.style.left=pos.left+'px';callout.style.top=pos.top+'px';callout.dataset.placement=pos.side;
      arrow.style.left=pos.arrow+'px';arrow.style.top=pos.side==='bottom'?'-6px':'auto';arrow.style.bottom=pos.side==='top'?'-6px':'auto';
      arrow.style.borderTop=pos.side==='bottom'?'1px solid '+colour:'0';arrow.style.borderLeft=pos.side==='bottom'?'1px solid '+colour:'0';
      arrow.style.borderBottom=pos.side==='top'?'1px solid '+colour:'0';arrow.style.borderRight=pos.side==='top'?'1px solid '+colour:'0';
      label.textContent=(message.title||'Selection')+' · '+(all?nodes.length+' highlighted':(index+1)+'/'+nodes.length);

    };
    const button=(name,text,click)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',name);b.textContent=text;b.style.cssText='min-width:30px;min-height:30px;padding:4px 8px;background:var(--surf2);color:var(--text);border:1px solid var(--border);border-radius:6px;cursor:pointer';if(name==='Clear highlights'){b.style.background='var(--accent)';b.style.color='var(--bg)';}b.onclick=click;return b;};
    bar.append(label,button('Previous match','←',()=>{index=(index+nodes.length-1)%nodes.length;update(true);}),button('Next match','→',()=>{index=(index+1)%nodes.length;update(true);}),button('Clear highlights','×',clear));
    overlay.append(markers,callout,bar);root.append(overlay);
    keyHandler=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();clear();}};document.addEventListener('keydown',keyHandler,true);
    const track=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>update());};window.addEventListener('scroll',track,true);window.addEventListener('resize',track);
    detach=()=>{window.removeEventListener('scroll',track,true);window.removeEventListener('resize',track);};
    update(true);respond({matched:nodes.length});
  });
}
