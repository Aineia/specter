// Serialized into the page. This is an inventory of rendered values, not a
// claim that every value is an intentional design token.
export function collectPageValues() {
  const groups={colours:new Map(),typography:new Map(),fonts:new Map(),spacing:new Map(),corners:new Map()};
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
    for(const colour of colours)if(colour!=='rgba(0, 0, 0, 0)'&&colour!=='transparent'&&CSS.supports('color',colour))add('colours',colour);
    if(text){add('typography',style.fontSize);add('fonts',style.fontFamily.split(',')[0].replace(/["']/g,'').trim());}
    const spacing=new Set(['paddingTop','paddingRight','paddingBottom','paddingLeft','marginTop','marginRight','marginBottom','marginLeft','rowGap','columnGap'].map(key=>style[key]).filter(value=>/^\d*\.?\d+px$/.test(value)&&parseFloat(value)>0));
    for(const value of spacing)add('spacing',value);
    const corners=new Set(['borderTopLeftRadius','borderTopRightRadius','borderBottomLeftRadius','borderBottomRightRadius'].map(key=>style[key]).filter(value=>/^\d*\.?\d+px$/.test(value)&&parseFloat(value)>0));
    for(const value of corners)add('corners',value);
  }
  // Read declarations through CSSOM only. Cross-origin stylesheets may be
  // unreadable; never fetch around that restriction or invent token names.
  const tokens=new Map(),edges=new Map(),contexts=new Map(),visited=new Set();
  let blockedSheets=0,rulesRead=0,limitedTokens=false;
  const references=raw=>[...raw.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,'').matchAll(/var\(\s*(--[^,\s)]+)/g)].map(match=>match[1]);
  const addDeclaration=(name,raw,selector,source,active=true)=>{
    if(!tokens.has(name)&&tokens.size>=600){limitedTokens=true;return;}
    const token=tokens.get(name)||{name,declarations:[],references:[],resolved:[]};
    const refs=references(raw);if(token.declarations.length<12)token.declarations.push({value:raw,selector,source});else limitedTokens=true;
    for(const to of refs){if(!token.references.includes(to))token.references.push(to);edges.set(name+'|'+to,{from:name,to});}
    tokens.set(name,token);
    if(active&&selector&&contexts.size<200){const names=contexts.get(selector)||new Set();names.add(name);contexts.set(selector,names);}
  };
  const readStyle=(style,selector,source,active)=>{for(const name of style||[])if(name.startsWith('--'))addDeclaration(name,style.getPropertyValue(name).trim(),selector,source,active);};
  const walk=(rules,source,active=true)=>{
    for(const rule of rules){if(++rulesRead>6000){limitedTokens=true;return;}
      let enabled=active;
      if(rule.constructor.name==='CSSMediaRule')enabled=active&&matchMedia(rule.conditionText).matches;
      if(rule.constructor.name==='CSSSupportsRule')enabled=active&&CSS.supports(rule.conditionText);
      if(rule.style&&rule.selectorText)readStyle(rule.style,rule.selectorText,source,enabled);
      try{if(rule.cssRules)walk(rule.cssRules,source,enabled);else if(rule.styleSheet)readSheet(rule.styleSheet,enabled);}catch{blockedSheets++;}
    }
  };
  const readSheet=(sheet,active=true)=>{if(visited.has(sheet))return;visited.add(sheet);try{const enabled=active&&!sheet.disabled&&(!sheet.media?.mediaText||matchMedia(sheet.media.mediaText).matches);let source='Inline stylesheet';if(sheet.href){const url=new URL(sheet.href,location.href);url.search='';url.hash='';source=url.href;}walk(sheet.cssRules,source,enabled);}catch{blockedSheets++;}};
  for(const sheet of [...document.styleSheets,...document.adoptedStyleSheets||[]])readSheet(sheet);
  readStyle(document.documentElement.style,':root','Inline style',true);readStyle(document.body.style,'body','Inline style',true);
  for(const node of all.slice(0,5000))if(node.hasAttribute('style'))readStyle(node.style,selector(node),'Inline style',true);
  const rootStyle=getComputedStyle(document.documentElement),rootSize=parseFloat(rootStyle.fontSize);
  for(const name of rootStyle)if(name.startsWith('--')&&!tokens.has(name)&&tokens.size<600)tokens.set(name,{name,declarations:[],references:[],resolved:[]});
  const resolveAt=(style,names)=>{for(const name of names){const token=tokens.get(name);if(!token)continue;const value=style.getPropertyValue(name).trim();if(value&&!token.resolved.includes(value)&&token.resolved.length<8)token.resolved.push(value);}};
  resolveAt(rootStyle,tokens.keys());
  for(const [selectorText,names] of contexts){try{const node=document.querySelector(selectorText);if(node)resolveAt(getComputedStyle(node),names);}catch{}}
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d',{willReadFrequently:true}),normalised=new Map(),colourStyle=document.createElement('span').style;
  const normalise=value=>{
    if(normalised.has(value))return normalised.get(value);let result=null;
    if(CSS.supports('color',value)&&!/(?:var\(|currentcolor|inherit|initial|unset|revert|light-dark\()/i.test(value)){
      colourStyle.color='';colourStyle.color=value;
      if(/^(?:oklch|oklab|lab|lch|color)\(/i.test(value))result='css:'+colourStyle.color;
      else{ctx.clearRect(0,0,1,1);ctx.fillStyle=value;ctx.fillRect(0,0,1,1);const [r,g,b,a]=ctx.getImageData(0,0,1,1).data;result=a===255?'rgb('+r+', '+g+', '+b+')':'css:'+colourStyle.color;}
    }else if(/^[-+]?\d*\.?\d+(px|rem)$/.test(value)){const number=parseFloat(value)*(value.endsWith('rem')?rootSize:1);result=Math.round(number*10000)/10000+'px';}
    normalised.set(value,result);return result;
  };
  const namesByValue=new Map();
  for(const token of tokens.values())for(const value of token.resolved){const normal=normalise(value);if(!normal)continue;const names=namesByValue.get(normal)||new Set();names.add(token.name);namesByValue.set(normal,names);}
  for(const entries of Object.values(groups))for(const item of entries.values())item.tokenNames=[...namesByValue.get(normalise(item.value)||item.value)||[]];
  canvas.width=canvas.height=0;
  const tokenGraph={tokens:[...tokens.values()],edges:[...edges.values()],blockedSheets,limited:limitedTokens};
  return {url:location.href,documentId:String(performance.timeOrigin),checked,limited:all.length>5000,tokenGraph,categories:Object.fromEntries(Object.entries(groups).map(([category,values])=>[category,[...values.values()].sort((a,b)=>b.count-a.count)]))};
}
