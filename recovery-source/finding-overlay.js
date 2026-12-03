export function installFindingOverlay(getRoot) {
  let overlay, keyHandler, detach=()=>{};
  const clear=()=>{detach();overlay?.remove();overlay=null;document.removeEventListener('keydown',keyHandler,true);};
  chrome.runtime.onMessage.addListener((message,sender,respond)=>{
    if(message?.type!=='showReviewFinding')return;
    clear();
    if(message.url!==location.href||message.documentId!==String(performance.timeOrigin)){respond({error:'The page changed. Re-scan before locating this finding.'});return;}
    const all=message.kind==='font',nodes=[];
    for(const ref of message.nodes||[]){
      let el;try{el=document.querySelector(ref.selector);}catch{}
      const sameFont=!all||getComputedStyle(el||document.documentElement).fontFamily.split(',')[0].replace(/["']/g,'').trim()===message.title;
      if(el&&sameFont&&el.tagName.toLowerCase()===ref.tag&&(el.textContent||'').trim().replace(/\s+/g,' ').slice(0,80)===ref.text)nodes.push(el);
    }
    if(!nodes.length){respond({error:'These elements changed or disappeared. Re-scan the page.'});return;}
    const root=getRoot();overlay=document.createElement('div');overlay.dataset.specterSelection='';
    overlay.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:30';
    const markers=document.createElement('div');
    const colour=all?'#e040fb':'#2563eb';
    const callout=document.createElement('div');callout.setAttribute('role','tooltip');callout.dataset.findingCallout='';
    callout.style.cssText='position:fixed;max-width:min(290px,calc(100vw - 24px));padding:10px 12px;background:#17171d;color:#fff;border:1px solid '+colour+';border-radius:9px;box-shadow:0 5px 22px #0004;font:12px/1.5 system-ui;pointer-events:none;z-index:2';
    const heading=document.createElement('strong');heading.style.cssText='display:block;font-size:12px;margin-bottom:3px';heading.textContent=message.title||'Selected element';
    const detail=document.createElement('div');detail.textContent=all?'All matching text is highlighted.':message.actual?`Scanned: ${message.actual}. ${message.expected?'Common value: '+message.expected+'. ':''}Check whether this difference is intentional.`:'This is the element from your scan.';
    callout.append(heading,detail);
    const bar=document.createElement('div');bar.style.cssText='position:fixed;bottom:12px;left:12px;max-width:calc(100vw - 24px);padding:8px;display:flex;align-items:center;gap:8px;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:10px;pointer-events:auto;box-shadow:0 4px 20px #0003;font:12px system-ui';
    const label=document.createElement('span');label.style.cssText='max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    let index=0;
    const update=(scroll=false)=>{
      if(!nodes[index].isConnected){clear();return;}
      if(scroll)nodes[index].scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      markers.replaceChildren();
      for(const node of all?nodes:[nodes[index]]){
        if(!node.isConnected)continue;
        let rects=[node.getBoundingClientRect()];
        if(all){rects=[];for(const child of node.childNodes)if(child.nodeType===3&&child.textContent.trim()){const range=document.createRange();range.selectNodeContents(child);rects.push(...range.getClientRects());}}
        for(const r of rects){const marker=document.createElement('div');marker.dataset.selectionMarker='';marker.style.cssText=`position:fixed;left:${r.left-2}px;top:${r.top-2}px;width:${r.width+4}px;height:${r.height+4}px;border:3px solid ${colour};border-radius:3px;background:${all?'rgba(224,64,251,.13)':'rgba(37,99,235,.08)'};pointer-events:none`;markers.append(marker);}
      }
      const r=nodes[index].getBoundingClientRect();
      callout.style.left=Math.max(12,Math.min(innerWidth-302,r.left))+'px';
      const h=callout.offsetHeight||90;
      callout.style.top=Math.max(12,Math.min(innerHeight-h-70,r.bottom+10+h<innerHeight-60?r.bottom+10:r.top-h-10))+'px';
      label.textContent=(message.title||'Selection')+' · '+(all?nodes.length+' highlighted':(index+1)+'/'+nodes.length);
      if(all&&message.total>nodes.length)detail.textContent=`Showing ${nodes.length} of ${message.total} text elements. Re-scan to refresh.`;
    };
    const button=(name,text,click)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',name);b.textContent=text;b.style.cssText='min-width:30px;min-height:30px;padding:4px 8px;background:var(--surf2);color:var(--text);border:1px solid var(--border);border-radius:6px;cursor:pointer';b.onclick=click;return b;};
    bar.append(label,button('Previous match','←',()=>{index=(index+nodes.length-1)%nodes.length;update(true);}),button('Next match','→',()=>{index=(index+1)%nodes.length;update(true);}),button('Clear highlights','×',clear));
    overlay.append(markers,callout,bar);root.append(overlay);
    keyHandler=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();clear();}};document.addEventListener('keydown',keyHandler,true);
    const track=()=>update();window.addEventListener('scroll',track,true);window.addEventListener('resize',track);
    detach=()=>{window.removeEventListener('scroll',track,true);window.removeEventListener('resize',track);};
    update(true);respond({matched:nodes.length});
  });
}
