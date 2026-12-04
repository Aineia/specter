export function ghostClose(button,size=32) {
  button.type='button';button.replaceChildren();
  button.style.cssText=`display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;flex:none;width:${size}px;height:${size}px;min-width:${size}px;padding:0;margin:0;border:0;border-radius:7px;background:transparent;color:inherit;cursor:pointer;line-height:1`;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  for(const [name,value] of Object.entries({width:'18',height:'18',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','aria-hidden':'true'}))svg.setAttribute(name,value);
  const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d','M6 6l12 12M18 6 6 18');svg.append(path);button.append(svg);
  return button;
}
