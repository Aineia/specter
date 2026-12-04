// Resolve visible media ignored by browser pointer hit testing, without changing
// the site's styles or searching the whole document on every pointer movement.
export function inspectTarget(element,x,y){
  if(!element)return element;
  const svg=element.closest('svg');if(svg)return svg;
  if(!Number.isFinite(x)||!Number.isFinite(y)||/^(HTML|BODY)$/.test(element.tagName))return element;
  const stack=[element];let visited=0,best=element,area=Infinity;
  while(stack.length&&visited++<200){
    const node=stack.pop();
    if(node!==element&&(node.localName==='svg'||node.localName==='img')){
      const rect=node.getBoundingClientRect();
      if(rect.width>0&&rect.height>0&&x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom){
        let visible=true;
        for(let current=node,depth=0;current&&depth++<12;current=current.parentElement){
          const style=getComputedStyle(current);
          if(style.visibility!=='visible'||style.display==='none'||Number(style.opacity)===0){visible=false;break;}
          const clip=current.getBoundingClientRect();
          if((/(hidden|clip|auto|scroll)/.test(style.overflowX)&&(x<clip.left||x>clip.right))||(/(hidden|clip|auto|scroll)/.test(style.overflowY)&&(y<clip.top||y>clip.bottom))){visible=false;break;}
          if(current===element)break;
        }
        if(visible&&rect.width*rect.height<area){area=rect.width*rect.height;best=node;}
      }
      continue;
    }
    for(let i=Math.min(node.children.length,200)-1;i>=0&&stack.length<400;i--)stack.push(node.children[i]);
  }
  return best;
}
