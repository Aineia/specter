import {fetchImageBlob,checkImageSize,checkEncodedImageSize} from './image-resource.js';

async function originalImage(image){
  const source=image.currentSrc||image.src;if(!source)throw new Error('This image has no source.');
  const url=new URL(source,location.href);let blob;
  if(['blob:','data:'].includes(url.protocol)||url.origin===location.origin)blob=await fetchImageBlob(url.href);
  else{const response=await chrome.runtime.sendMessage({type:'imageSource',url:url.href});if(!response?.dataUrl)throw new Error(response?.error||'This image could not be read. Try the element screenshot.');blob=await (await fetch(response.dataUrl)).blob();}
  return {blob,source:url.href};
}
async function rasterBlob(image,type){
  const {blob}=await originalImage(image);let decoded,release=()=>{},canvas;
  try{
    await checkEncodedImageSize(blob);
    try{decoded=await createImageBitmap(blob);release=()=>decoded.close();}
    catch{const url=URL.createObjectURL(blob);decoded=new Image();release=()=>{decoded.src='';URL.revokeObjectURL(url);};await new Promise((resolve,reject)=>{decoded.onload=resolve;decoded.onerror=()=>reject(new Error('This image format cannot be decoded.'));decoded.src=url;});}
    const width=decoded.naturalWidth||decoded.width,height=decoded.naturalHeight||decoded.height;checkImageSize(width,height);
    canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const context=canvas.getContext('2d');if(!context)throw new Error('The image canvas is unavailable.');context.drawImage(decoded,0,0);
    const result=await new Promise((resolve,reject)=>{try{canvas.toBlob(value=>value?resolve(value):reject(new Error('The image could not be encoded.')),type,.9);}catch(error){reject(error);}});
    if(result.type!==type)throw new Error(type==='image/webp'?'WebP export is unavailable in this browser.':'PNG export failed.');
    return result;
  }finally{if(canvas)canvas.width=canvas.height=0;release();}
}
export function copyImage(image){
  if(!navigator.clipboard?.write||typeof ClipboardItem==='undefined')return Promise.reject(new Error('Image copying is unavailable on this page. Save the original instead.'));
  // Start the clipboard write in the click, allowing encoding to resolve later.
  let imageFailure;const png=rasterBlob(image,'image/png');png.catch(error=>{imageFailure=error;});
  try{return navigator.clipboard.write([new ClipboardItem({'image/png':png})]).catch(error=>{throw imageFailure||error;});}catch(error){return Promise.reject(error);}
}
export function imageFilename(source,mime){
  let name='image';try{const url=new URL(source);if(['http:','https:'].includes(url.protocol))name=decodeURIComponent(url.pathname.split('/').pop())||name;}catch{}
  name=name.replace(/[<>:"/\\|?*\x00-\x1f]/g,'-').replace(/^\.+/,'').slice(0,120)||'image';
  const extensions={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','image/svg+xml':'svg','image/avif':'avif','image/bmp':'bmp','image/x-icon':'ico'};
  if(!/\.(png|jpe?g|webp|gif|svg|avif|bmp|ico)$/i.test(name))name+='.'+(extensions[mime]||'img');return name;
}
export function downloadImageBlob(blob,name){const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=name;link.dataset.specterUi='';(document.getElementById('specter-inspector')?.shadowRoot||document.documentElement).append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);}
export async function saveOriginalImage(image){const {blob,source}=await originalImage(image);downloadImageBlob(blob,imageFilename(source,blob.type));return blob;}
export async function saveWebPImage(image){const source=image.currentSrc||image.src,blob=await rasterBlob(image,'image/webp');downloadImageBlob(blob,imageFilename(source,'image/webp').replace(/\.[^.]+$/,'.webp'));return blob;}
export function serializeSvg(element){const clone=element.cloneNode(true);clone.setAttribute('xmlns','http://www.w3.org/2000/svg');const originals=[element,...element.querySelectorAll('*')],copies=[clone,...clone.querySelectorAll('*')];for(let i=0;i<originals.length;i++){const style=getComputedStyle(originals[i]);for(const key of ['color','fill','stroke','stroke-width','stroke-linecap','stroke-linejoin','fill-opacity','stroke-opacity','opacity','fill-rule','font-family','font-size','font-weight','text-anchor']){const value=style.getPropertyValue(key);if(value)copies[i].style.setProperty(key,value);}}return new XMLSerializer().serializeToString(clone);}

export async function svgMarkup(element){
  if(element.tagName.toLowerCase()!=='img')return serializeSvg(element);
  const {blob}=await originalImage(element),markup=await blob.text();
  const parsed=new DOMParser().parseFromString(markup,'image/svg+xml');
  if(parsed.querySelector('parsererror')||parsed.documentElement?.localName!=='svg'||parsed.documentElement.namespaceURI!=='http://www.w3.org/2000/svg')throw new Error('This source is not a valid SVG.');
  return markup;
}
