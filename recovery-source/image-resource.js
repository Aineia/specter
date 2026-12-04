// Shared bounded image loading. Background requests have extension host access.
export const MAX_IMAGE_BYTES=32*1024*1024;
export const MAX_IMAGE_PIXELS=32*1024*1024;
export function checkImageSize(width,height){if(!width||!height)throw new Error('This image has no readable pixels.');if(width>16384||height>16384||width*height>MAX_IMAGE_PIXELS)throw new Error('This image is too large to convert safely. Save the original instead.');}
export async function fetchImageBlob(source){
  const url=new URL(source);if(!['http:','https:','blob:','data:'].includes(url.protocol))throw new Error('This image source cannot be exported.');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
  try{
    const response=await fetch(url.href,{credentials:'include',signal:controller.signal});
    if(!response.ok)throw new Error('The image server returned '+response.status+'.');
    if(Number(response.headers.get('content-length'))>MAX_IMAGE_BYTES)throw new Error('This image exceeds the 32 MB export limit.');
    let blob;
    if(response.body){const reader=response.body.getReader(),chunks=[];let total=0;try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_IMAGE_BYTES){await reader.cancel();throw new Error('This image exceeds the 32 MB export limit.');}chunks.push(value);}}finally{reader.releaseLock();}blob=new Blob(chunks,{type:response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()||''});}
    else blob=await response.blob();
    if(!blob.size||blob.size>MAX_IMAGE_BYTES)throw new Error('This image is empty or too large to export.');
    if(!blob.type.startsWith('image/')){
      const bytes=new Uint8Array(await blob.slice(0,512).arrayBuffer());let type='';
      if(bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71)type='image/png';
      else if(bytes[0]===255&&bytes[1]===216)type='image/jpeg';
      else if(new TextDecoder().decode(bytes.slice(0,6)).startsWith('GIF8'))type='image/gif';
      else if(new TextDecoder().decode(bytes.slice(0,12)).match(/^RIFF[\s\S]{4}WEBP/))type='image/webp';
      else if(/^\s*(?:<\?xml[^>]*>\s*)?<svg[\s>]/i.test(new TextDecoder().decode(bytes)))type='image/svg+xml';
      if(!type)throw new Error('The server did not return an image.');blob=new Blob([blob],{type});
    }
    return blob;
  }catch(error){controller.abort();if(error.name==='AbortError')throw new Error('The image request timed out. Try again.');throw error;}
  finally{clearTimeout(timer);}
}
export async function imagePayload(source){const blob=await fetchImageBlob(source),bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));return {dataUrl:'data:'+blob.type+';base64,'+btoa(binary),mime:blob.type,size:blob.size};}

export async function checkEncodedImageSize(blob){if(blob.type==='image/png'){const bytes=new Uint8Array(await blob.slice(0,24).arrayBuffer());if(bytes.length>=24){const view=new DataView(bytes.buffer);checkImageSize(view.getUint32(16),view.getUint32(20));}}}
