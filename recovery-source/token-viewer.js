import {lucideMarkup} from './lucide-icons.js';
import {ghostClose} from './overlay-controls.js';
import {cancelPicker,cancelSelection} from './interaction.js';
import {watchTheme} from './theme.js';

// A read-only view of the saved CSSOM snapshot; no extra document scans.
export function installTokenViewer(onOpen,getTheme,onLocate){
  let host,dialog,unwatch=()=>{},previousFocus;
  const clear=()=>{unwatch();unwatch=()=>{};if(dialog?.open)dialog.close();host?.remove();host=dialog=null;if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});previousFocus=null;};
  const show=message=>{
    if(message.url!==location.href||message.documentId!==String(performance.timeOrigin))return {error:'The page changed. Refresh page values first.'};
    const graph=message.graph;if(!Array.isArray(graph?.tokens))return {error:'Refresh page values first.'};
    cancelPicker();cancelSelection();clear();onOpen();previousFocus=document.activeElement;
    host=document.createElement('div');host.dataset.specterUi='';const root=host.attachShadow({mode:'open'});
    const style=document.createElement('style');style.textContent=`
      :host{all:initial}*{box-sizing:border-box}dialog{--bg:#fff;--soft:#f5f4f9;--ink:#191820;--muted:#625e70;--line:#e4e1ee;--accent:#604cdb;color-scheme:light;position:fixed;inset:0;margin:auto;padding:0;width:min(1040px,calc(100vw - 32px));height:min(760px,calc(100dvh - 40px));max-width:none;max-height:none;border:1px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink);font:14px/1.5 system-ui;box-shadow:0 20px 80px #0004;overflow:hidden}dialog[data-theme=dark]{--bg:#191820;--soft:#26232e;--ink:#f7f5ff;--muted:#c0b9cf;--line:#494252;--accent:#b5a5ff;color-scheme:dark}dialog::backdrop{background:#12101966}header{display:flex;align-items:center;gap:12px;padding:18px 22px;border-bottom:1px solid var(--line)}h2{font-size:20px;line-height:1.3;margin:0;flex:1}button,input{font:inherit;color:inherit}button{cursor:pointer}button:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}.layout{display:grid;grid-template-columns:300px minmax(0,1fr);height:calc(100% - 72px)}aside{border-right:1px solid var(--line);display:flex;flex-direction:column;min-height:0;padding:16px 10px 0}.search{margin:0 6px 10px;padding:9px 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);min-width:0}.count{margin:0 8px 10px;color:var(--muted);font-size:12px}nav{overflow:auto;min-height:0;padding:2px 6px 16px}.name{display:block;width:100%;border:0;border-radius:7px;background:transparent;text-align:left;padding:9px 10px;overflow-wrap:anywhere;line-height:1.4}.name:hover,.name[aria-current=true]{background:var(--soft)}.name[aria-current=true]{color:var(--accent);font-weight:600}.detail{overflow:auto;min-width:0;padding:22px}.detail h3{margin:0 0 16px;font:600 17px/1.5 ui-monospace,monospace;overflow-wrap:anywhere}h4{font-size:14px;margin:22px 0 8px}.note{font-size:12px;color:var(--muted);margin:8px 0}.value{display:block;padding:9px 12px;border:1px solid var(--line);border-radius:8px;margin:8px 0;white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.5 ui-monospace,monospace}.links{display:flex;flex-wrap:wrap;gap:6px}.link{border:1px solid var(--line);border-radius:7px;background:var(--soft);padding:6px 9px;overflow-wrap:anywhere;font:14px/1.5 ui-monospace,monospace}.link:disabled{opacity:.6;cursor:default}.definition{border-top:1px solid var(--line);padding:12px 0}.definition small{display:block;font-size:12px;color:var(--muted);overflow-wrap:anywhere}.definition code{white-space:pre-wrap;overflow-wrap:anywhere}.empty{padding:10px;color:var(--muted)}details{font-size:12px;color:var(--muted)}summary{cursor:pointer}@media(max-width:600px){header{padding:14px}h2{font-size:18px}.layout{grid-template-columns:1fr;grid-template-rows:180px minmax(0,1fr)}aside{border-right:0;border-bottom:1px solid var(--line);padding-top:10px}.detail{padding:16px}dialog{width:calc(100vw - 16px);height:calc(100dvh - 16px);border-radius:12px}}
    `;
    const el=(tag,text,className)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(className)node.className=className;return node;};
    dialog=el('dialog');dialog.setAttribute('aria-labelledby','variables-title');
    const header=el('header'),title=el('h2','CSS variables');title.id='variables-title';const close=ghostClose(el('button'));close.setAttribute('aria-label','Close CSS variables');close.onclick=clear;header.append(title,close);
    const layout=el('div',null,'layout'),aside=el('aside'),search=el('input',null,'search');search.type='search';search.placeholder='Search names or values';search.setAttribute('aria-label','Search CSS variables');search.autofocus=true;
    const count=el('p',null,'count');count.setAttribute('role','status');const list=el('nav');list.setAttribute('aria-label','CSS variables');const detail=el('section',null,'detail');detail.setAttribute('aria-label','Variable details');
    aside.append(search,count,list);layout.append(aside,detail);dialog.append(header,layout);root.append(style,dialog);document.documentElement.append(host);
    if(message.mode==='differences'){
      title.textContent='Reference differences';close.setAttribute('aria-label','Close differences');
      aside.hidden=true;layout.classList.add('styles-layout');
      style.textContent+=' [hidden]{display:none!important}.styles-layout{display:block;height:calc(100% - 65px)}.styles-layout .detail{height:100%;padding:0 20px 20px}header{padding:14px 20px;min-height:64px}table{width:100%;border-collapse:collapse;table-layout:fixed;margin:8px 0 20px}th,td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:middle;overflow-wrap:anywhere}th{background:var(--soft);font-size:12px;font-weight:600}th:nth-child(1){width:23%}th:nth-child(2){width:25%}th:nth-child(3){width:34%}th:nth-child(4){width:18%}h3{font:600 16px system-ui!important;margin:18px 0 6px!important}.diff-value{display:inline-flex;align-items:center;gap:6px;margin:2px 6px 2px 0}.diff-value i{display:inline-block;width:16px;height:16px;flex-shrink:0;border:1px solid var(--line);border-radius:3px}.reference-scale{margin:8px 0 12px;font-size:12px}.reference-scale>div{padding:8px 0;display:flex;flex-wrap:wrap;gap:6px}.location-caption{display:block;color:var(--muted);font-size:12px;margin-top:3px}.locate-action{background:var(--soft);border:1px solid var(--line);border-radius:6px;padding:7px 10px;white-space:normal}.locate-action:hover{border-color:var(--accent)}.modal-status{margin:8px 0;color:var(--muted);font-size:12px}';
      const valueNode=(value,colour)=>{const span=el('span',null,'diff-value');if(colour&&CSS.supports('color',String(value))){const swatch=el('i');swatch.style.background=value;span.append(swatch);}span.append(document.createTextNode(String(value)));return span;};
      const status=el('p',null,'modal-status');status.setAttribute('role','status');detail.append(status);
      for(const category of ['Colour','Text size','Spacing','Corner radius']){
        const entries=(message.differences||[]).filter(entry=>entry.label===category);if(!entries.length)continue;
        detail.append(el('h3',category));
        const scale=message.referenceScales?.[category]||[];
        const reference=el('details',null,'reference-scale'),summary=el('summary','Saved '+category.toLowerCase()+' values'),palette=el('div');
        for(const value of scale)palette.append(valueNode(typeof value==='number'?value+'px':value,category==='Colour'));
        reference.append(summary,palette);detail.append(reference);
        const table=el('table'),head=el('thead'),row=el('tr');
        for(const label of ['Current page','Reference comparison','Where','Locate']){const th=el('th',label);th.scope='col';row.append(th);}head.append(row);table.append(head);
        const body=el('tbody');
        for(const {item} of entries){
          const tr=el('tr'),actual=el('td'),expected=el('td'),location=el('td'),action=el('td');actual.append(valueNode(item.value,category==='Colour'));
          expected.append(el('span','Not in saved values'));
          if(category!=='Colour'&&scale.length){const value=parseFloat(item.value),nearest=scale.reduce((best,candidate)=>Math.abs(candidate-value)<Math.abs(best-value)?candidate:best,scale[0]);expected.append(el('small','Nearest scale value '+nearest+'px','location-caption'));}
          const sample=item.nodes?.[0];location.title=sample?.selector||'';location.append(el('span',sample?.text||sample?.tag||'Page element'),el('small',item.count+' element'+(item.count===1?'':'s')+(item.count>(item.nodes?.length||0)?' · first '+item.nodes.length+' available':''),'location-caption'));
          const locate=el('button','Show on page','locate-action');locate.type='button';locate.disabled=!item.nodes?.length;locate.title='Highlight matching elements';
          locate.onclick=async()=>{
            locate.disabled=true;
            try{
              const result=await onLocate({type:'showReviewFinding',url:message.url,documentId:message.documentId,nodes:item.nodes,title:category+' · '+item.value,actual:item.value,expected:'Value from the saved '+category.toLowerCase()+' set',advice:'This value is outside the saved reference. Check the element’s role before changing it.'});
              if(result?.matched)clear();else status.textContent=result?.error||'Element unavailable. Compare the page again.';
            }catch{status.textContent='Could not locate the element. Refresh and compare again.';}
            finally{locate.disabled=false;}
          };
          action.append(locate);tr.append(actual,expected,location,action);body.append(tr);
        }
        table.append(body);detail.append(table);
      }
      dialog.addEventListener('cancel',event=>{event.preventDefault();clear();});
      dialog.addEventListener('click',event=>{const r=dialog.getBoundingClientRect();if(event.target===dialog&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))clear();});
      unwatch=watchTheme(getTheme,theme=>dialog?.setAttribute('data-theme',theme));dialog.showModal();close.focus();return {opened:true};
    }
    const tokens=graph.tokens.slice(0,600),byName=new Map(tokens.map(token=>[token.name,token]));let selected;
    const select=name=>{const token=byName.get(name);if(!token)return;selected=name;detail.replaceChildren();detail.append(el('h3',name));
      const links=(label,names)=>{detail.append(el('h4',label));if(!names.length){detail.append(el('p',label==='Uses'?'No variable references.':'No readable references in this scan.','note'));return;}const group=el('div',null,'links');for(const ref of names){const b=el('button',ref,'link');b.type='button';b.disabled=!byName.has(ref);b.title=b.disabled?'Definition not available in this scan':'Open '+ref;b.onclick=()=>{search.value='';paintList();select(ref);[...list.children].find(node=>node.dataset.name===ref)?.focus({preventScroll:true});[...list.children].find(node=>node.dataset.name===ref)?.scrollIntoView({block:'nearest'});};group.append(b);}detail.append(group);};
      if(token.resolved?.length){detail.append(el('h4','Computed values'));for(const value of token.resolved)detail.append(el('code',value,'value'));detail.append(el('p','Computed values can differ between selectors and themes.','note'));}
      links('Uses',token.references||[]);links('Used by',tokens.filter(other=>other.references?.includes(name)).map(other=>other.name));
      detail.append(el('h4','CSS definitions'));
      if(!token.declarations?.length)detail.append(el('p','The declaration could not be read.','note'));
      for(const declaration of token.declarations||[]){const block=el('div',null,'definition');block.append(el('code',declaration.value),el('small',declaration.selector+' · '+declaration.source));detail.append(block);}
      if(graph.blockedSheets||graph.limited){const limits=el('details'),summary=el('summary','Partial results');limits.append(summary,el('p',[graph.blockedSheets?'Some stylesheets could not be read.':'',graph.limited?'The scan reached its collection limit.':''].filter(Boolean).join(' ')));detail.append(limits);}
      for(const node of list.children)node.setAttribute('aria-current',String(node.dataset.name===selected));detail.scrollTop=0;
    };
    const paintList=()=>{const term=search.value.trim().toLowerCase(),matches=tokens.filter(token=>[token.name,...token.resolved||[],...(token.declarations||[]).map(d=>d.value)].join(' ').toLowerCase().includes(term));count.textContent=matches.length+' of '+tokens.length+' variables';const fragment=document.createDocumentFragment();for(const token of matches){const button=el('button',token.name,'name');button.type='button';button.dataset.name=token.name;button.setAttribute('aria-current',String(token.name===selected));button.onclick=()=>select(token.name);fragment.append(button);}if(!matches.length)fragment.append(el('p','No variables found.','empty'));list.replaceChildren(fragment);return matches;};
    search.oninput=()=>{const matches=paintList();if(matches.length)select(matches[0].name);else detail.replaceChildren(el('p','Try another name or value.','empty'));};
    dialog.addEventListener('cancel',event=>{event.preventDefault();clear();});dialog.addEventListener('click',event=>{const current=event.currentTarget;if(!current.open)return;const r=current.getBoundingClientRect();if(event.target===current&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))clear();});
    let styleView=message.mode==='styles';
    const mode=el('button',null,'link');mode.type='button';
    const exportButton=el('button',null,'link');exportButton.type='button';exportButton.innerHTML=lucideMarkup('download');exportButton.title='Export page styles';exportButton.setAttribute('aria-label','Export page styles');exportButton.onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({colors:Object.fromEntries((message.categories?.colours||[]).map((item,i)=>['colour-'+(i+1),item.value])),fontSizes:(message.categories?.typography||[]).map(item=>parseFloat(item.value)),spacing:(message.categories?.spacing||[]).map(item=>parseFloat(item.value)),radii:(message.categories?.corners||[]).map(item=>parseFloat(item.value)),categories:message.categories||{},cssProperties:tokens,references:graph.edges||[],approved:false},null,2)],{type:'application/json'})),a=el('a');a.href=url;a.download='specter-page-styles.json';root.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);};
    if(message.categories)header.insertBefore(exportButton,close);
    const paintMode=()=>{
      layout.classList.toggle('styles-layout',styleView);aside.hidden=styleView;title.textContent=styleView?'Page styles':'CSS variables';dialog.setAttribute('aria-label',title.textContent);close.setAttribute('aria-label','Close '+title.textContent);mode.textContent=styleView?'CSS variables':'Page styles';
      if(!styleView){paintList();if(tokens.length)select(tokens[0].name);search.focus();return;}
      detail.replaceChildren(el('p','Values used on this page, not an approved design system.','note'));
      for(const [key,label] of Object.entries({colours:'Colours',typography:'Text sizes',fonts:'Font families',spacing:'Spacing',corners:'Corners'})){
        const items=message.categories?.[key]||[];if(!items.length)continue;
        const group=el('details',null,'style-group'),summary=el('summary',label+' · '+items.length);group.append(summary);
        for(const item of items){const row=el('button',null,'style-row');row.type='button';row.title='Show on page';row.setAttribute('aria-label','Show '+item.value+' on page');
          if(key==='colours'){const swatch=el('i');swatch.style.backgroundColor=item.value;swatch.setAttribute('aria-hidden','true');row.append(swatch);}
          const text=el('span',item.value);if(item.tokenNames?.length){const names=el('small',item.tokenNames.join(', '));names.title='CSS variables with the same value; this does not prove which variable is used.';text.append(names);}row.append(text,el('small',item.count+(key==='fonts'?(item.count===1?' text element':' text elements'):(item.count===1?' element':' elements'))));
          row.onclick=()=>onLocate?.({url:message.url,documentId:message.documentId,nodes:item.nodes,title:item.value,kind:key==='fonts'?'font':'value',total:item.count});group.append(row);
        }detail.append(group);
      }
      if(message.limited||graph.limited||graph.blockedSheets){const note=el('details'),summary=el('summary','About this scan');note.append(summary,el('p','Collection limits and browser stylesheet access can leave this inventory incomplete.'));detail.append(note);}
    };
    if(message.categories){mode.onclick=()=>{styleView=!styleView;paintMode();};header.insertBefore(mode,exportButton);}
    style.textContent+='dialog[open]{display:flex;flex-direction:column}header{flex:none}.layout{flex:1;min-height:0;height:auto}[hidden]{display:none!important}.styles-layout{display:block}.styles-layout .detail{height:100%}.style-group{font-size:14px;color:var(--ink);border-bottom:1px solid var(--line);padding:12px 0}.style-group summary{padding:7px 0;font-weight:600}.style-row{display:flex;align-items:center;gap:12px;width:100%;border:0;border-radius:8px;background:transparent;text-align:left;padding:10px;margin-top:3px}.style-row:hover{background:var(--soft)}.style-row>span{flex:1;overflow-wrap:anywhere;min-width:0}.style-row small{display:block;font-size:12px;color:var(--muted)}.style-row>small{flex:none}.style-row i{width:24px;height:24px;border:1px solid var(--line);border-radius:5px;flex:none}header .link svg{display:block}header .link{font-family:inherit}@media(max-width:600px){header{flex-wrap:wrap}header h2{flex-basis:50%}.styles-layout .detail{height:100%}}';
    unwatch=watchTheme(getTheme,theme=>dialog?.setAttribute('data-theme',theme));paintMode();dialog.showModal();if(!styleView)search.focus();return {opened:true};
  };
  return {show,clear};
}
