import {ghostClose} from "./overlay-controls.js";
import {cancelPicker,registerSelectionCleanup} from './interaction.js';
import {calloutPosition,displayFindingValue} from './finding-copy.js';
export function installFindingOverlay(getRoot) {
  let overlay,keyHandler,frame=0,detach=()=>{};
  const clear=()=>{cancelAnimationFrame(frame);frame=0;detach();overlay?.remove();overlay=null;document.removeEventListener('keydown',keyHandler,true);keyHandler=null;detach=()=>{};};
  registerSelectionCleanup(clear);
  const show=message=>{
    cancelPicker();clear();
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
    const arrow=el('span',null,'position:absolute;width:10px;height:10px;background:#17171d;transform:rotate(45deg);pointer-events:none');arrow.dataset.calloutArrow='';arrow.setAttribute('aria-hidden','true');callout.append(heading,context,values,detail,arrow);
    const bar=el('div',null,'position:fixed;top:16px;left:50%;transform:translateX(-50%);box-sizing:border-box;max-width:calc(100vw - 24px);width:max-content;padding:8px;display:flex;flex-wrap:wrap;align-items:center;gap:7px;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:12px;pointer-events:auto;box-shadow:0 4px 20px #0003;font:14px system-ui');bar.setAttribute('role','region');bar.setAttribute('aria-label',session?'Page review':'Page selection');
    const label=el('span',null,'max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 4px'),counter=el('span',null,'font-size:14px;color:var(--muted);white-space:nowrap');counter.setAttribute('role','status');
    const button=(name,text,click)=>{const b=el('button',text,'min-width:34px;min-height:34px;padding:5px 9px;background:var(--surf2);color:var(--text);border:1px solid var(--border);border-radius:8px;cursor:pointer;font:14px system-ui');b.type='button';b.setAttribute('aria-label',name);b.title=name;b.onclick=click;return b;};
    let category;
    const groups=[...new Set(items.map(item=>item.group||'Review'))];
    if(session&&groups.length>1){
      category=el('select',null,'max-width:160px;padding:7px 8px;min-height:34px;border:1px solid var(--border);border-radius:8px;background:var(--surf2);color:var(--text);font:14px system-ui');category.setAttribute('aria-label','Finding category');
      for(const group of groups){const option=el('option',group+' ('+items.filter(item=>(item.group||'Review')===group).length+')');option.value=group;category.append(option);}
      category.onchange=()=>selectItem(items.findIndex(item=>(item.group||'Review')===category.value));bar.append(category);
    }else bar.append(label);
    bar.append(counter);
    const previous=button(session?'Previous finding':'Previous match','←',()=>session?step(-1):selectNode(nodeIndex-1));
    const next=button(session?'Next finding':'Next match','→',()=>session?step(1):selectNode(nodeIndex+1));
    const cycle=button('Next matching element','',()=>selectNode(nodeIndex+1));
    const close=ghostClose(button('Clear highlights','',clear));
    bar.append(previous,next,cycle,close);overlay.append(markers,callout,bar);root.append(overlay);
    const renderInfo=()=>{
      const item=items[itemIndex];heading.textContent=item.title||'Selected element';
      const text=(nodes[nodeIndex]?.textContent||'').trim().replace(/\s+/g,' ').slice(0,90);context.textContent=text?'“'+text+'”':'';context.hidden=!text||all;
      values.replaceChildren();
      if(item.actual){for(const [title,value] of [['At scan',item.actual],['Similar items',item.expected]]){if(!value)continue;const column=el('div',null,'flex:1;min-width:0'),caption=el('small',title,'display:block;color:#cfccd9;font-size:12px;margin-bottom:3px'),row=el('div',null,'display:flex;align-items:center;gap:6px;overflow-wrap:anywhere');if(['color','background'].includes(item.property)&&CSS.supports('color',value)){const swatch=el('i',null,'width:18px;height:14px;border:1px solid #fff6;border-radius:3px;flex:none');swatch.style.background=value;row.append(swatch);}row.append(el('span',displayFindingValue(item.property,value)));column.append(caption,row);values.append(column);}}
      values.hidden=!item.actual;
      detail.textContent=nodes.length?(item.advice||(all?'Matching elements are highlighted.':'This is the element from your scan.')):'This element changed or was removed. Use the arrows to continue, or re-scan the page.';
      if(all&&message.total>nodes.length)detail.textContent+=` Showing ${nodes.length} of ${message.total} matching elements.`;
      if(category)category.value=item.group||'Review';else label.textContent=session?item.group||'Review':item.title||'Selection';
      const local=items.map((entry,index)=>(entry.group||'Review')===(item.group||'Review')?index:-1).filter(index=>index>=0),position=local.indexOf(itemIndex),groupIndex=groups.indexOf(item.group||'Review');
      counter.hidden=session&&local.length<2;counter.textContent=session?`${position+1} of ${local.length}`:all?`${nodes.length} highlighted`:`${nodeIndex+1} of ${nodes.length}`;
      previous.hidden=next.hidden=session?items.length<2:nodes.length<2;
      previous.disabled=session?position===0&&groupIndex===0:nodes.length<2;next.disabled=session?position===local.length-1&&groupIndex===groups.length-1:nodes.length<2;
      if(session){const nextGroup=position===local.length-1&&groupIndex<groups.length-1,previousGroup=position===0&&groupIndex>0;next.setAttribute('aria-label',nextGroup?'Next category':'Next finding');next.title=nextGroup?'Next: '+groups[groupIndex+1]:'Next finding';next.textContent=nextGroup?'Next category →':'→';previous.setAttribute('aria-label',previousGroup?'Previous category':'Previous finding');previous.title=previousGroup?'Previous: '+groups[groupIndex-1]:'Previous finding';}
      for(const b of [previous,next]){b.style.opacity=b.disabled?'.4':'1';b.style.cursor=b.disabled?'default':'pointer';}
      cycle.hidden=!session||nodes.length<2;cycle.textContent=`Element ${nodeIndex+1} of ${nodes.length} ↻`;
    };
    const update=(scroll=false)=>{
      const node=nodes[nodeIndex],valid=node?.isConnected;if(scroll&&valid)node.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      const fragment=document.createDocumentFragment();
      for(const current of all?nodes:valid?[node]:[]){
        if(!current.isConnected)continue;let rects=[current.getBoundingClientRect()];
        if(fontSelection){rects=[];for(const child of current.childNodes)if(child.nodeType===3&&child.textContent.trim()){const range=document.createRange();range.selectNodeContents(child);rects.push(...range.getClientRects());}}
        for(const r of rects){if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;const marker=el('div',null,`position:fixed;box-sizing:border-box;left:${r.left-6}px;top:${r.top-6}px;width:${r.width+12}px;height:${r.height+12}px;border:4px solid ${colour};border-radius:6px;background:${all?'rgba(224,64,251,.13)':'rgba(37,99,235,.08)'};pointer-events:none`);marker.dataset.selectionMarker='';fragment.append(marker);}
      }
      markers.replaceChildren(fragment);
      if(!valid){detail.textContent='This element changed or was removed. Use the arrows to continue, or re-scan the page.';}
      const r=valid?node.getBoundingClientRect():{left:innerWidth/2,top:120,bottom:120,width:0};
      const pos=calloutPosition(r,callout.offsetWidth||310,callout.offsetHeight||120,innerWidth,innerHeight,bar.getBoundingClientRect().bottom+12);
      callout.style.left=pos.left+'px';callout.style.top=pos.top+'px';callout.dataset.placement=pos.side;
      arrow.style.left=pos.arrow+'px';arrow.style.top=pos.side==='bottom'?'-6px':'auto';arrow.style.bottom=pos.side==='top'?'-6px':'auto';
      arrow.style.borderTop=pos.side==='bottom'?'1px solid '+colour:'0';arrow.style.borderLeft=pos.side==='bottom'?'1px solid '+colour:'0';arrow.style.borderBottom=pos.side==='top'?'1px solid '+colour:'0';arrow.style.borderRight=pos.side==='top'?'1px solid '+colour:'0';
    };
    function step(direction){const item=items[itemIndex],local=items.map((entry,index)=>(entry.group||'Review')===(item.group||'Review')?index:-1).filter(index=>index>=0),position=local.indexOf(itemIndex),target=local[position+direction];if(target!=null){selectItem(target);return;}const group=groups[groups.indexOf(item.group||'Review')+direction];if(!group)return;const candidates=items.map((entry,index)=>(entry.group||'Review')===group?index:-1).filter(index=>index>=0);selectItem(direction>0?candidates[0]:candidates.at(-1));}
    function selectNode(index){if(!nodes.length)return;nodeIndex=(index+nodes.length)%nodes.length;renderInfo();update(true);}
    function selectItem(index){itemIndex=Math.max(0,Math.min(items.length-1,index));nodes=resolve(items[itemIndex]);nodeIndex=0;renderInfo();update(true);}
    keyHandler=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();clear();}};document.addEventListener('keydown',keyHandler,true);
    const track=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;update();});};window.addEventListener('scroll',track,true);window.addEventListener('resize',track);detach=()=>{window.removeEventListener('scroll',track,true);window.removeEventListener('resize',track);};
    nodeIndex=Math.max(0,nodes.findIndex(node=>{const r=node.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;}));renderInfo();update(true);return {matched:nodes.length,findings:items.length};
  };
  chrome.runtime.onMessage.addListener((message,sender,respond)=>{if(message?.type==='showReviewFinding')respond(show(message));});
  return {show,clear};
}
