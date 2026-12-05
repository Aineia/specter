import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve(import.meta.dirname,'../docs');
const server=createServer(async(req,res)=>{const path=resolve(root,'.'+new URL(req.url,'http://local').pathname);if(path!==root&&!path.startsWith(root+'/')){res.writeHead(403);return res.end();}try{res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.mp4':'video/mp4','.webm':'video/webm','.jpg':'image/jpeg'})[extname(path)]||'text/plain');res.end(await readFile(path===root?resolve(root,'index.html'):path));}catch{res.writeHead(404);res.end();}});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on('pageerror',error=>errors.push(error.message));
 const url='http://127.0.0.1:'+server.address().port+'/index.html';
 await page.goto(url);await page.evaluate(()=>document.fonts.ready);await page.waitForFunction(()=>document.documentElement.dataset.mediaReady==='true');
 assert(await page.getByRole('link',{name:'Add to Edge',exact:false}).isVisible());assert(await page.getByRole('link',{name:'Add to Firefox',exact:false}).isVisible());
 assert.equal(await page.getByRole('link',{name:'Enea Papa',exact:true}).count(),1);
 assert.equal(await page.locator('.site-header').isVisible(),false);assert.equal(await page.locator('.sidebar-brand').isVisible(),true);assert.equal(await page.locator('.hero-install a').count(),3);
 assert.equal(await page.locator('#demo').count(),0);assert.equal(await page.getByText('Try the demo',{exact:true}).count(),0);
 assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(252, 252, 252)');
 const favicon=await page.evaluate(async()=>{const image=new Image();image.src=document.querySelector('link[rel="icon"]').href;await image.decode();const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const context=canvas.getContext('2d');context.drawImage(image,0,0,64,64);const pixels=context.getImageData(0,0,64,64).data;let dark=0;for(let i=0;i<pixels.length;i+=4)if(pixels[i]<40&&pixels[i+1]<40&&pixels[i+2]<40&&pixels[i+3]>200)dark++;return{white:[...context.getImageData(32,2,1,1).data],dark};});assert.deepEqual(favicon.white,[255,255,255,255]);assert(favicon.dark>100);
 const links=page.locator('.nav-links a');assert.equal(await links.count(),8);assert.equal(await page.locator('.nav-heading').count(),1);assert.equal(await page.locator('.nav-introduction').evaluate(el=>getComputedStyle(el,'::before').display),'none');
 for(const href of await links.evaluateAll(nodes=>nodes.map(el=>el.getAttribute('href'))))assert(await page.locator(href).count(),'sidebar anchor must exist');
 assert.equal(await page.locator('.media-placeholder').count(),0);assert.equal(await page.locator('.media-slot video').count(),10);assert.equal(await page.locator('#tokens .media-grid video').count(),2);
 assert.equal(await page.locator('#tokens').evaluate(el=>el.previousElementSibling.id),'inspect');assert.equal(await page.locator('#tokens .section-index').textContent(),'02 / Design tokens');assert.equal(await page.locator('#images .media-grid video').count(),3);assert.equal(await page.locator('#colours .media-grid video').count(),2);assert.equal(await page.locator('#images video').count(),3);assert.equal(await page.locator('#colours video').count(),2);assert.equal(await page.locator('#images').evaluate(el=>el.previousElementSibling.id),'colours');
 for(const video of await page.locator('.media-slot video').all()){
  assert.equal(await video.getAttribute('preload'),'metadata');assert.equal(await video.getAttribute('autoplay'),null);assert(await video.evaluate(el=>el.controls&&el.playsInline&&el.paused));
  await video.evaluate(async el=>{el.muted=true;await el.play();});await page.waitForFunction(()=>[...document.querySelectorAll('video')].some(el=>!el.paused&&el.currentTime>.1));await video.evaluate(el=>el.pause());
 }
 const players=page.locator('.media-slot video');await players.nth(0).evaluate(async el=>{el.muted=true;await el.play();});await players.nth(1).evaluate(async el=>{el.muted=true;await el.play();});assert(await players.nth(0).evaluate(el=>el.paused));await players.nth(1).evaluate(el=>el.pause());

 assert.equal(await page.locator('.nav-frame').evaluate(el=>getComputedStyle(el).borderTopWidth),'0px');assert.equal(await page.locator('.nav-frame').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(239, 239, 239)');
 await page.evaluate(()=>{document.querySelector('.nav-links a[href="#review"]').addEventListener('click',()=>{window.__navStates=[];},{once:true,capture:true});window.__navStates=[];window.__navObserver=new MutationObserver(()=>{const active=document.querySelector('.nav-links a[aria-current="location"]');if(active)window.__navStates.push(active.hash);});window.__navObserver.observe(document.querySelector('.nav-content'),{attributes:true,subtree:true,attributeFilter:['aria-current']});});
 await page.getByRole('link',{name:'Interface review',exact:true}).click();
 await page.waitForFunction(()=>{const active=document.querySelector('.nav-links a[aria-current="location"]'),frame=document.querySelector('.nav-frame');return active?.hash==='#review'&&Math.abs(frame.getBoundingClientRect().top-active.getBoundingClientRect().top)<1;});
 await page.waitForFunction(()=>Math.abs(document.getElementById('review').getBoundingClientRect().top-(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)+parseFloat(getComputedStyle(document.getElementById('review')).scrollMarginTop)))<3);assert((await page.evaluate(()=>window.__navStates)).every(id=>id==='#review'),'smooth navigation must not flash intermediate selections: '+JSON.stringify(await page.evaluate(()=>window.__navStates)));await page.evaluate(()=>window.__navObserver.disconnect());
 await page.evaluate(()=>document.getElementById('images').scrollIntoView({behavior:'instant',block:'start'}));await page.waitForFunction(()=>document.querySelector('.nav-links a[aria-current="location"]')?.hash==='#images');
 await page.evaluate(()=>{scrollTo({top:0,behavior:'instant'});document.activeElement?.blur();});
 await mkdir(new URL('./artifacts/',import.meta.url),{recursive:true});await page.locator('#images').screenshot({path:new URL('./artifacts/showcase-image-videos.png',import.meta.url).pathname,animations:'disabled'});await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:new URL('./artifacts/launch-desktop.png',import.meta.url).pathname,fullPage:true,animations:'disabled'});
 for(const width of [375,320]){
  await page.setViewportSize({width,height:800});assert.equal(await page.locator('.site-header').isVisible(),true);assert.equal(await page.locator('.sidebar-brand').isVisible(),false);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,'page must not overflow on small screens');
  const menu=page.getByRole('button',{name:'Open feature navigation',exact:true});await menu.click();await page.getByRole('link',{name:'Interface review',exact:true}).waitFor();
  assert.equal(await page.locator('#feature-sidebar').evaluate(el=>el.inert),false);await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false');assert.equal(await page.locator('#feature-sidebar').evaluate(el=>el.inert),true);
 }
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:new URL('./artifacts/launch-mobile.png',import.meta.url).pathname,fullPage:true,animations:'disabled'});
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:1280,height:900});assert.equal(await page.locator('.nav-marker').evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
 // A tiny generated recording checks real video loading without adding a demo asset.
 const bytes=await page.evaluate(()=>new Promise(resolve=>{const canvas=document.createElement('canvas');canvas.width=160;canvas.height=90;const ctx=canvas.getContext('2d');ctx.fillStyle='#eee';ctx.fillRect(0,0,160,90);const stream=canvas.captureStream(10),recorder=new MediaRecorder(stream,{mimeType:'video/webm'}),chunks=[];recorder.ondataavailable=event=>chunks.push(event.data);recorder.onstop=async()=>{stream.getTracks().forEach(track=>track.stop());resolve([...new Uint8Array(await new Blob(chunks,{type:'video/webm'}).arrayBuffer())]);};recorder.start();setTimeout(()=>{ctx.fillStyle='#333';ctx.fillRect(20,20,50,40);},60);setTimeout(()=>recorder.stop(),350);}));
 await page.route('**/fixture.webm',route=>route.fulfill({contentType:'video/webm',body:Buffer.from(bytes)}));
 await page.route('**/media.json',route=>route.fulfill({json:{inspect:{src:'assets/logo-mark.svg',type:'image',alt:'Inspector capture'},screenshots:{src:'fixture.webm',type:'video',alt:'Capture recording'}}}));
 await page.goto(url);await page.waitForFunction(()=>document.documentElement.dataset.mediaReady==='true');
 await page.waitForFunction(()=>{const image=document.querySelector('[data-media-slot="inspect"] img');return image?.complete&&image.naturalWidth>0;});
 const video=page.locator('[data-media-slot="screenshots"] video');await video.evaluate(el=>el.load());await page.waitForFunction(()=>document.querySelector('video')?.readyState>=1);
 assert.equal(await video.getAttribute('preload'),'metadata');assert.equal(await video.getAttribute('autoplay'),null);assert(await video.evaluate(el=>el.controls&&el.playsInline));
 assert(await video.evaluate(async el=>{el.loop=true;el.muted=true;el.currentTime=0;await el.play();const playing=!el.paused;el.pause();return playing;}));
 assert.deepEqual(errors,[]);console.log('PASS: neutral palette, sidebar scroll marker, anchors, mobile drawer/Escape, reduced motion, media placeholders, real image/video loading and store links.');
}finally{await browser.close();server.close();}
