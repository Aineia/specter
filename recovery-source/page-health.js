// Serialized into the inspected page, so all helpers stay inside this function.
export function pageHealth() {
  const colors=new Set(), sizes=new Set(), fonts=new Map();
  const selector=el=>{
    if(el.id && document.querySelectorAll('#'+CSS.escape(el.id)).length===1)return '#'+CSS.escape(el.id);
    const parts=[];for(let n=el;n&&n!==document.documentElement;n=n.parentElement){const siblings=[...n.parentElement.children].filter(x=>x.tagName===n.tagName);parts.unshift(n.tagName.toLowerCase()+':nth-of-type('+(siblings.indexOf(n)+1)+')');}return 'html > '+parts.join(' > ');
  };
  const ref=el=>({selector:selector(el),tag:el.tagName.toLowerCase(),text:(el.textContent||'').trim().replace(/\s+/g,' ').slice(0,80)});
  const all=[...document.querySelectorAll('body *')], visible=[];
  for(const el of all.slice(0,5000)){
    const s=getComputedStyle(el),r=el.getBoundingClientRect();
    if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[aria-hidden="true"],[data-specter-ui],[data-specter-capture-ui],#specter-inspector'))continue;
    visible.push({el,style:s});
    if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
    colors.add(s.color); sizes.add(parseFloat(s.fontSize));
    const family=s.fontFamily.split(',')[0].replace(/["']/g,'').trim();
    const entry=fonts.get(family)||{family,count:0,nodes:[]};entry.count++;if(entry.nodes.length<500)entry.nodes.push(ref(el));fonts.set(family,entry);
  }
  const resources=performance.getEntriesByType('resource').filter(r=>! /^(chrome|moz)-extension:/.test(r.name));
  const slowest=[...resources].sort((a,b)=>b.duration-a.duration).slice(0,4).map(r=>{
    const nodes=[];
    for(const item of visible){
      const el=item.el,background=[...item.style.backgroundImage.matchAll(/url\(["']?(.*?)["']?\)/g)].map(m=>m[1]);
      if((el.tagName==='IMG'&&(el.currentSrc||el.src)===r.name)||background.includes(r.name)){if(nodes.length<20)nodes.push(ref(el));}
    }
    let name=r.name;try{name=decodeURIComponent(new URL(r.name).pathname.split('/').pop())||new URL(r.name).hostname;}catch{}
    return {name,url:r.name,kind:r.initiatorType||'resource',ms:Math.round(r.duration),bytes:r.transferSize>0?r.transferSize:null,nodes};
  });
  const nav=performance.getEntriesByType('navigation')[0],paint=performance.getEntriesByType('paint').find(p=>p.name==='first-contentful-paint');
  const measured=resources.filter(r=>r.transferSize>0);
  return {url:location.href,documentId:String(performance.timeOrigin),loadMs:nav?Math.round(nav.loadEventEnd-nav.startTime):null,fcpMs:paint?Math.round(paint.startTime):null,requests:resources.length,weightKb:Math.round(measured.reduce((s,r)=>s+r.transferSize,0)/1024),weightPartial:measured.length!==resources.length,slowest,colors:[...colors],fontSizes:[...sizes].sort((a,b)=>a-b),families:[...fonts.keys()],fontLocations:[...fonts.values()],elements:visible.length,limited:all.length>5000,fidelity:null};
}
