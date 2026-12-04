import {opaqueColour,referenceStatus} from './reference.js';

// A reusable subset of the approved reference, matched by computed value.
// This does not claim that a variable is bound to the selected element.
export function matchingTokens(element,reference){
  if(referenceStatus(reference,location.href)!=='ready')throw new Error('Add or confirm your tokens in Design tokens first.');
  const style=getComputedStyle(element),cache=new Map(),normal=value=>{if(typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value))return value.toLowerCase();if(!cache.has(value))cache.set(value,opaqueColour(value));return cache.get(value);};
  const colours=new Set([style.color,style.backgroundColor]);
  for(const side of ['Top','Right','Bottom','Left'])if(parseFloat(style['border'+side+'Width'])>0)colours.add(style['border'+side+'Color']);
  if(parseFloat(style.outlineWidth)>0&&style.outlineStyle!=='none')colours.add(style.outlineColor);
  const usedColours=new Set([...colours].map(normal).filter(Boolean));
  const colors=Object.fromEntries(Object.entries(reference.colors||{}).filter(([,value])=>{const colour=normal(value);return colour&&usedColours.has(colour);}));
  const pixels=value=>/^[-+]?(?:\d*\.)?\d+px$/.test(value)?parseFloat(value):NaN;
  const usedSpacing=['paddingTop','paddingRight','paddingBottom','paddingLeft','marginTop','marginRight','marginBottom','marginLeft','rowGap','columnGap'].map(key=>pixels(style[key]));
  const usedRadii=['borderTopLeftRadius','borderTopRightRadius','borderBottomLeftRadius','borderBottomRightRadius'].map(key=>pixels(style[key]));
  const matching=(values,used)=>[...new Set((values||[]).filter(value=>Number.isFinite(Number(value))&&used.some(actual=>Number.isFinite(actual)&&Math.abs(actual-Number(value))<.01)))];
  const result={};if(Object.keys(colors).length)result.colors=colors;
  for(const [key,used] of [['fontSizes',[pixels(style.fontSize)]],['spacing',usedSpacing],['radii',usedRadii]]){const values=matching(reference[key],used);if(values.length)result[key]=values;}
  if(!Object.keys(result).length)throw new Error('No saved tokens match this element.');
  return JSON.stringify(result,null,2);
}
