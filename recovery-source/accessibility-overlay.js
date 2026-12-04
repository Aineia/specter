import {ghostClose} from "./overlay-controls.js";
// A small, explainable map, not a claim of a complete accessibility audit.
export function createAccessibilityOverlay({getRoot,onClose,onReview}) {
  let host,frame=0,entries=[];let detach=()=>{};
  const hide=()=>{cancelAnimationFrame(frame);frame=0;detach();detach=()=>{};host?.remove();host=null;entries=[];};
  const show=()=>{
    hide();const root=getRoot();host=document.createElement('div');host.dataset.accessibilityMap='';host.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:25';
    const el=(tag,text,style)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(style)n.style.cssText=style;return n;};
    const visible=n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width&&r.height&&s.visibility==='visible'&&!n.closest('[aria-hidden="true"],[inert],#specter-inspector');};
    const name=n=>{const ids=(n.getAttribute('aria-labelledby')||'').trim().split(/\s+/).map(id=>document.getElementById(id)?.textContent||'').join(' ').trim();return ids||n.getAttribute('aria-label')?.trim()||n.textContent?.trim()||n.querySelector('img[alt]')?.getAttribute('alt')?.trim()||n.getAttribute('title')?.trim()||'';};
    const ref=n=>{if(n.id&&document.querySelectorAll('#'+CSS.escape(n.id)).length===1)return '#'+CSS.escape(n.id);const parts=[];for(let x=n;x&&x!==document.documentElement;x=x.parentElement){let index=1;for(let p=x.previousElementSibling;p;p=p.previousElementSibling)if(p.tagName===x.tagName)index++;parts.unshift(x.tagName.toLowerCase()+':nth-of-type('+index+')');}return 'html > '+parts.join(' > ');};
    let sequence=0;
    const add=(node,title,advice,issue=false)=>{if(entries.length>=400){if(issue){const index=entries.findIndex(item=>!item.issue);if(index>=0)entries.splice(index,1);else return;}else return;}entries.push({node,title,advice,issue,group:issue?'Accessibility':'Page structure',id:'accessibility-'+sequence++});};
    let previous=0,headingCount=0,headingsRead=0;
    for(const n of document.querySelectorAll('h1,h2,h3,h4,h5,h6')){
      if(++headingsRead>5000)break;
      if(!visible(n))continue;headingCount++;const level=Number(n.tagName[1]),text=name(n);
      if(!text)add(n,'Empty heading','Give this heading a clear title so people can understand this section.',true);
      else if(previous&&level>previous+1)add(n,'Heading level jumps from '+previous+' to '+level,'This heading skips a level. Check the page outline; use the next level when it starts a subsection. Choose heading levels for structure rather than text size.',true);
      else add(n,'Heading '+level,level===1?'This is a main heading. Check that it describes the page. Use lower heading levels for sections beneath it.':'This is a section heading. Check that it sits beneath the right parent heading and describes the content that follows.');
      previous=level;
    }
    let checked=0;
    for(const n of document.querySelectorAll('img,input,select,textarea,button,a[href],[role="button"]')){
      if(++checked>5000)break;if(!visible(n))continue;
      if(n.tagName==='IMG'){if(!n.hasAttribute('alt'))add(n,'Image needs a description','Add a short alt description if this image conveys information. For decoration, use alt="" so assistive technology can skip it.',true);continue;}
      if(['INPUT','SELECT','TEXTAREA'].includes(n.tagName)){
        if(['hidden','submit','button','image','reset'].includes(n.type))continue;
        const labels=[...(n.labels||[])].some(label=>label.textContent.trim());
        if(!labels&&!n.getAttribute('aria-label')?.trim()&&!(n.getAttribute('aria-labelledby')||'').split(/\s+/).some(id=>document.getElementById(id)?.textContent.trim())&&!n.title.trim())add(n,'Field needs a label','Add a visible label linked to this field. Placeholder text alone disappears while typing and is not a dependable label.',true);
      }else if(!name(n))add(n,'Control needs a name','Give this control visible text or a descriptive aria-label so people know what it does.',true);
    }
    const issues=entries.filter(item=>item.issue),panel=el('section',null,'position:fixed;top:16px;left:50%;transform:translateX(-50%);box-sizing:border-box;width:410px;max-width:calc(100vw - 24px);padding:12px 14px;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:12px;box-shadow:0 5px 24px #0003;pointer-events:auto;font:14px/1.5 system-ui');panel.setAttribute('aria-label','Accessibility guide');
    const header=el('div',null,'display:flex;align-items:center;gap:12px;margin-bottom:5px'),title=el('strong','Accessibility review','font-size:14px;flex:1'),close=el('button','×','width:32px;height:32px;border:1px solid var(--border);border-radius:8px;background:var(--surf2);color:var(--text);cursor:pointer;font:20px system-ui');ghostClose(close);close.setAttribute('aria-label','Close accessibility overlay');close.onclick=()=>{hide();onClose();};header.append(title,close);
    const summary=el('p',issues.length?`${issues.length} ${issues.length===1?'item needs':'items need'} a look · ${headingCount} headings mapped`:`${headingCount} headings mapped · Nothing flagged by these checks`,'margin:0 0 7px;font-size:14px');summary.setAttribute('role','status');
    const intro=el('p','Blue labels show the page’s heading structure. Select a label to see what to check. Orange marks need a closer look.','margin:0;color:var(--muted);font-size:12px');
    const more=el('details',null,'margin-top:8px;color:var(--muted);font-size:12px'),moreTitle=el('summary','What is checked?','cursor:pointer'),moreText=el('p','Heading order, image descriptions and control labels in this document. Embedded frames are not included. This does not check every accessibility requirement; contrast, keyboard use and screen-reader behaviour need separate review.','margin:6px 0 0');more.append(moreTitle,moreText);panel.append(header,summary,intro,more);if(entries.length>=400||checked>5000||headingsRead>5000)panel.append(el('p','Map limit reached. Only part of this document is shown.','margin:8px 0 0;font-size:12px;color:var(--muted)'));
    const open=entry=>{
      const ordered=[...issues,...entries.filter(item=>!item.issue)];
      const reviewItems=ordered.filter(item=>item.node.isConnected).map(item=>({...item,node:undefined,issue:undefined,nodes:[{selector:ref(item.node),tag:item.node.tagName.toLowerCase(),text:(item.node.textContent||'').trim().replace(/\s+/g,' ').slice(0,80)}]}));
      hide();onReview({type:'showReviewFinding',url:location.href,documentId:String(performance.timeOrigin),reviewItems,selectedId:entry.id});
    };
    if(issues.length){const review=el('button','Review '+issues.length+(issues.length===1?' item':' items'),'margin-top:10px;padding:8px 12px;border:0;border-radius:8px;background:var(--accent);color:var(--bg);font:600 14px system-ui;cursor:pointer');review.type='button';review.onclick=()=>open(issues[0]);panel.append(review);}
    const markers=el('div');host.append(markers,panel);root.append(host);
    const draw=()=>{
      frame=0;const fragment=document.createDocumentFragment();
      for(const entry of entries){if(!entry.node.isConnected)continue;const r=entry.node.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;const colour=entry.issue?'#b45309':'#2563eb',box=el('div',null,`position:fixed;left:${r.left-3}px;top:${r.top-3}px;width:${r.width+6}px;height:${r.height+6}px;box-sizing:border-box;border:2px solid ${colour};border-radius:5px;background:${entry.issue?'#b453090c':'#2563eb08'};pointer-events:none`),label=el('button',entry.title,'position:absolute;left:0;top:-2px;transform:translateY(-100%);max-width:240px;padding:3px 6px;border:0;border-radius:5px 5px 0 0;color:white;background:'+colour+';font:600 12px system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;pointer-events:auto');label.type='button';label.setAttribute('aria-label','Review '+entry.title);label.onclick=()=>open(entry);box.append(label);fragment.append(box);}
      markers.replaceChildren(fragment);
    };
    const track=()=>{if(!frame)frame=requestAnimationFrame(draw);},escape=event=>{if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();hide();onClose();}};
    window.addEventListener('scroll',track,true);window.addEventListener('resize',track);document.addEventListener('keydown',escape,true);detach=()=>{window.removeEventListener('scroll',track,true);window.removeEventListener('resize',track);document.removeEventListener('keydown',escape,true);};draw();
  };
  return {show,hide};
}
