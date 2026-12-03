// Serialized into the page. This is an inventory of rendered values, not a
// claim that every value is an intentional design token.
export function collectPageValues() {
  const groups={colours:new Map(),typography:new Map(),spacing:new Map(),corners:new Map()};
  const indexes=new WeakMap();
  const position=node=>{const parent=node.parentElement;let map=indexes.get(parent);if(!map){map=new Map();const counts=new Map();for(const child of parent.children){const n=(counts.get(child.tagName)||0)+1;counts.set(child.tagName,n);map.set(child,n);}indexes.set(parent,map);}return map.get(node);};
  const selector=el=>{
    if(el.id&&document.querySelectorAll('#'+CSS.escape(el.id)).length===1)return '#'+CSS.escape(el.id);
    const parts=[];for(let n=el;n&&n!==document.documentElement;n=n.parentElement){parts.unshift(n.tagName.toLowerCase()+':nth-of-type('+position(n)+')');}
    return 'html > '+parts.join(' > ');
  };
  const all=[...document.querySelectorAll('body *')];let checked=0;
  for(const el of all.slice(0,5000)){
    if(el.closest('[inert],[aria-hidden="true"],[data-specter-ui],[data-specter-capture-ui],#specter-inspector'))continue;
    const style=getComputedStyle(el),rect=el.getBoundingClientRect();
    if(!rect.width||!rect.height||style.visibility!=='visible')continue;
    checked++;
    const ref={selector:selector(el),tag:el.tagName.toLowerCase(),text:(el.textContent||'').trim().replace(/\s+/g,' ').slice(0,80)};
    const add=(category,value)=>{
      const item=groups[category].get(value)||{value,count:0,nodes:[]};
      item.count++;if(item.nodes.length<50)item.nodes.push(ref);groups[category].set(value,item);
    };
    const text=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
    const colours=new Set([style.backgroundColor,...(text?[style.color]:[])]);
    for(const colour of colours)if(/^rgb\(/.test(colour))add('colours',colour);
    if(text)add('typography',style.fontSize);
    const spacing=new Set(['paddingTop','paddingRight','paddingBottom','paddingLeft','marginTop','marginRight','marginBottom','marginLeft','rowGap','columnGap'].map(key=>style[key]).filter(value=>/^\d*\.?\d+px$/.test(value)&&parseFloat(value)>0));
    for(const value of spacing)add('spacing',value);
    const corners=new Set(['borderTopLeftRadius','borderTopRightRadius','borderBottomLeftRadius','borderBottomRightRadius'].map(key=>style[key]).filter(value=>/^\d*\.?\d+px$/.test(value)&&parseFloat(value)>0));
    for(const value of corners)add('corners',value);
  }
  return {url:location.href,documentId:String(performance.timeOrigin),checked,limited:all.length>5000,categories:Object.fromEntries(Object.entries(groups).map(([category,values])=>[category,[...values.values()].sort((a,b)=>b.count-a.count)]))};
}
