// Shared control sizing, focus and hover treatment for popup and page tools.
export function iconButton(button,size=34) {
  button.type='button';
  Object.assign(button.style,{display:'inline-flex',alignItems:'center',justifyContent:'center',boxSizing:'border-box',flex:'none',width:size+'px',height:size+'px',minWidth:size+'px',padding:'0',margin:'0',border:'1px solid transparent',borderRadius:'8px',background:'transparent',color:'inherit',cursor:'pointer',lineHeight:'1',transition:'background .12s,border-color .12s'});
  let hovered=false,focused=false;
  const paint=()=>{const active=!button.disabled&&(hovered||focused);button.style.background=active?'var(--surface2,var(--surf2,#f4f3f8))':'transparent';button.style.borderColor=active?'var(--accent,#6654df)':'transparent';button.style.outline=focused?'2px solid var(--accent,#6654df)':'none';button.style.outlineOffset='2px';};
  button.onpointerenter=()=>{hovered=true;paint();};button.onpointerleave=()=>{hovered=false;paint();};button.onfocus=()=>{focused=true;paint();};button.onblur=()=>{focused=false;paint();};
  return button;
}
export function controlIcon(name='x') {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  for(const [key,value] of Object.entries({width:'18',height:'18',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(key,value);
  svg.style.flexShrink='0';const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',name==='left'?'M19 12H5m7-7-7 7 7 7':name==='right'?'M5 12h14m-7-7 7 7-7 7':name==='pause'?'M9 5v14M15 5v14':name==='play'?'M8 5l11 7-11 7z':'M6 6l12 12M18 6 6 18');svg.append(path);return svg;
}
export function ghostClose(button,size=34) {iconButton(button,size);button.replaceChildren(controlIcon());return button;}
export const tooltipStyle='background:#17171d;color:#fff;border:1px solid #625b75;border-radius:8px;padding:6px 9px;font:14px/1.4 system-ui;box-shadow:0 4px 16px #0003;';
