export function displayFindingValue(property,value) {
  if(property!=='padding'||typeof value!=='string')return value;
  const [top,right,bottom,left,...rest]=value.trim().split(/\s+/);
  if(rest.length||left===undefined)return value;
  return top===bottom&&right===left?(top===right?top:top+' '+right):right===left?top+' '+right+' '+bottom:value;
}
export function findingAdvice(finding) {
  const guidance={
    'small-text':'This text may be difficult to read. Increase important text and verify zoom and responsive layouts. WCAG does not set a universal minimum font size.',
    contrast:'Increase foreground/background contrast to the stated ratio. Verify the actual background and interactive states before changing colours.',
    'form-label':'Associate a visible label with the field using label[for] and a matching input id, or a wrapping label. Preserve any existing accessible description.',
    'image-button-name':'Give the image button an alt attribute describing its action, or provide an accessible name.',
    'frame-title':'Add a concise title to the iframe describing its content.',
    'empty-heading':'Add meaningful heading text or remove the empty heading if it has no purpose.',
    'aria-reference':'Correct the referenced IDs or add the intended label/description elements. Preserve their meaning.',
    'document-language':'Set the correct language code on the html element, for example lang="en" for English.',
    'document-title':'Add a unique, descriptive title for this page.'
  };
  if(guidance[finding.property])return guidance[finding.property];
  if (finding.property === 'alt') return 'Add a short image description. If the image is only decoration, use alt="".';
  if (finding.property === 'accessible-name') return 'Give this control a clear name using visible text or an aria-label that explains its action.';
  if (finding.property === 'font-size') return 'Match sizes only when the text has the same job.';
  if (finding.property === 'color' || finding.property === 'background') return 'Check the background and component state before matching colours.';
  if (finding.property === 'padding') return 'Check whether the spacing difference is intentional.';
  return 'Check the component’s role before matching this value.';
}

// Position in page coordinates, with enough room for an arrow. Native browser
// popups are separate windows; the popup closes after a successful selection.
export function calloutPosition(anchor, width, height, viewportWidth, viewportHeight, toolbarBottom = 84) {
  const gap = 12, margin = 12, topInset = Math.min(toolbarBottom, viewportHeight / 3);
  let side = anchor.top >= height + gap + topInset ? 'top' : 'bottom';
  let top = side === 'top' ? anchor.top - height - gap : anchor.bottom + gap;
  if (top + height > viewportHeight - margin) { side = 'top'; top = anchor.top - height - gap; }
  const left = Math.max(margin, Math.min(viewportWidth - width - margin, anchor.left + anchor.width / 2 - width / 2));
  top = Math.max(topInset, Math.min(viewportHeight - height - margin, top));
  return { left, top, side, arrow: Math.max(16, Math.min(width - 16, anchor.left + anchor.width / 2 - left)) };
}

export const findingGroup=f=>{
  if(f.type==='readability')return 'Readability';
  if(f.type==='accessibility'){
    if(f.property==='contrast')return 'Contrast';
    if(['accessible-name','form-label','image-button-name','aria-reference'].includes(f.property))return 'Names and labels';
    if(f.property==='alt')return 'Image descriptions';
    return 'Page structure';
  }
  return ['color','background'].includes(f.property)?'Colours':f.property==='font-size'?'Typography':f.property==='padding'?'Spacing':'Corners';
};
export const findingTitle=f=>({color:'Text colour',background:'Background','font-size':'Text size',padding:'Padding',radius:'Corner radius',alt:'Image description','accessible-name':'Control name'}[f.property]||f.title||f.property);
export const reviewItem=f=>({id:f.id,group:findingGroup(f),title:findingTitle(f),property:f.property,criterion:f.criterion,actual:f.actual,expected:f.expected,advice:findingAdvice(f),nodes:f.nodes});

export const reviewSequence=findings=>Object.values(findings.reduce((groups,finding)=>{(groups[findingGroup(finding)]||=[]).push(reviewItem(finding));return groups;},{})).flat();
