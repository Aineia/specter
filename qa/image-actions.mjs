// Real extension, cross-origin assets and actual clipboard/download bytes.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {deflateSync} from 'node:zlib';
import {mkdtemp,rm,readFile,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
function crc32(bytes){let crc=-1;for(const byte of bytes){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^-1)>>>0;}
function chunk(type,data){const header=Buffer.alloc(4),crc=Buffer.alloc(4),tag=Buffer.from(type);header.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([tag,data])));return Buffer.concat([header,tag,data,crc]);}
const width=32,height=20,header=Buffer.alloc(13);header.writeUInt32BE(width);header.writeUInt32BE(height,4);header[8]=8;header[9]=6;
const raw=Buffer.alloc((width*4+1)*height);for(let y=0;y<height;y++)for(let x=0;x<width;x++){const offset=y*(width*4+1)+1+x*4;raw.set(x<4&&y<4?[0,0,0,0]:x<16?[200,40,20,255]:[20,80,200,128],offset);}
const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
const largeHeader=Buffer.from(header);largeHeader.writeUInt32BE(17000);largeHeader.writeUInt32BE(1,4);const largePng=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',largeHeader),chunk('IDAT',deflateSync(Buffer.alloc(17000*4+1))),chunk('IEND',Buffer.alloc(0))]);
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="32" height="20"><rect width="16" height="20" fill="#c82814"/><rect x="16" width="16" height="20" fill="#1450c8" opacity=".5"/></svg>';
let jpeg,slowRequests=0;
const assets=createServer(async(req,res)=>{res.setHeader('Cache-Control','no-store');const path=new URL(req.url,'http://local').pathname;
 if(path==='/missing.png'){res.writeHead(404);return res.end('missing');}
 if(path==='/not-image'){res.setHeader('Content-Type','text/html');return res.end('<html>not an image</html>');}
 if(path==='/protected.png'&&!req.headers.cookie?.includes('image_session=allowed')){res.writeHead(401);return res.end('login required');}
 if(path==='/slow.png'&&++slowRequests>1)await new Promise(done=>setTimeout(done,500));
 if(path==='/large.png'){res.setHeader('Content-Type','image/png');return res.end(largePng);}
 if(path==='/image.svg'||path==='/vector-asset'){res.setHeader('Content-Type','image/svg+xml');return res.end(svg);}
 if(path==='/image.jpg'){res.setHeader('Content-Type','image/jpeg');return res.end(jpeg);}
 res.setHeader('Content-Type',path==='/raw'?'application/octet-stream':'image/png');res.end(png);
});
const site=createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><body style="margin:0;height:1800px;background:white"><h1>Image export fixture</h1><img id="asset" alt="Export fixture" style="position:fixed;left:80px;top:160px;width:64px;height:40px"><svg id="vector" viewBox="0 0 32 20" style="position:fixed;left:80px;top:300px;width:64px;height:40px;color:rgb(40,70,120)"><path style="fill:rgb(210,30,50)" d="M0 0h32v20H0z"/></svg></body></html>');});
for(const server of [assets,site])await new Promise(done=>server.listen(0,'127.0.0.1',done));
const origin='http://127.0.0.1:'+site.address().port,remote='http://127.0.0.1:'+assets.address().port;
const profile=await mkdtemp(join(tmpdir(),'specter-images-')),extension=fileURLToPath(new URL('../Specter-test-chromium',import.meta.url));let context,previousClipboard;
try{
 context=await chromium.launchPersistentContext(profile,{executablePath:process.env.CHROME_PATH||process.env.EDGE_PATH||'/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',headless:true,acceptDownloads:true,viewport:null,ignoreDefaultArgs:['--disable-extensions'],args:['--window-size=1000,900','--disable-extensions-except='+extension,'--load-extension='+extension]});
 const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker',{timeout:15000});assert((await worker.evaluate(()=>chrome.runtime.getManifest())).permissions.includes('clipboardWrite'));
 const page=await context.newPage();await page.goto(origin);await context.grantPermissions(['clipboard-read'],{origin});
 const downloads=[];page.on('download',download=>downloads.push(download));
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 previousClipboard=await page.evaluate(async()=>{try{const items=await navigator.clipboard.read();return await Promise.all(items.map(item=>Promise.all(item.types.map(async type=>({type,data:[...new Uint8Array(await(await item.getType(type)).arrayBuffer())]})))));}catch{return null;}});
 const tabId=await worker.evaluate(async origin=>(await chrome.tabs.query({})).find(tab=>tab.url?.startsWith(origin)).id,origin);
 jpeg=Buffer.from(await page.evaluate(async bytes=>{const img=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'})),canvas=document.createElement('canvas');canvas.width=32;canvas.height=20;canvas.getContext('2d').drawImage(img,0,0);img.close();return [...new Uint8Array(await(await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.9))).arrayBuffer())];},[...png]));
 async function settings(enabled){await worker.evaluate(async enabled=>{const {settings={}}=await chrome.storage.local.get('settings');await chrome.storage.local.set({settings:{...settings,inspectEnabled:enabled,a11y:false,theme:'light'}});},enabled);}
 async function pin(path,{density=false,blob=false,vector=false}={}){
  await settings(false);await page.waitForFunction(()=>!document.querySelector('#specter-inspector')||document.querySelector('#specter-inspector').shadowRoot.querySelector('.card').style.display==='none');
  if(!vector)await page.evaluate(async({url,density,blob,bytes})=>{const image=document.querySelector('#asset');image.removeAttribute('src');image.removeAttribute('srcset');if(blob)image.src=URL.createObjectURL(new Blob([new Uint8Array(bytes)],{type:'image/png'}));else if(density)image.srcset=url+' 2x';else image.src=url;await image.decode().catch(()=>{});},{url:remote+path,density,blob,bytes:[...png]});
  await settings(true);await page.mouse.move(vector?100:100,vector?320:180);await page.locator('#specter-inspector .card').waitFor();await page.mouse.click(100,vector?320:180);await page.locator('#specter-inspector [data-cp="'+(vector||path==='/image.svg'||path==='/vector-asset'?'svgcopy':'png')+'"]').waitFor();
 }
 const button=kind=>page.locator('#specter-inspector [data-cp="'+kind+'"]');
 async function done(kind){await page.waitForFunction(kind=>{const button=document.querySelector('#specter-inspector').shadowRoot.querySelector('[data-cp="'+kind+'"]');return button&&!button.disabled&&!button.hasAttribute('aria-busy')&&/copied|Download started/.test(button.getAttribute('data-tip'));},kind);}
 async function clip(){return page.evaluate(async()=>{const item=(await navigator.clipboard.read()).find(item=>item.types.includes('image/png'));if(!item)throw new Error('PNG not on clipboard');const blob=await item.getType('image/png'),image=await createImageBitmap(blob),canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);const samples=[[0,0],[8,10],[24,10]].map(([x,y])=>[...ctx.getImageData(x,y,1,1).data]);image.close();return {width:canvas.width,height:canvas.height,samples};});}
 async function download(kind){const pending=page.waitForEvent('download');await button(kind).click();const file=await pending;assert.equal(await file.failure(),null);return {name:file.suggestedFilename(),bytes:await readFile(await file.path())};}
 await pin('/image.png',{density:true});await mkdir(new URL('./artifacts/',import.meta.url),{recursive:true});await page.locator('#specter-inspector .card').evaluate(async el=>{await Promise.all(el.getAnimations().map(animation=>animation.finished));});await page.screenshot({path:fileURLToPath(new URL('./artifacts/image-actions.png',import.meta.url))});assert.equal(await page.locator('#asset').evaluate(image=>image.naturalWidth),16);
 await button('png').click();await done('png');const copied=await clip();assert.equal(copied.width,32);assert.equal(copied.height,20);assert.equal(copied.samples[0][3],0);assert.deepEqual(copied.samples[1],[200,40,20,255]);assert(Math.abs(copied.samples[2][3]-128)<=1);
 const original=await download('dl');assert.equal(original.name,'image.png');assert(original.bytes.equals(png),'original download must preserve exact bytes');
 const converted=await download('webp');assert(converted.name.endsWith('.webp'));assert.equal(converted.bytes.toString('ascii',8,12),'WEBP');
 const webp=await page.evaluate(async bytes=>{const bitmap=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/webp'}));const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;const ctx=canvas.getContext('2d');ctx.drawImage(bitmap,0,0);const alpha=ctx.getImageData(24,10,1,1).data[3],clear=ctx.getImageData(0,0,1,1).data[3];bitmap.close();return {width:canvas.width,height:canvas.height,alpha,clear};},[...converted.bytes]);assert.deepEqual([webp.width,webp.height],[32,20]);assert(Math.abs(webp.alpha-128)<=1);assert.equal(webp.clear,0);
 console.log('PASS images: cross-origin PNG copy, responsive-image full pixels, exact original bytes, genuine WebP and transparency.');
 for(const [path,options] of [['/image.jpg',{}],['/raw',{}],['/image.png',{blob:true}]]){await pin(path,options);await button('png').click();await done('png');const output=await clip();assert.deepEqual([output.width,output.height],[32,20]);}
 for(const path of ['/image.svg','/vector-asset']){await pin(path);assert.equal(await button('png').count(),0);assert.equal(await button('svgcopy').getAttribute('aria-label'),'Copy SVG markup');await button('svgcopy').click();await done('svgcopy');assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),svg);const file=await download('dl');assert.equal(file.bytes.toString(),svg);const webpFile=await download('webp');assert.equal(webpFile.bytes.toString('ascii',8,12),'WEBP');}
 await context.addCookies([{name:'image_session',value:'allowed',url:origin,sameSite:'Lax'}]);await pin('/protected.png');const authenticated=await download('dl');assert(authenticated.bytes.equals(png));
 console.log('PASS images: JPEG, SVG rasterization, sniffed MIME, page blob URLs and authenticated original exports.');
 await pin('/slow.png');await button('png').click();assert.equal(await button('png').getAttribute('aria-busy'),'true');assert.equal(await button('png').getAttribute('data-tip'),'Copying…');await done('png');
 for(const path of ['/missing.png','/not-image']){await pin(path);await button('png').click();await page.waitForFunction(()=>!!document.querySelector('#specter-inspector').shadowRoot.querySelector('[data-cp="png"]').dataset.exportError);assert.notEqual(await button('png').getAttribute('data-tip'),'Image copied');assert(await button('png').isEnabled());}
 await pin('/image.png');
 async function patch(mode){await worker.evaluate(async({tabId,mode})=>chrome.scripting.executeScript({target:{tabId},func:mode=>{if(mode==='deny'){window.__imageWrite=navigator.clipboard.write;navigator.clipboard.write=async()=>{throw new DOMException('Denied','NotAllowedError');};}if(mode==='restoreWrite')navigator.clipboard.write=window.__imageWrite;if(mode==='wrongMime'){window.__imageToBlob=HTMLCanvasElement.prototype.toBlob;HTMLCanvasElement.prototype.toBlob=function(cb,type,quality){return window.__imageToBlob.call(this,cb,type==='image/webp'?'image/png':type,quality);};}if(mode==='restoreMime')HTMLCanvasElement.prototype.toBlob=window.__imageToBlob;if(mode==='captureFail'){window.__imageSend=chrome.runtime.sendMessage;chrome.runtime.sendMessage=function(message,callback){if(message.type==='capture'){callback(null);return;}return window.__imageSend.apply(this,arguments);};}if(mode==='restoreCapture')chrome.runtime.sendMessage=window.__imageSend;},args:[mode]}),{tabId,mode});}
 await patch('deny');await button('png').click();await page.waitForFunction(()=>!!document.querySelector('#specter-inspector').shadowRoot.querySelector('[data-cp="png"]').dataset.exportError);assert((await button('png').getAttribute('data-tip')).includes('denied'));await patch('restoreWrite');
 await patch('wrongMime');await button('webp').click();await page.waitForFunction(()=>!!document.querySelector('#specter-inspector').shadowRoot.querySelector('[data-cp="webp"]').dataset.exportError);assert((await button('webp').getAttribute('data-tip')).includes('WebP export'));await patch('restoreMime');
 await pin('/large.png');await button('png').click();await page.waitForFunction(()=>document.querySelector('#specter-inspector').shadowRoot.querySelector('[data-cp="png"]').dataset.exportError?.includes('too large'));const largeOriginal=await download('dl');assert(largeOriginal.bytes.equals(largePng),'conversion bounds must not block a bounded original download');
 console.log('PASS images: pending state, HTTP/decode failures, clipboard denial and unsupported WebP never claim success.');
 await pin('/image.png');const shot=await download('shot');assert.equal(shot.name,'element.png');const dpr=await page.evaluate(()=>devicePixelRatio);assert.deepEqual([shot.bytes.readUInt32BE(16),shot.bytes.readUInt32BE(20)],[64*dpr,40*dpr]);
 await pin('/image.png');const beforeFailure=downloads.length;await patch('captureFail');await button('shot').click();await page.waitForFunction(()=>!!document.querySelector('#specter-inspector').shadowRoot.querySelector('[data-cp="shot"]').dataset.exportError);assert.equal(downloads.length,beforeFailure,'a failed tile must not save a partial image');assert.equal(await page.locator('#specter-inspector').evaluate(el=>el.style.visibility),'');await patch('restoreCapture');
 await pin('',{vector:true});await button('svgcopy').click();await done('svgcopy');const markup=await page.evaluate(()=>navigator.clipboard.readText());assert(markup.includes('xmlns="http://www.w3.org/2000/svg"'));assert(markup.includes('rgb(210, 30, 50)'));const vector=await download('svgdl');assert(vector.bytes.toString().includes('rgb(210, 30, 50)'));
 assert.deepEqual(errors,[]);console.log('PASS images: fixed-position element screenshot and self-contained SVG copy/download styling.');
}finally{
 if(context&&previousClipboard){const page=context.pages().find(page=>page.url().startsWith(origin));if(page)await page.evaluate(async records=>{if(records.length)await navigator.clipboard.write(records.map(types=>new ClipboardItem(Object.fromEntries(types.map(({type,data})=>[type,new Blob([new Uint8Array(data)],{type})])))));},previousClipboard).catch(()=>{});}
 await context?.close();for(const server of [site,assets])server.close();await rm(profile,{recursive:true,force:true});
}
