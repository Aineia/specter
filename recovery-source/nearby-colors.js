// Exact screenshot samples; contextual colours are never inferred tokens.
export function nearbyColors(ctx, width, height, x, y, center) {
  const chosen = [], distance = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  for (const radius of [8,18,32]) for (let angle = 0; angle < 8; angle++) {
    const px = Math.round(x + Math.cos(angle*Math.PI/4)*radius), py = Math.round(y + Math.sin(angle*Math.PI/4)*radius);
    if(px<0||py<0||px>=width||py>=height) continue;
    const rgb = [...ctx.getImageData(px,py,1,1).data].slice(0,3);
    if(distance(rgb,center)<48 || chosen.some(item=>distance(rgb,item.rgb)<48)) continue;
    chosen.push({rgb,hex:'#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('')});
    if(chosen.length===4)return chosen;
  }
  return chosen;
}
