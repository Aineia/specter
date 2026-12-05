// Self-contained: Chrome serializes this function into the inspected frame.
export function scanInterface(config = {}) {
  const siblingIndexes=new WeakMap();
  const siblingIndex=node=>{
    const parent=node.parentElement;let indexes=siblingIndexes.get(parent);
    if(!indexes){indexes=new Map();const counts=new Map();for(const child of parent.children){const count=(counts.get(child.tagName)||0)+1;counts.set(child.tagName,count);indexes.set(child,count);}siblingIndexes.set(parent,indexes);}
    return indexes.get(node);
  };
  const selector = (el) => {
    if (el.id && document.querySelectorAll('#' + CSS.escape(el.id)).length === 1) return '#' + CSS.escape(el.id);
    const parts = [];
    for (let node = el; node && node !== document.documentElement; node = node.parentElement) {
      parts.unshift(node.tagName.toLowerCase() + ':nth-of-type(' + siblingIndex(node) + ')');
    }
    return 'html > ' + parts.join(' > ');
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility === 'visible' && !el.closest('[inert],[aria-hidden="true"],[data-specter-ui],[data-specter-capture-ui],#specter-inspector');
  };
  const nodeRef = (el) => ({ selector: selector(el), tag: el.tagName.toLowerCase(), text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80) });
  // A class name is not enough evidence that two colours serve the same role.
  // Resolve only plain, opaque backgrounds; skip image/gradient/blended contexts.
  const rgb = value => {
    const match = value.match(/^rgba?\(([^)]+)\)$/);
    if (!match) return null;
    const channels=match[1].split(/[, /]+/).map(Number);
    return channels.length >= 3 && channels.every(Number.isFinite) ? [...channels.slice(0,3),channels[3]??1] : null;
  };
  const backdrop = el => {
    let result=null;
    for(let node=el;node;node=node.parentElement){
      const style=getComputedStyle(node);
      if(Number(style.opacity)!==1 || style.mixBlendMode!=='normal' || style.filter!=='none' || (style.backdropFilter&&style.backdropFilter!=='none')) return null;
      if(!result){
        if(style.backgroundImage!=='none')return null;
        for(const pseudo of ['::before','::after']){
          const p=getComputedStyle(node,pseudo);
          if(p.content!=='none'&&p.content!=='normal'&&(p.backgroundImage!=='none'||(rgb(p.backgroundColor)?.[3]||0)>0))return null;
        }
        const colour=rgb(style.backgroundColor);
        if(!colour || (colour[3]!==0&&colour[3]!==1))return null;
        if(colour[3]===1)result=colour.slice(0,3);
      }
    }
    if(!result)return null;
    // An overlapping image/canvas is not represented by ancestor CSS colours.
    const r=el.getBoundingClientRect(),x=Math.max(0,Math.min(innerWidth-1,r.left+r.width/2)),y=Math.max(0,Math.min(innerHeight-1,r.top+r.height/2));
    if(document.elementsFromPoint(x,y).some(n=>!n.contains(el)&&!el.contains(n)&&(/^(IMG|VIDEO|CANVAS|SVG)$/.test(n.tagName)||getComputedStyle(n).backgroundImage!=='none')))return null;
    return result;
  };
  const contrast=(a,b)=>{
    const luminance=colour=>colour.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
    const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  };
  const findings = [], groups = new Map(), fonts = new Map();
  const all = [...document.querySelectorAll('body *')], limit = 6000;
  const add = (entry) => {
    if (findings.length >= 150) return;
    entry.id = entry.type + '|' + entry.property + '|' + entry.nodes[0].selector;
    findings.push(entry);
  };
  let inspected = 0, contrastChecked=0, contrastSkipped=0;
  for (const el of all.slice(0, limit)) {
    if (!visible(el)) continue;
    inspected++;
    const cs = getComputedStyle(el), ref = nodeRef(el);
    const ownText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (ownText) {
      const family = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
      const font = fonts.get(family) || { family, count: 0, nodes: [] };
      font.count++; if (font.nodes.length < 500) font.nodes.push(ref); fonts.set(family, font);
    }
    if (/^(BUTTON|A)$/.test(el.tagName) || el.getAttribute('role') === 'button') {
      const labelled = (el.getAttribute('aria-labelledby') || '').split(/\s+/).map(id => document.getElementById(id)?.textContent || '').join(' ').trim();
      const name = el.getAttribute('aria-label')?.trim() || labelled || el.textContent?.trim() || el.querySelector('img[alt]')?.getAttribute('alt')?.trim() || el.querySelector('svg title')?.textContent?.trim() || el.getAttribute('title')?.trim();
      if (!name) add({ type: 'accessibility', property: 'accessible-name', title: 'Control has no accessible name', actual: 'No name found', expected: 'A descriptive accessible name', confidence: 'Check', nodes: [ref] });
    }
    if (el.tagName === 'IMG' && !el.hasAttribute('alt') && !['presentation','none'].includes(el.getAttribute('role')) && !el.getAttribute('aria-label')?.trim() && !(el.getAttribute('aria-labelledby')||'').trim().split(/\s+/).some(id=>document.getElementById(id)?.textContent?.trim())) add({ type: 'accessibility', property: 'alt', title: 'Image has no alt attribute', actual: 'Missing alt', expected: 'Describe the image, or alt="" if decorative', confidence: 'Check', nodes: [ref] });

    const issue=(property,title,actual,expected,criterion,type='accessibility')=>add({type,property,title,actual,expected,criterion,confidence:type==='readability'?'Review':'Detected',nodes:[ref]});
    if(ownText && parseFloat(cs.fontSize)<10 && parseFloat(cs.fontSize)>0)
      issue('small-text','Very small text',cs.fontSize,'Review readability at this size',null,'readability');
    if(ownText && !el.closest('button:disabled,input:disabled,select:disabled,textarea:disabled,[aria-disabled="true"]')){
      const foreground=rgb(cs.color),background=backdrop(el);
      if(foreground?.[3]===1&&background){
        contrastChecked++;
        const ratio=contrast(foreground,background),minimum=parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.6667&&parseFloat(cs.fontWeight)>=700)?3:4.5;
        if(ratio<minimum)issue('contrast','Text contrast is too low',ratio.toFixed(2)+':1',minimum+':1 or higher','1.4.3');
      } else contrastSkipped++;
    }
    if(el.matches('input:not([type=hidden]):not([type=submit]):not([type=reset]):not([type=button]):not([type=image]),select,textarea')){
      const referenced=(el.getAttribute('aria-labelledby')||'').trim().split(/\s+/).some(id=>document.getElementById(id)?.textContent?.trim());
      if(!el.getAttribute('aria-label')?.trim()&&!referenced&&![...el.labels||[]].some(label=>label.textContent.trim())&&!el.getAttribute('title')?.trim())
        issue('form-label','Form field has no label','No label found','A descriptive field label','3.3.2');
    }
    if(el.tagName==='INPUT'&&el.type==='image'&&!el.alt?.trim()&&!el.getAttribute('aria-label')?.trim())
      issue('image-button-name','Image button has no name','No name found','A descriptive button name','4.1.2');
    if(el.tagName==='IFRAME'&&!el.title?.trim()&&!el.getAttribute('aria-label')?.trim())
      issue('frame-title','Frame has no title','No title found','A title describing the embedded content','4.1.2');
    if(el.matches('h1,h2,h3,h4,h5,h6,[role=heading]')&&!el.textContent?.trim()&&!el.getAttribute('aria-label')?.trim()&&!el.getAttribute('aria-labelledby')?.trim())
      issue('empty-heading','Heading is empty','No heading text','A heading describing its section','2.4.6');
    const invalidReferences=['aria-labelledby','aria-describedby'].flatMap(attribute=>(el.getAttribute(attribute)||'').trim().split(/\s+/).filter(id=>id&&!document.getElementById(id)).map(id=>attribute+' → '+id));
    if(invalidReferences.length)issue('aria-reference','Accessibility reference is missing',invalidReferences.join(', '),'Existing element IDs','1.3.1');
    const classes = [...el.classList].filter(x => !x.startsWith('specter')).sort();
    if (!classes.length) continue;
    const key = [el.tagName, classes.join('.'), el.getAttribute('data-variant') || '', el.getAttribute('data-size') || '', el.matches(':disabled'), el.getAttribute('aria-pressed') || ''].join('|');
    const group = groups.get(key) || [];
    group.push({ ref, backdrop:backdrop(el), foreground:rgb(cs.color), textOnly:ownText&&!el.children.length, bold:parseFloat(cs.fontWeight)>=700, minimumContrast:parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.6667&&parseFloat(cs.fontWeight)>=700)?3:4.5, values: { padding: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].join(' '), 'font-size': cs.fontSize, color: cs.color, background: cs.backgroundColor, radius: cs.borderRadius } });
    groups.set(key, group);
  }

  const documentIssue=(property,title,actual,expected,criterion)=>add({type:'accessibility',property,title,actual,expected,criterion,confidence:'Detected',nodes:[nodeRef(document.body)]});
  if(!document.documentElement.lang.trim())documentIssue('document-language','Page language is missing','No lang attribute','Set the page language on <html>','3.1.1');
  if(!document.title.trim())documentIssue('document-title','Page title is missing','Empty title','A title describing this page','2.4.2');
  for (const group of groups.values()) {
    if (group.length < 3) continue;
    for (const property of ['padding', 'font-size', 'color', 'background', 'radius']) {
      const contexts=new Map();
      for(const item of group){
        const colourProperty=property==='color'||property==='background';
        if(colourProperty&&(!item.backdrop||!item.foreground||item.foreground[3]!==1||!item.textOnly))continue;
        const key=property==='color'?item.backdrop.join(','):property==='background'?item.foreground.join(','):'shared';
        const items=contexts.get(key)||[];items.push(item);contexts.set(key,items);
      }
      for(const items of contexts.values()){
        if(items.length<3)continue;
        const values=new Map();
        for(const item of items){const value=item.values[property],matches=values.get(value)||[];matches.push(item);values.set(value,matches);}
        if(values.size<2)continue;
        const ranked=[...values.entries()].sort((a,b)=>b[1].length-a[1].length);
        if(ranked[0][1].length<=items.length/2)continue;
        const expected=ranked[0][0],candidate=rgb(expected);
        for(const [actual,outliers] of ranked.slice(1)){
          const safe=outliers.filter(item=>property==='color'?candidate?.[3]===1&&contrast(candidate,item.backdrop)>=item.minimumContrast:property==='background'?candidate?.[3]===1&&contrast(item.foreground,candidate)>=item.minimumContrast:property==='font-size'?item.textOnly&&item.backdrop&&item.foreground?.[3]===1&&contrast(item.foreground,item.backdrop)>=(parseFloat(expected)>=24||(parseFloat(expected)>=18.6667&&item.bold)?3:4.5):true);
          if(!safe.length)continue;
          const nodes=safe.map(item=>item.ref);
          add({type:'consistency',property,title:property+' differs in matching components',actual,expected,confidence:'Possible inconsistency',occurrences:nodes.length,nodes:nodes.slice(0,50),referenceNodes:ranked[0][1].slice(0,10).map(item=>item.ref),colourContext:property==='color'||property==='background'?'Solid background and text contrast checked':undefined,explanation:'Compared with components sharing classes, variant state and, for colours, a comparable background or foreground. This is a possible style variation, not an accessibility failure or an approved design token.'});
        }
      }
    }
  }
  const preview = [...document.querySelectorAll('iframe')].map(frame => {
    const r = frame.getBoundingClientRect();
    return { url: frame.hasAttribute('srcdoc') ? 'about:srcdoc' : frame.src || 'about:blank', area: Math.max(0, Math.min(r.right,innerWidth)-Math.max(0,r.left))*Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(0,r.top)) };
  }).filter(x => x.area > innerWidth * innerHeight * .25).sort((a,b) => b.area-a.area);
  return { schema: 2, url: location.href, documentId: String(performance.timeOrigin), width: innerWidth, height: innerHeight, dpr: devicePixelRatio, scannedAt: Date.now(), inspected, coverage:{contrastChecked,contrastSkipped,images:[...document.images].filter(visible).length,controls:[...document.querySelectorAll('input,select,textarea,button,a[href],[role=button]')].filter(visible).length,textElements:[...fonts.values()].reduce((sum,font)=>sum+font.count,0)}, limited: all.length > limit || findings.length >= 150, findings, fonts: [...fonts.values()].sort((a,b) => b.count-a.count), preferredFrameURL: window === top && document.scrollingElement.scrollHeight <= innerHeight + 4 && preview.length === 1 ? preview[0].url : null };
}
