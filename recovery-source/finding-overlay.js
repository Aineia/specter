import {ghostClose,iconButton,controlIcon} from "./overlay-controls.js";
import {cancelPicker,cancelSelection,registerSelectionCleanup} from './interaction.js';
import {calloutPosition,displayFindingValue} from './finding-copy.js';
export function installFindingOverlay(getRoot) {
  let overlay,keyHandler,frame=0,detach=()=>{};
  const clear=()=>{cancelAnimationFrame(frame);frame=0;detach();overlay?.remove();overlay=null;document.removeEventListener('keydown',keyHandler,true);keyHandler=null;detach=()=>{};};
  registerSelectionCleanup(clear);
  const show=message=>{
    cancelPicker();cancelSelection();clear();
    if(message.url!==location.href||message.documentId!==String(performance.timeOrigin))return {error:'The page changed. Re-scan before locating these results.'};
    const session=Array.isArray(message.reviewItems)&&message.reviewItems.length>0;
    const items=session?message.reviewItems.flatMap(item=>(item.nodes?.length?item.nodes:[null]).map((node,index)=>({...item,id:item.id+'|element:'+index,sourceId:item.id,nodes:node?[node]:[]}))).slice(0,10000):[message];
    const selectedIndex=items.findIndex(item=>item.id===message.selectedId||item.sourceId===message.selectedId);
    if(session&&message.selectedId!=null&&selectedIndex<0)return {error:'This result is no longer available. Re-scan the page.'};
    let itemIndex=Math.max(0,selectedIndex),nodeIndex=0,nodes=[];
    const fontSelection=message.kind==='font',all=fontSelection||message.kind==='value';
    const resolve=item=>{
      const found=[];
      for(const ref of item.nodes||[]){
        let el;try{el=document.querySelector(ref.selector);}catch{}
        if(!el||el.tagName.toLowerCase()!==ref.tag||(el.textContent||'').trim().replace(/\s+/g,' ').slice(0,80)!==ref.text)continue;
        if(fontSelection&&getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g,'').trim()!==message.title)continue;
        found.push(el);
      }
      if(fontSelection&&found.length<(message.total||0)){
        const seen=new Set(found);
        for(const el of document.querySelectorAll('body *')){
          if(found.length>=500)break;
          if(seen.has(el)||el.closest('#specter-inspector,[data-specter-ui],[aria-hidden="true"]')||![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
          const style=getComputedStyle(el),r=el.getBoundingClientRect();
          if(r.width&&r.height&&style.visibility==='visible'&&style.fontFamily.split(',')[0].replace(/["']/g,'').trim()===message.title){found.push(el);seen.add(el);}
        }
      }
      return found;
    };
    nodes=resolve(items[itemIndex]);
    if(!nodes.length)return {error:'This element changed or disappeared. Re-scan to update the results.'};
    const root=getRoot();overlay=document.createElement('div');overlay.dataset.specterSelection='';overlay.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:30';
    const el=(tag,text,css)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(css)node.style.cssText=css;return node;};
    const colour=all?'#e040fb':'#2563eb',markers=el('div');
    const callout=el('div',null,'position:fixed;box-sizing:border-box;width:310px;max-width:calc(100vw - 24px);padding:12px 14px;background:#17171d;color:#fff;border:1px solid '+colour+';border-radius:12px;box-shadow:0 5px 22px #0004;font:14px/1.5 system-ui;pointer-events:none;z-index:2');
    callout.setAttribute('role','tooltip');callout.dataset.findingCallout='';
    const heading=el('strong',null,'display:block;font-size:14px;margin-bottom:5px'),context=el('p',null,'margin:0 0 7px;color:#cfccd9;font-size:12px;overflow-wrap:anywhere'),values=el('div',null,'display:flex;gap:14px;margin:8px 0'),detail=el('p',null,'margin:0');
    const arrow=el('span',null,'position:absolute;width:10px;height:10px;background:#17171d;transform:rotate(45deg);pointer-events:none');arrow.dataset.calloutArrow='';arrow.setAttribute('aria-hidden','true');const calloutHeader=el('div',null,'display:flex;align-items:center;gap:8px;margin-bottom:5px');heading.style.flex='1';heading.style.marginBottom='0';const dismiss=ghostClose(el('button'),28);dismiss.setAttribute('aria-label','Dismiss finding');dismiss.onclick=clear;dismiss.style.pointerEvents='auto';callout.style.setProperty('--surface2','#302d39');callout.style.setProperty('--accent','#a395ff');calloutHeader.append(heading,dismiss);callout.append(calloutHeader,context,values,detail,arrow);callout.hidden=fontSelection;
    const bar=el('div',null,'position:fixed;top:16px;right:16px;box-sizing:border-box;max-width:calc(100vw - 24px);width:350px;max-height:calc(100vh - 24px);overflow:hidden;padding:12px;display:flex;flex-direction:column;align-items:stretch;gap:10px;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:12px;pointer-events:auto;box-shadow:0 4px 20px #0003;font:14px system-ui');bar.setAttribute('role','region');bar.setAttribute('aria-label',session?'Page review':'Page selection');
    const label=el('span',null,'max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 4px'),counter=el('span',null,'font-size:14px;color:var(--muted);white-space:nowrap');counter.setAttribute('role','status');
    const button=(name,text,click)=>{const b=el('button',text,'min-width:34px;min-height:34px;padding:5px 9px;background:var(--surf2);color:var(--text);border:1px solid var(--border);border-radius:8px;cursor:pointer;font:14px system-ui');b.type='button';b.setAttribute('aria-label',name);b.title=name;b.onclick=click;return b;};
    const groups=[...new Set(items.map(item=>item.group||'Review'))];
    let panelPosition=null,panelDragged=false,calloutPositionOverride=null;
    const header=el('div',null,'display:flex;align-items:center;gap:6px;min-width:0');
    const categoryHeading=el('strong',null,'flex:1;font-size:16px;line-height:1.4');categoryHeading.dataset.reviewCategory='';categoryHeading.style.minWidth='0';categoryHeading.style.overflow='hidden';categoryHeading.style.textOverflow='ellipsis';categoryHeading.style.whiteSpace='nowrap';
    const groupButton=(name,icon,delta)=>{const b=iconButton(button(name,'',()=>changeCategory(delta)));b.replaceChildren(controlIcon(icon));return b;};
    const previousCategory=groupButton('Previous category','left',-1),nextCategory=groupButton('Next category','right',1);
    const close=ghostClose(button('Clear highlights','',clear));
    const categoryNavigation=el('div',null,'display:flex;align-items:center;gap:2px');
    categoryNavigation.setAttribute('role','group');categoryNavigation.setAttribute('aria-label','Switch category');
    categoryNavigation.append(el('small','Category','font-size:12px;color:var(--muted);margin-right:4px'),previousCategory,nextCategory);
    header.append(categoryHeading,categoryNavigation,close);
    const returnPanel=button('Back to Specter','Back to Specter',async()=>{
      returnPanel.disabled=true;
      try{
        const result=await chrome.runtime.sendMessage({type:'openSpecterPanel'});
        if(result?.opened)clear();
        else{returnPanel.textContent='Click Specter in the browser toolbar';returnPanel.title=result?.error||returnPanel.textContent;}
      }catch{returnPanel.textContent='Click Specter in the browser toolbar';}
      finally{returnPanel.disabled=false;}
    });
    returnPanel.style.cssText+=';align-self:flex-start;background:transparent;border-color:transparent;padding-left:0';

    const dragCard=(card,handle,save)=>{
      handle.style.cursor='grab';handle.style.touchAction='none';handle.style.pointerEvents='auto';
      handle.title='Drag to move';
      handle.addEventListener('pointerdown',event=>{
        if(event.button!==0||event.target.closest('button'))return;
        const rect=card.getBoundingClientRect(),startX=event.clientX,startY=event.clientY;
        handle.setPointerCapture(event.pointerId);handle.style.cursor='grabbing';event.preventDefault();
        const move=next=>{
          const left=Math.max(8,Math.min(innerWidth-card.offsetWidth-8,rect.left+next.clientX-startX));
          const top=Math.max(8,Math.min(innerHeight-card.offsetHeight-8,rect.top+next.clientY-startY));
          save({left,top});card.style.left=left+'px';card.style.top=top+'px';card.style.right='auto';
        };
        const finish=()=>{handle.style.cursor='grab';handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',finish);handle.removeEventListener('pointercancel',finish);};
        handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);
      });
    };
    dragCard(bar,header,position=>{panelPosition=position;panelDragged=true;});
    dragCard(callout,calloutHeader,position=>{calloutPositionOverride=position;arrow.hidden=true;});
    const list=el('div',null,'max-height:min(180px,26vh);min-height:0;flex-shrink:1;overflow-y:auto;padding:2px 6px 2px 8px;');list.setAttribute('role','list');list.setAttribute('aria-label','Suggested checks');
    const footer=el('div',null,'display:flex;align-items:center;gap:8px;padding-top:8px;border-top:1px solid var(--border)');
    counter.style.flex='1';
    const previous=button(session?'Previous finding':'Previous match','←',()=>session?step(-1):selectNode(nodeIndex-1));
    const next=button(session?'Next finding':'Next match','→',()=>session?step(1):selectNode(nodeIndex+1));
    for(const [b,name] of [[previous,'left'],[next,'right']]){iconButton(b);b.replaceChildren(controlIcon(name));}
    footer.append(counter,previous,next);header.style.flexShrink=footer.style.flexShrink='0';
    const targetStatus=el('div',null,'font-size:12px;line-height:1.45;color:var(--muted)'),statusText=el('span'),reveal=button('Show selected element','Show element',()=>{update(true);track();});targetStatus.setAttribute('role','status');targetStatus.append(statusText,reveal);reveal.style.cssText+=';margin:6px 0 0';targetStatus.hidden=true;bar.append(returnPanel,header,list,targetStatus,footer);overlay.append(markers,callout,bar);root.append(overlay);
    const describe=node=>{if(!node)return '';const text=(node.textContent||'').trim().replace(/\s+/g,' ');if(text)return text.slice(0,90);if(node.matches('a[href]')){try{const url=new URL(node.href,location.href);return 'Link · '+url.hostname+url.pathname.replace(/\/$/,'');}catch{}}return node.tagName.toLowerCase()==='button'?'Icon button':node.tagName.toLowerCase();};
    const renderInfo=()=>{
      const item=items[itemIndex];heading.textContent=item.title||'Selected element';
      const text=describe(nodes[nodeIndex]);context.textContent=text?'“'+text+'”':'';context.hidden=!text||all;
      values.replaceChildren();
      if(item.actual){for(const [title,value] of [['At scan',item.actual],[['alt','accessible-name'].includes(item.property)?'Needed':'Similar items',item.expected]]){if(!value)continue;const column=el('div',null,'flex:1;min-width:0'),caption=el('small',title,'display:block;color:#cfccd9;font-size:12px;margin-bottom:3px'),row=el('div',null,'display:flex;align-items:center;gap:6px;overflow-wrap:anywhere');if(['color','background'].includes(item.property)&&CSS.supports('color',value)){const swatch=el('i',null,'width:18px;height:14px;border:1px solid #fff6;border-radius:3px;flex:none');swatch.style.background=value;row.append(swatch);}row.append(el('span',displayFindingValue(item.property,value)));column.append(caption,row);values.append(column);}}
      values.hidden=!item.actual;
      detail.textContent=nodes.length?(item.advice||(all?'Matching elements are highlighted.':'This is the element from your scan.')):'This element changed or was removed. Use the arrows to continue, or re-scan the page.';
      if(all&&message.total>nodes.length)detail.textContent+=` Showing ${nodes.length} of ${message.total} matching elements.`;
      const local=items.map((entry,index)=>(entry.group||'Review')===(item.group||'Review')?index:-1).filter(index=>index>=0),position=local.indexOf(itemIndex),groupIndex=groups.indexOf(item.group||'Review');
      counter.hidden=session&&local.length<2;counter.textContent=session?`Finding ${position+1} of ${local.length}`:all?`${nodes.length} highlighted`:`${nodeIndex+1} of ${nodes.length}`;
      previous.style.display=next.style.display=(session?items.length<2:nodes.length<2)?'none':'inline-flex';
      previous.disabled=session?position===0&&groupIndex===0:nodes.length<2;next.disabled=session?position===local.length-1&&groupIndex===groups.length-1:nodes.length<2;
      categoryHeading.textContent=session?(item.group||'Review')+' · '+local.length:(item.title||'Selection');
      previousCategory.style.display=nextCategory.style.display=session&&groups.length>1?'inline-flex':'none';previousCategory.disabled=groupIndex===0;nextCategory.disabled=groupIndex===groups.length-1;
      previousCategory.style.opacity=previousCategory.disabled?'.4':'1';nextCategory.style.opacity=nextCategory.disabled?'.4':'1';
      list.hidden=!session;list.replaceChildren();
      if(session){const line=el('div',null,'border-left:2px solid var(--border);margin-left:4px;padding-left:9px;display:flex;flex-direction:column;gap:4px');
        const start=Math.max(0,Math.min(position-12,local.length-30));
        for(const [offset,index] of local.slice(start,start+30).entries()){
          const entry=items[index],selected=index===itemIndex,row=el('button',null,'position:relative;display:block;width:100%;text-align:left;padding:9px 10px;border:1px solid '+(selected?'var(--accent)':'transparent')+';border-radius:8px;background:'+(selected?'var(--surface2,var(--surf2))':'transparent')+';color:var(--text);font:14px/1.4 system-ui;cursor:pointer');
          row.type='button';row.setAttribute('aria-label','Review '+entry.title+' '+(start+offset+1)+' of '+local.length);if(selected)row.setAttribute('aria-current','true');
          const dot=el('span',null,'position:absolute;left:-15px;top:15px;width:8px;height:8px;border-radius:50%;background:'+(selected?'var(--accent)':'var(--bg)')+';border:1px solid var(--accent)');dot.setAttribute('aria-hidden','true');
          row.append(dot,el('strong',entry.title,'display:block;font-size:14px;font-weight:600'));
          const text=(entry.nodes?.[0]?.text||describe(resolve(entry)[0])).slice(0,55);if(text)row.append(el('span',text,'display:block;color:var(--muted);font-size:12px;overflow-wrap:anywhere'));
          if(entry.actual&&!['accessible-name','alt'].includes(entry.property))row.append(el('span',displayFindingValue(entry.property,entry.actual)+(entry.expected?' → '+displayFindingValue(entry.property,entry.expected):''),'display:block;margin-top:3px;color:var(--muted);font-size:12px;overflow-wrap:anywhere'));
          row.onmouseenter=()=>{if(!selected)row.style.borderColor='var(--accent)';};row.onmouseleave=()=>{if(!selected)row.style.borderColor='transparent';};row.onclick=()=>selectItem(index);const li=el('div');li.setAttribute('role','listitem');li.append(row);line.append(li);
        }
        list.append(line);if(local.length>30)list.append(el('small',`Showing ${start+1}–${Math.min(start+30,local.length)} of ${local.length}`,'display:block;margin:8px;color:var(--muted);font-size:12px'));
      }
      const selectedRow=list.querySelector('[aria-current="true"]');if(selectedRow){const selectedRect=selectedRow.getBoundingClientRect(),listRect=list.getBoundingClientRect();if(selectedRect.height>=list.clientHeight||selectedRect.top<listRect.top)list.scrollTop+=selectedRect.top-listRect.top-2;else if(selectedRect.bottom>listRect.bottom)list.scrollTop+=selectedRect.bottom-listRect.bottom+2;}
      for(const b of [previous,next]){b.style.opacity=b.disabled?'.4':'1';b.style.cursor=b.disabled?'default':'pointer';}

    };
    const update=(scroll=false)=>{
      const node=nodes[nodeIndex],valid=node?.isConnected;if(scroll&&valid&&node.getBoundingClientRect().width&&node.getBoundingClientRect().height)node.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      const fragment=document.createDocumentFragment();
      const regions=new Map();
      for(const current of all?nodes:valid?[node]:[]){
        if(!current.isConnected)continue;
        let rects=[current.getBoundingClientRect()],owner=current;
        if(fontSelection){
          while(owner.parentElement&&!owner.matches('p,h1,h2,h3,h4,h5,h6,li,button,a,label,blockquote,pre')){
            const parent=owner.parentElement,currentDisplay=getComputedStyle(owner).display,parentDisplay=getComputedStyle(parent).display;
            if(currentDisplay.startsWith('inline')||currentDisplay==='contents'||parentDisplay.startsWith('inline')||parentDisplay==='contents'||(owner.tagName==='SPAN'&&parent.tagName==='SPAN'))owner=parent;else break;
          }
          rects=[owner.getBoundingClientRect()];
        }
        for(const r of rects){if(!r.width||!r.height||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
          if(fontSelection){const previous=regions.get(owner);regions.set(owner,previous?{left:Math.min(previous.left,r.left),top:Math.min(previous.top,r.top),right:Math.max(previous.right,r.right),bottom:Math.max(previous.bottom,r.bottom)}:{left:r.left,top:r.top,right:r.right,bottom:r.bottom});}
          else regions.set(current,{left:r.left,top:r.top,right:r.right,bottom:r.bottom});
        }
      }
      for(const r of regions.values()){const thickness=fontSelection?2:4,pad=fontSelection?4:6;const marker=el('div',null,`position:fixed;box-sizing:border-box;left:${r.left-pad}px;top:${r.top-pad}px;width:${r.right-r.left+pad*2}px;height:${r.bottom-r.top+pad*2}px;border:${thickness}px solid ${colour};border-radius:6px;background:${all?'rgba(224,64,251,.07)':'rgba(37,99,235,.08)'};pointer-events:none`);marker.dataset.selectionMarker='';fragment.append(marker);}
      markers.replaceChildren(fragment);
      if(!valid){detail.textContent='This element changed or was removed. Use the arrows to continue, or re-scan the page.';}
      const r=valid?node.getBoundingClientRect():{left:innerWidth/2,top:120,bottom:120,right:innerWidth/2,width:0,height:0};
      let hidden=!valid||!r.width||!r.height||!!node?.closest('[inert],[hidden],[aria-hidden="true"]');
      if(valid&&!hidden){try{if(node.checkVisibility&&!node.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))hidden=true;}catch{}}
      const inViewport=!hidden&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;
      callout.hidden=fontSelection||!inViewport;arrow.hidden=callout.hidden;
      targetStatus.hidden=all||inViewport;reveal.hidden=hidden||!valid;
      statusText.textContent=!valid?'This element was removed. Re-run the audit to update the results.':hidden?'This element is hidden at the current page size. Re-run the audit.':'This element is off-screen.';
      const barWidth=bar.offsetWidth,barHeight=bar.offsetHeight,margin=12;
      const overlap=position=>Math.max(0,Math.min(position.left+barWidth,r.right+8)-Math.max(position.left,r.left-8))*Math.max(0,Math.min(position.top+barHeight,r.bottom+8)-Math.max(position.top,r.top-8));
      const positions=[{left:Math.max(margin,innerWidth-barWidth-margin),top:margin},{left:margin,top:margin},{left:Math.max(margin,innerWidth-barWidth-margin),top:Math.max(margin,innerHeight-barHeight-margin)},{left:margin,top:Math.max(margin,innerHeight-barHeight-margin)}];
      if(!panelPosition||scroll&&!panelDragged){
        const current=panelPosition||positions[0];
        panelPosition=inViewport&&overlap(current)>0?positions.reduce((best,candidate)=>overlap(candidate)<overlap(best)?candidate:best,current):current;
      }
      const dockPosition={left:Math.max(margin,Math.min(innerWidth-barWidth-margin,panelPosition.left)),top:Math.max(margin,Math.min(innerHeight-barHeight-margin,panelPosition.top))};
      bar.style.right='auto';bar.style.left=dockPosition.left+'px';bar.style.top=dockPosition.top+'px';
      const pos=calloutPosition(r,callout.offsetWidth||310,callout.offsetHeight||120,innerWidth,innerHeight,r.left<bar.getBoundingClientRect().left-320?16:bar.getBoundingClientRect().bottom+12);
      const dock=bar.getBoundingClientRect();
      if(pos.left+callout.offsetWidth>dock.left&&pos.left<dock.right&&pos.top<dock.bottom&&pos.top+callout.offsetHeight>dock.top){
        if(dock.left>callout.offsetWidth+24)pos.left=dock.left-callout.offsetWidth-12;
        else pos.top=Math.max(12,Math.min(innerHeight-callout.offsetHeight-12,dock.bottom+12));
      }
      if(calloutPositionOverride){
        pos.left=Math.max(8,Math.min(innerWidth-callout.offsetWidth-8,calloutPositionOverride.left));
        pos.top=Math.max(8,Math.min(innerHeight-callout.offsetHeight-8,calloutPositionOverride.top));
        arrow.hidden=true;
      }
      pos.arrow=Math.max(16,Math.min(callout.offsetWidth-16,r.left+r.width/2-pos.left));
      callout.style.left=pos.left+'px';callout.style.top=pos.top+'px';callout.dataset.placement=pos.side;
      arrow.style.left=pos.arrow+'px';arrow.style.top=pos.side==='bottom'?'-6px':'auto';arrow.style.bottom=pos.side==='top'?'-6px':'auto';
      arrow.style.borderTop=pos.side==='bottom'?'1px solid '+colour:'0';arrow.style.borderLeft=pos.side==='bottom'?'1px solid '+colour:'0';arrow.style.borderBottom=pos.side==='top'?'1px solid '+colour:'0';arrow.style.borderRight=pos.side==='top'?'1px solid '+colour:'0';
    };
    function changeCategory(delta){const group=groups[groups.indexOf(items[itemIndex].group||'Review')+delta];if(group)selectItem(items.findIndex(item=>(item.group||'Review')===group));}
    function step(direction){const item=items[itemIndex],local=items.map((entry,index)=>(entry.group||'Review')===(item.group||'Review')?index:-1).filter(index=>index>=0),position=local.indexOf(itemIndex),target=local[position+direction];if(target!=null){selectItem(target);return;}const group=groups[groups.indexOf(item.group||'Review')+direction];if(!group)return;const candidates=items.map((entry,index)=>(entry.group||'Review')===group?index:-1).filter(index=>index>=0);selectItem(direction>0?candidates[0]:candidates.at(-1));}
    function selectNode(index){if(!nodes.length)return;nodeIndex=(index+nodes.length)%nodes.length;renderInfo();update(true);}
    function selectItem(index){calloutPositionOverride=null;itemIndex=Math.max(0,Math.min(items.length-1,index));nodes=resolve(items[itemIndex]);nodeIndex=0;renderInfo();update(true);watch();track();}
    keyHandler=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();clear();}};document.addEventListener('keydown',keyHandler,true);
    let animations=[],refreshMotion=true,lastDraw=0,dirty=true;
    const related=target=>target&&(all?nodes.slice(0,8):nodes).some(node=>node===target||target.contains?.(node));
    const draw=now=>{frame=0;if(!overlay||document.hidden)return;
      if(now-lastDraw>=(fontSelection?80:32)){
        if(refreshMotion){animations=document.getAnimations().filter(animation=>related(animation.effect?.target));refreshMotion=false;}
        if(dirty){lastDraw=now;update();dirty=false;}
      }
      if(animations.some(animation=>animation.playState==='running'))dirty=true;
      if(dirty)frame=requestAnimationFrame(draw);
    };
    const track=()=>{dirty=true;if(!frame&&!document.hidden)frame=requestAnimationFrame(draw);};
    const motion=event=>{if(related(event.target)){refreshMotion=true;track();}};
    const resize=new ResizeObserver(track),mutations=new MutationObserver(()=>{if(!nodes[nodeIndex]?.isConnected){const found=resolve(items[itemIndex]);if(found.length){nodes=found;nodeIndex=0;renderInfo();watch();}}refreshMotion=true;track();});
    const watch=()=>{resize.disconnect();mutations.disconnect();const watched=new Set();for(const selected of all?nodes.slice(0,8):nodes){let current=selected;for(let i=0;current&&i<12;i++,current=current.parentElement){if(watched.has(current))continue;watched.add(current);resize.observe(current);mutations.observe(current,{attributes:true,childList:true,characterData:current===selected,subtree:current===selected});}}refreshMotion=true;};
    const visibility=()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else{refreshMotion=true;track();}};
    window.addEventListener('scroll',track,true);window.addEventListener('resize',track);document.addEventListener('load',track,true);document.addEventListener('animationstart',motion,true);document.addEventListener('transitionrun',motion,true);document.addEventListener('visibilitychange',visibility);document.fonts?.addEventListener('loadingdone',track);
    detach=()=>{resize.disconnect();mutations.disconnect();window.removeEventListener('scroll',track,true);window.removeEventListener('resize',track);document.removeEventListener('load',track,true);document.removeEventListener('animationstart',motion,true);document.removeEventListener('transitionrun',motion,true);document.removeEventListener('visibilitychange',visibility);document.fonts?.removeEventListener('loadingdone',track);};
    watch();track();
    nodeIndex=Math.max(0,nodes.findIndex(node=>{const r=node.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;}));renderInfo();update(true);return {matched:nodes.length,findings:items.length};
  };
  chrome.runtime.onMessage.addListener((message,sender,respond)=>{if(message?.type==='showReviewFinding')respond(show(message));});
  return {show,clear};
}
