import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { scanInterface } from '../recovery-source/interface-scan.js';
import { runInterfaceScan, restoreInterfaceScan } from '../recovery-source/review-store.js';
import { referenceStatus, opaqueColour } from '../recovery-source/reference.js';
import { nearbyColors } from '../recovery-source/nearby-colors.js';
import {pageHealth} from '../recovery-source/page-health.js';
import {calloutPosition, findingAdvice} from '../recovery-source/finding-copy.js';

const root=resolve(fileURLToPath(new URL('../Specter-test-chromium',import.meta.url)));
const server=createServer(async(req,res)=>{
  if(req.url==='/sample-image.svg'){res.setHeader('Content-Type','image/svg+xml');await new Promise(done=>setTimeout(done,60));return res.end('<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12"><rect width="12" height="12" fill="red"/></svg>');}
  if(req.url==='/fixture'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><html><body style="font-family:Arial;margin:60px"><style>:root{--brand:#ff0000;--font-size-body:16px;--space-1:8px}.test-btn{padding:8px;background:white;color:black;border:1px solid black}</style><button id="a" class="test-btn">One</button><button id="b" class="test-btn">Two</button><button id="c" class="test-btn">Three</button><button id="outlier" class="test-btn" style="padding:16px">Four</button><img id="missing" width="12" height="12" src="/sample-image.svg"><div style="position:absolute;top:250px;left:100px;width:50px;height:100px;background:#ff0000"></div><div style="position:absolute;top:250px;left:150px;width:50px;height:100px;background:#00ff00"></div></body></html>');}
  const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!path.startsWith(root+'/')){res.writeHead(403);return res.end();}
  try{res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'})[extname(path)]||'application/octet-stream');res.end(await readFile(path));}catch{res.writeHead(404);res.end();}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const context=await browser.newContext({viewport:{width:900,height:700},permissions:['clipboard-read','clipboard-write']});
const store={settings:{theme:'light',inspectEnabled:false,heatmap:true}};
let activeUrl=origin+'/fixture';
let fixture, popup; const errors=[];
const api={
  tabs:{query:async()=>[{id:1,url:activeUrl}],sendMessage:async(id,message)=>fixture.evaluate(message=>{
    let response;for(const fn of window.__messages)fn(message,{},value=>{response=value;});return response;
  },message)},
  scripting:{executeScript:async({func,args=[]})=>[{frameId:0,result:await fixture.evaluate(({source,args})=>(0,eval)('('+source+')')(...args),{source:func.toString(),args})}]},
  storage:{local:{get:async key=>({[key]:store[key]}),set:async patch=>Object.assign(store,patch)}}
};
await context.exposeBinding('extensionBridge',async(_,type,payload)=>{
  if(type==='get')return api.storage.local.get(payload);
  if(type==='set')return api.storage.local.set(payload);
  if(type==='query')return api.tabs.query();
  if(type==='execute')return [{frameId:0,result:await fixture.evaluate(({source,args})=>(0,eval)('('+source+')')(...args),payload)}];
  if(type==='send')return api.tabs.sendMessage(1,payload);
  if(type==='capture')return 'data:image/png;base64,'+(await fixture.screenshot()).toString('base64');
});
await context.addInitScript(()=>{
  const event=()=>({addListener(){},removeListener(){}});window.__messages=[];
  window.chrome={runtime:{id:'test',getURL:path=>location.origin+'/'+path,onMessage:{addListener(fn){window.__messages.push(fn);}},connect:()=>({onMessage:event(),onDisconnect:event(),postMessage(){},disconnect(){}}),sendMessage:(message,cb)=>{const p=window.extensionBridge('capture');if(cb)p.then(cb);return p;}},
    tabs:{query:()=>window.extensionBridge('query'),sendMessage:(id,message)=>window.extensionBridge('send',message),create(){}},
    storage:{local:{get:(key,cb)=>{const p=window.extensionBridge('get',key);if(cb)p.then(cb);return p;},set:patch=>window.extensionBridge('set',patch)},onChanged:event()},
    scripting:{executeScript:({func,args=[]})=>window.extensionBridge('execute',{source:func.toString(),args})}};
});
const openPopup=async()=>{popup=await context.newPage();popup.on('pageerror',e=>errors.push(e.message));await popup.setViewportSize({width:362,height:600});await popup.goto(origin+'/popup.html');await popup.getByRole('button',{name:'Inspect page',exact:true}).waitFor();};
try{
  fixture=await context.newPage();fixture.on('pageerror',e=>errors.push(e.message));await fixture.goto(origin+'/fixture');
  await fixture.addScriptTag({url:origin+'/content-scripts/content.js'});
  await fixture.waitForFunction(()=>document.querySelector('#specter-inspector'));
  assert.equal(await fixture.locator('.heatchip').count(),0,'no empty red badge with an old enabled setting');
  assert.equal(referenceStatus({},origin),'missing');
  assert.equal(referenceStatus({baseline:{approved:false,origin}},origin),'unconfirmed');
  assert.equal(referenceStatus({baseline:{approved:true,origin}},origin),'ready');
  assert.equal(referenceStatus({baseline:{approved:true,origin}},'https://other.example'),'different-site');
  assert.equal(await fixture.evaluate(opaqueColour,'#FF0000'),'#ff0000');
  assert.equal(await fixture.evaluate(opaqueColour,'rgba(255,0,0,.5)'),null);
  assert.equal(await fixture.evaluate(opaqueColour,'var(--brand)'),null);

  const initial=await runInterfaceScan(api,scanInterface);
  assert(initial.findings.some(f=>f.property==='padding'));
  assert(initial.findings.some(f=>f.property==='alt'));
  assert(initial.fonts.find(f=>f.family==='Arial').count>=4);
  const restored=await restoreInterfaceScan(api);assert.equal(restored.stale,false);
  await openPopup();await popup.getByRole('button',{name:'Re-run audit',exact:true}).waitFor();
  assert(await popup.locator('.finding-row').count()>=2);
  assert(await popup.locator('.lucide-icon').count()>=6);
  assert.equal(await popup.locator('.finding-group').count(),2);
  assert(await popup.locator('.finding-advice').filter({hasText:'image description'}).isVisible());
  assert.equal(await popup.locator('details.finding-group').count(),0,'single findings should not need an accordion');
  await popup.evaluate(()=>scrollTo(0,200));
  await popup.getByRole('navigation',{name:'Quick controls'}).waitFor();
  await popup.getByRole('button',{name:'Settings',exact:true}).click();
  assert(await popup.getByRole('dialog',{name:'Settings'}).isVisible());
  await popup.getByRole('button',{name:'Close settings'}).click();
  await popup.evaluate(()=>scrollTo(0,0));
  await popup.waitForFunction(()=>!document.querySelector('.compact-toolbar'));

  assert.equal(await popup.locator('.scan-totals > div + div').evaluate(el=>getComputedStyle(el).borderLeftWidth),'1px');
  assert.equal(await popup.getByLabel('Report format').count(),0);
  assert.equal(await popup.locator('.review-section .font-row').count(),0);
  assert(await popup.getByRole('button',{name:'Download Markdown report',exact:true}).isVisible());
  assert(await popup.getByRole('button',{name:'Download JSON report',exact:true}).isVisible());
  await popup.getByRole('button',{name:'Explore page styles',exact:true}).click();
  await popup.getByRole('button',{name:'View page styles',exact:true}).waitFor();
  assert.equal(store.tokens,undefined,'exploring must not overwrite a design reference');
  await popup.screenshot({animations:"disabled",path:fileURLToPath(new URL('./artifacts/tokens-explore-light.png',import.meta.url)),fullPage:true});
  await popup.evaluate(()=>scrollTo(0,0));await popup.waitForFunction(()=>!document.querySelector('.compact-toolbar'));
  await popup.getByRole('button',{name:'Settings',exact:true}).click();
  await popup.getByRole('button',{name:'Dark',exact:true}).click();
  await popup.getByRole('button',{name:'Close settings',exact:true}).click();
  await popup.screenshot({animations:"disabled",path:fileURLToPath(new URL('./artifacts/tokens-explore-dark.png',import.meta.url)),fullPage:true});
  assert.equal(await popup.evaluate(()=>document.documentElement.scrollWidth),362,'token content must fit the popup');
  await popup.getByRole('button',{name:'Settings',exact:true}).click();
  await popup.getByRole('button',{name:'Light',exact:true}).click();
  await popup.getByRole('button',{name:'Close settings',exact:true}).click();

  assert(await popup.locator('.page-value').count()>0);
  assert.equal(await popup.getByRole('button',{name:'Use as reference',exact:true}).count(),0);
  assert.equal(await popup.locator('.value-category[open]').count(),0,'page categories start collapsed');
  await popup.getByRole('tab',{name:'Use your tokens',exact:true}).click();await popup.getByRole('textbox',{name:'Tokens',exact:true}).fill('{"colors":{"brand":"#5b4ddb"},"fontSizes":[16]}');await popup.getByRole('button',{name:'Check page',exact:true}).click();
  await popup.getByRole('button',{name:'Re-check page',exact:true}).waitFor();assert.equal(store["specter-site-references"][origin].baseline.approved,true);assert.equal(store.settings.heatmap,true);assert(await popup.getByRole('textbox',{name:'Tokens',exact:true}).isVisible());
  const savedReference=JSON.stringify(store["specter-site-references"][origin]);
  await popup.getByRole('tab',{name:'Explore this page',exact:true}).click();
  await popup.getByRole('button',{name:'Refresh page styles',exact:true}).click();
  await popup.getByRole('button',{name:'Refresh page styles',exact:true}).waitFor();
  assert.equal(JSON.stringify(store["specter-site-references"][origin]),savedReference,'refreshing values must preserve an existing reference');
  await popup.locator('.value-category').first().locator('summary').click();
  const valueButton=popup.locator('.page-value').first();await valueButton.click();
  await fixture.getByRole('button',{name:'Clear highlights',exact:true}).waitFor();
  const marker=fixture.locator('[data-selection-marker]').first();
  assert.equal(await marker.evaluate(el=>getComputedStyle(el).borderTopWidth),'4px');
  const markerRect=await marker.boundingBox(),sourceRect=await fixture.locator(store['specter-styles:1'].categories.colours[0].nodes[0].selector).boundingBox();
  assert(Math.abs(markerRect.x+4-(sourceRect.x-2))<1,'highlight must leave 2px between the element and border');

  await fixture.getByRole('button',{name:'Clear highlights',exact:true}).click();
  await popup.getByRole('tab',{name:'Use your tokens',exact:true}).click();
  await popup.screenshot({animations:"disabled",path:fileURLToPath(new URL('./artifacts/tokens-reference-light.png',import.meta.url)),fullPage:true});
  await fixture.evaluate(()=>document.documentElement.style.fontSize='18px');
  await popup.getByRole('textbox',{name:'Tokens',exact:true}).fill('--font-size-body: 1rem; --colour-text: #000;');
  await popup.getByRole('button',{name:/^(Check page|Re-check page)$/,exact:true}).click();
  await popup.waitForFunction(()=>document.querySelector('.token-input').value==='');
  assert.deepEqual(store["specter-site-references"][origin].fontSizes,[18],'CSS rem values must use the inspected page root');
  await popup.getByRole('textbox',{name:'Tokens',exact:true}).fill('{"colors":{"text":"#000"},"fontSizes":["1.25rem"]}');
  await popup.getByRole('button',{name:/^(Check page|Re-check page)$/,exact:true}).click();
  await popup.waitForFunction(()=>document.querySelector('.token-input').value==='');
  assert.deepEqual(store["specter-site-references"][origin].fontSizes,[22.5],'JSON rem values must use the same inspected-page root');
  await fixture.evaluate(()=>document.documentElement.style.fontSize='');


  await popup.getByRole('button',{name:'Scan page health',exact:true}).click();
  await popup.getByRole('button',{name:'Re-scan page health',exact:true}).waitFor();
  const health=popup.locator('.tool-card').filter({has:popup.getByRole('heading',{name:'Page health',exact:true})});
  assert.equal(await health.locator('.font-row').count(),0,'font families belong to page styles');
  await popup.getByRole('tab',{name:'Explore this page',exact:true}).click();
  const families=popup.locator('.value-category').filter({has:popup.locator('summary').filter({hasText:'Font families'})});await families.locator('summary').click();
  assert.equal(await families.locator('.font-row small').first().evaluate(el=>getComputedStyle(el).fontSize),'14px');assert.equal(await families.locator('summary svg circle').count(),0);assert.equal(await families.locator('summary svg').first().evaluate(el=>getComputedStyle(el).transform),'none');assert.equal(await families.locator('summary > small').evaluate(el=>getComputedStyle(el).fontSize),'14px');
  assert.equal(await health.locator('.timing-dots i').first().evaluate(el=>getComputedStyle(el).width),'8px');
  await families.getByRole('button',{name:'Show Arial on page',exact:true}).click();
  await fixture.getByRole('button',{name:'Clear highlights',exact:true}).waitFor();
  assert(await fixture.locator('[data-selection-marker]').count()>=4);
  assert(await fixture.getByRole('region',{name:'Page selection',exact:true}).isVisible());
  await fixture.getByRole('button',{name:'Clear highlights',exact:true}).click();
  assert(await health.locator('.timing-dots').count()>=2);
  assert(await health.locator('.resource-row').count()>0);
  const imageResource=health.locator('.resource-row').filter({hasText:'sample-image.svg'});
  assert.equal(await imageResource.locator('a').getAttribute('href'),origin+'/sample-image.svg');
  await imageResource.getByRole('button',{name:'Show sample-image.svg on page',exact:true}).click();
  await fixture.getByRole('button',{name:'Clear highlights',exact:true}).waitFor();
  await fixture.getByRole('button',{name:'Clear highlights',exact:true}).click();
  await popup.screenshot({animations:"disabled",path:fileURLToPath(new URL('./artifacts/grouped-health.png',import.meta.url)),fullPage:true});

  await popup.getByRole('button',{name:"Show Padding on page",exact:true}).click();
  await fixture.getByRole('button',{name:'Clear highlights',exact:true}).waitFor();
  await popup.close();assert(await fixture.getByRole('button',{name:'Clear highlights',exact:true}).isVisible());
  await fixture.getByRole('button',{name:'Clear highlights',exact:true}).click();
  await fixture.locator('#outlier').evaluate(el=>el.style.padding='8px');
  await openPopup();await popup.getByRole('button',{name:'Re-run audit',exact:true}).click();
  await popup.getByText('1 resolved',{exact:true}).waitFor();
  assert(!store['specter-review:1'].latest.findings.some(f=>f.property==='padding'));
  assert.equal(store['specter-review:1'].latest.comparison.still,1);
  await popup.screenshot({animations:"disabled",path:fileURLToPath(new URL('./artifacts/review-workflow.png',import.meta.url)),fullPage:true});
  await popup.close();
  // The original snapshot identifies the previous document and must not locate
  // matching-looking nodes after a navigation/reload.
  await fixture.reload();await fixture.addScriptTag({url:origin+'/content-scripts/content.js'});
  const stale=await restoreInterfaceScan(api);assert.equal(stale.stale,true);
  const reply=await api.tabs.sendMessage(1,{type:'showReviewFinding',url:initial.url,documentId:initial.documentId,nodes:initial.findings[0].nodes});assert.match(reply.error,/page changed/);
  await openPopup();await popup.evaluate(()=>{window.__closeRequests=0;window.close=()=>{window.__closeRequests++;};});await popup.getByRole('button',{name:'Inspect page',exact:true}).click();await popup.waitForFunction(()=>window.__closeRequests===1);await popup.close();
  await api.storage.local.set({settings:{...(await api.storage.local.get('settings')).settings,inspectEnabled:false}});
  await openPopup();await popup.evaluate(()=>{window.__closeRequests=0;window.close=()=>{window.__closeRequests++;};scrollTo(0,180);});await popup.locator('[data-compact-control="inspect"]').waitFor();await popup.locator('[data-compact-control="inspect"]').click();await popup.waitForFunction(()=>window.__closeRequests===1);await popup.close();await api.storage.local.set({settings:{...(await api.storage.local.get('settings')).settings,inspectEnabled:false}});
  // The picker uses a real screenshot, contextual swatches and cleanup.
  await fixture.evaluate(()=>{navigator.clipboard.writeText=async text=>{window.__copied=text;};for(const fn of window.__messages)fn({type:'pickColor'},{},()=>{});});
  await fixture.mouse.move(150,280);
  const swatches=fixture.getByRole('group',{name:'Nearby colours'});
  await swatches.getByRole('button').first().waitFor();
  await fixture.evaluate(()=>{const style=document.createElement('style');style.id='picker-hostile-css';style.textContent='button{padding:17px 30px!important;min-width:140px!important;line-height:60px!important;text-align:left!important;text-indent:13px!important;letter-spacing:7px!important}button::before{content:"→"!important;display:block!important}';document.head.append(style);});
  const centres=await swatches.getByRole('button').evaluateAll(buttons=>buttons.map(button=>{const box=button.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(button);const text=range.getBoundingClientRect();return {width:box.width,height:box.height,dx:Math.abs(text.x+text.width/2-box.x-box.width/2),dy:Math.abs(text.y+text.height/2-box.y-box.height/2)};}));
  for(const centre of centres){assert.equal(centre.width,28);assert.equal(centre.height,28);assert(centre.dx<=1.5&&centre.dy<=1.5,'digits must remain centred under hostile page button CSS');}
  assert.equal(await fixture.getByRole('button',{name:'Close colour picker',exact:true}).evaluate(el=>getComputedStyle(el).paddingLeft),'0px');
  await fixture.evaluate(()=>document.querySelector('#picker-hostile-css').remove());
  const label=await swatches.getByRole('button').first().getAttribute('aria-label');
  assert(await fixture.getByText('Nearby',{exact:true}).isVisible());
  const helperRect=await fixture.getByText('Nearby',{exact:true}).boundingBox(),trayRect=await swatches.boundingBox();
  assert(helperRect.x+helperRect.width<=trayRect.x-10||helperRect.x>=trayRect.x+trayRect.width+10||helperRect.y+helperRect.height<=trayRect.y-10||helperRect.y>=trayRect.y+trayRect.height+10,'Nearby helper must float with a clear gap from the swatches');
  assert(helperRect.x>=8&&helperRect.y>=8&&helperRect.x+helperRect.width<=892&&helperRect.y+helperRect.height<=692,'helper stays within the viewport');
  const swatchBox=await swatches.getByRole('button').first().boundingBox();

  await swatches.getByRole('button').first().hover();assert.equal(await swatches.getByRole('button').first().getAttribute('data-state'),'hover');
  assert(await fixture.locator('[data-specter-sample-marker]').isVisible(),'hover previews the sample even before explicit pause');
  await fixture.mouse.down();assert.equal(await swatches.getByRole('button').first().getAttribute('data-state'),'pressed');await fixture.mouse.up();
  await fixture.waitForFunction(()=>!!window.__copied);
  assert.equal(await swatches.getByRole('button').first().getAttribute('data-state'),'copied');assert.equal(await swatches.getByRole('button').first().locator('svg').count(),1);

  assert.equal(await fixture.evaluate(()=>window.__copied.toUpperCase()),label.replace('Copy nearby colour ',''));
  assert.equal(await swatches.count(),1);
  await swatches.getByRole('button').first().click();
  assert(await fixture.getByRole('button',{name:'Close colour picker',exact:true}).isVisible());
  const feedback=fixture.getByRole('status').filter({hasText:'Copied '});await feedback.waitFor();
  assert.equal(await feedback.count(),1);assert.equal(await fixture.locator('[data-picker-readout]').count(),1);assert.equal(await fixture.getByText(label.replace('Copy nearby colour ',''),{exact:true}).count(),0,'copied feedback replaces the hex instead of duplicating it');
  const feedbackBox=await feedback.boundingBox();assert(Math.abs(feedbackBox.y-swatchBox.y)<90);
  const copiedTray=await swatches.boundingBox();assert(feedbackBox.x+feedbackBox.width<=copiedTray.x-10||feedbackBox.x>=copiedTray.x+copiedTray.width+10||feedbackBox.y+feedbackBox.height<=copiedTray.y-10||feedbackBox.y>=copiedTray.y+copiedTray.height+10,'copy feedback must not cover other swatches');
  assert.equal(await fixture.locator('.heatchip').filter({hasText:/^0 /}).count(),0);
  const trayBeforePause=await swatches.boundingBox();
  await fixture.keyboard.press('Space');
  assert.deepEqual(await swatches.boundingBox(),trayBeforePause,'pausing never moves the colour tray');
  await fixture.getByRole('button',{name:'Resume colour picker',exact:true}).waitFor();
  const frozen=await fixture.getByRole('button',{name:'Copy main colour',exact:true}).boundingBox();
  await fixture.mouse.move(400,450);
  assert.deepEqual(await fixture.getByRole('button',{name:'Copy main colour',exact:true}).boundingBox(),frozen,'paused samples stay fixed');
  await swatches.getByRole('button').first().hover();
  assert(await fixture.locator('[data-specter-sample-marker]').isVisible(),'nearby sample position is marked');
  assert.equal(await fixture.locator('[data-specter-sample-marker]').evaluate(el=>getComputedStyle(el).borderRadius),'50%');
  await fixture.screenshot({path:new URL('./artifacts/picker-paused.png',import.meta.url).pathname,animations:'disabled'});
  const second=swatches.getByRole('button').nth(1),secondLabel=(await second.getAttribute('aria-label')).replace('Copy nearby colour ','');
  await second.hover();assert.equal(await second.getAttribute('data-state'),'hover');await second.click();await fixture.getByText('Copied '+secondLabel,{exact:true}).waitFor();
  assert.equal(await fixture.locator('[data-picker-feedback]').count(),1,'switching circles keeps a single copy readout');
  await fixture.evaluate(()=>{window.__copyRequests=[];navigator.clipboard.writeText=text=>new Promise(resolve=>window.__copyRequests.push({text,resolve}));});
  await swatches.getByRole('button').first().click();await second.click();await fixture.evaluate(()=>window.__copyRequests[1].resolve());await fixture.getByText('Copied '+secondLabel,{exact:true}).waitFor();await fixture.evaluate(()=>window.__copyRequests[0].resolve());
  assert(await fixture.getByText('Copied '+secondLabel,{exact:true}).isVisible(),'late clipboard responses cannot restore an older copied colour');
  await fixture.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw new Error('clipboard denied');};});await swatches.getByRole('button').first().click();await fixture.getByText('Could not copy',{exact:true}).waitFor();assert.equal(await swatches.getByRole('button').first().locator('svg').count(),0,'failed copy must not show a success checkmark');
  await fixture.evaluate(()=>{navigator.clipboard.writeText=async text=>{window.__copied=text;};});
  await fixture.keyboard.press('1');
  assert.equal(await fixture.evaluate(()=>window.__copied.toUpperCase()),label.replace('Copy nearby colour ',''));
  await fixture.getByRole('button',{name:'Copy main colour',exact:true}).click();
  const mainCopied=await fixture.evaluate(()=>window.__copied);
  assert.equal(await fixture.locator('[data-picker-readout]').count(),1);assert.equal(await fixture.locator('[data-picker-feedback]').count(),1,'main colour copying reuses the same readout');
  await fixture.keyboard.press('0');assert.equal(await fixture.evaluate(()=>window.__copied),mainCopied);
  await fixture.getByRole('button',{name:'Resume colour picker',exact:true}).click();
  await fixture.getByRole('button',{name:'Pause colour picker',exact:true}).waitFor();
  await fixture.getByRole('button',{name:'Close colour picker',exact:true}).click();
  assert.equal(await swatches.count(),0);
  assert.equal(await fixture.getByRole('button',{name:'Close colour picker',exact:true}).count(),0);
  const startPicker=async()=>{await fixture.evaluate(()=>{for(const fn of window.__messages)fn({type:'pickColor'},{},()=>{});});await fixture.getByRole('button',{name:'Close colour picker',exact:true}).waitFor();};
  // Opening the popup ends picking and must not leave capture canvases/feedback.
  await startPicker();await openPopup();
  await fixture.waitForFunction(()=>!document.querySelector('[data-specter-picker]'));
  assert.equal(await fixture.getByRole('group',{name:'Nearby colours'}).count(),0);
  await popup.close();
  // The next page tool also owns the screen exclusively.
  await startPicker();const selected=await fixture.evaluate(scanInterface);
  await api.tabs.sendMessage(1,{type:'showReviewFinding',nodes:selected.findings[0].nodes,url:selected.url,documentId:selected.documentId,title:'Selected finding'});
  assert.equal(await fixture.getByRole('button',{name:'Close colour picker',exact:true}).count(),0);
  await fixture.getByRole('button',{name:'Clear highlights',exact:true}).click();
  // Coalesce fast mouse hardware into one render, using two pixel reads rather
  // than one read for every nearby sample and every mouse event.
  await startPicker();
  await fixture.evaluate(()=>{window.__pixelReads=0;window.__originalPixelRead=CanvasRenderingContext2D.prototype.getImageData;CanvasRenderingContext2D.prototype.getImageData=function(...args){window.__pixelReads++;return window.__originalPixelRead.apply(this,args);};const cover=document.querySelector('[data-specter-picker]');for(let i=0;i<600;i++)cover.dispatchEvent(new MouseEvent('mousemove',{clientX:150+i%2,clientY:280,bubbles:true}));});
  await fixture.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
  const reads=await fixture.evaluate(()=>window.__pixelReads);assert(reads<=4,'mouse-event bursts must not cause repeated canvas readback');
  await fixture.getByRole('button',{name:'Close colour picker',exact:true}).click();
  await fixture.evaluate(()=>{CanvasRenderingContext2D.prototype.getImageData=window.__originalPixelRead;});
  const profiler=await context.newCDPSession(fixture);await profiler.send('Performance.enable');await profiler.send('HeapProfiler.collectGarbage');
  const metric=(entries,name)=>entries.metrics.find(m=>m.name===name)?.value||0;
  const before=await profiler.send('Performance.getMetrics');
  for(let cycle=0;cycle<5;cycle++){await startPicker();await fixture.getByRole('button',{name:'Close colour picker',exact:true}).click();assert.equal(await fixture.locator('[data-specter-picker]').count(),0);}
  await profiler.send('HeapProfiler.collectGarbage');const after=await profiler.send('Performance.getMetrics');
  const retained=metric(after,'JSHeapUsedSize')-metric(before,'JSHeapUsedSize');assert(retained<5_000_000,'repeated picker sessions should not retain a growing JS heap');
  const idleBefore=await profiler.send('Performance.getMetrics');await new Promise(done=>setTimeout(done,700));const idleAfter=await profiler.send('Performance.getMetrics');
  const idleMs=(metric(idleAfter,'TaskDuration')-metric(idleBefore,'TaskDuration'))*1000;assert(idleMs<100,'cleared tools should not keep the renderer busy');
  console.log('PERF: 600 mouse events used '+reads+' pixel reads; five picker cycles retained '+Math.round(retained/1024)+' KiB JS heap; idle renderer tasks '+idleMs.toFixed(1)+' ms over 700ms.');await profiler.detach();


  // A saved scan from the previous 50-reference cap must locate the rest
  // immediately; only visible text rectangles should be inserted into the DOM.
  await fixture.evaluate(()=>{const box=document.createElement('div');box.innerHTML=Array.from({length:130},(_,i)=>'<p>Font sample '+i+'</p>').join('');document.body.append(box);});
  const fontHealth=await fixture.evaluate(pageHealth),font=fontHealth.fontLocations.find(f=>f.family==='Arial');
  assert(font.count>=130);assert.equal(font.nodes.length,font.count);
  const started=performance.now();
  const located=await api.tabs.sendMessage(1,{type:'showReviewFinding',kind:'font',title:font.family,total:font.count,nodes:font.nodes.slice(0,50),url:fontHealth.url,documentId:fontHealth.documentId});
  assert.equal(located.matched,font.count);assert(performance.now()-started<2000,'font selection should finish promptly');
  assert.equal(await fixture.getByRole('tooltip').isVisible(),false,'font matching uses the selection bar without a second floating card');
  const callout=fixture.getByRole('region',{name:'Page selection',exact:true});
  const rect=await callout.boundingBox();assert(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=900&&rect.y+rect.height<=700);
  assert(await fixture.locator('[data-selection-marker]').count()<font.count,'offscreen markers should be skipped');
  await fixture.getByRole('button',{name:'Clear highlights',exact:true}).click();
  await fixture.evaluate(()=>{const paragraph=document.createElement('p');paragraph.id='merged-font';paragraph.style.cssText='font-family:Arial;position:fixed;left:40px;top:200px;width:600px';paragraph.innerHTML='One <span style="display:inline-block"><span style="display:block">matching</span></span> font <span>across</span> this paragraph';document.body.append(paragraph);});
  const nested=await fixture.evaluate(()=>{const p=document.querySelector('#merged-font');p.querySelectorAll('span').forEach((el,index)=>el.dataset.fontProbe=index);return {url:location.href,documentId:String(performance.timeOrigin),nodes:[p,...p.querySelectorAll('span')].map(el=>({selector:el.id?'#'+el.id:'#merged-font span[data-font-probe="'+el.dataset.fontProbe+'"]',tag:el.tagName.toLowerCase(),text:el.textContent.trim()}))};});
  await api.tabs.sendMessage(1,{type:'showReviewFinding',kind:'font',title:'Arial',nodes:nested.nodes,...nested});assert.equal(await fixture.locator('[data-selection-marker]').count(),1,'inline fragments share one font outline');await fixture.getByRole('button',{name:'Clear highlights',exact:true}).click();await fixture.evaluate(()=>document.querySelector('#merged-font').remove());
  for(const anchor of [{left:0,top:0,width:20,bottom:20},{left:310,top:480,width:10,bottom:500}]){
    const pos=calloutPosition(anchor,290,120,320,500);assert(pos.left>=12&&pos.left+290<=308);assert(pos.top>=0&&pos.top+120<=500);
  }
  assert.match(findingAdvice({property:'font-size',expected:'16px'}),/same job/);
  // A saved fractional text-size reference must match the same rendered size.
  await fixture.reload();
  await fixture.evaluate(()=>{for(const el of document.querySelectorAll('body *'))el.style.fontSize='14.5px';});
  store["specter-site-references"][origin]={colors:{},spacing:[],fontSizes:[14.5],radii:[],baseline:{approved:true,origin}};
  store.settings={theme:'light',inspectEnabled:false,heatmap:true};
  await fixture.addScriptTag({url:origin+'/content-scripts/content.js'});
  await fixture.waitForFunction(()=>document.querySelector('#specter-inspector'));
  assert.equal(await fixture.locator('.heatchip').count(),0,'fractional text sizes must not produce false mismatches');
  await openPopup();
  await popup.getByRole('tab',{name:'Use your tokens'}).click();
  await popup.getByRole('textbox',{name:'Tokens'}).fill('--base: 8px; --space-sm: var(--base); --radius-sm: 4px;');
  await fixture.locator('#outlier').evaluate(el=>el.style.borderRadius='9px');
  await popup.getByRole('button',{name:'Check page',exact:true}).click();
  await popup.getByRole('button',{name:/Corner radius · 9px/}).waitFor();
  await popup.getByRole('button',{name:/Spacing · 16px/}).waitFor();
  assert.deepEqual(store['specter-site-references'][origin].spacing,[8]);
  activeUrl='https://other.example/page';
  await openPopup();
  await popup.getByRole('tab',{name:'Use your tokens'}).click();
  assert.equal(await popup.locator('.reference-manage').count(),0);
  await popup.getByRole('textbox',{name:'Tokens'}).fill('{"spacing":[8],"radii":[4]}');
  await popup.getByRole('button',{name:'Check page',exact:true}).click();
  await popup.locator('.reference-manage').waitFor();
  assert.deepEqual(store['specter-site-references'][origin].spacing,[8]);
  assert.deepEqual(store['specter-site-references']['https://other.example'].radii,[4]);
  activeUrl=origin+'/fixture';
  await openPopup();
  await popup.getByRole('tab',{name:'Explore this page'}).click();
  await popup.getByRole('button',{name:'Replace this site’s reference'}).click();
  await popup.getByText('Reference saved for this site.').waitFor();
  assert.equal(store['specter-site-references'][origin].baseline.kind,'page');
  const sampled=nearbyColors({getImageData:(x,y,w,h)=>{const data=new Uint8ClampedArray(w*h*4);for(let row=0;row<h;row++)for(let col=0;col<w;col++)data.set(x+col<10?[255,0,0,255]:[0,255,0,255],(row*w+col)*4);return {data};}},40,40,10,10,[0,255,0]);
  assert.equal(sampled.length,1);assert.equal(sampled[0].hex,'#ff0000');
  assert.deepEqual(errors,[]);
  console.log('PASS: real DOM consistency scan, stored/reopened results, pinned location, fix and resolved comparison, stale-document guard, Lucide actions, screenshot-based nearby colour selection and cleanup.');
}finally{await browser.close();server.close();}
