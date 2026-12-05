// Isolated native Edge installation. No mocked extension APIs or normal profile.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const server=createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><body style="font:16px Arial;background:white;margin:0"><style>:root{--primary:#222}.item{display:block;padding:8px;color:#222}</style><button class="item">One</button><button class="item">Two</button><button class="item">Three</button><button class="item" style="padding:16px">Four</button><div style="height:1200px;background:#f4f3f8">Long page</div></body></html>');});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const profile=await mkdtemp(join(tmpdir(),'specter-edge-native-')),extension=resolve('Specter-test-chromium');
let context;
try{
 context=await chromium.launchPersistentContext(profile,{executablePath:process.env.EDGE_PATH||'/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',headless:process.env.SPECTER_HEADED!=='1',acceptDownloads:true,viewport:null,ignoreDefaultArgs:['--disable-extensions'],args:['--disable-extensions-except='+extension,'--load-extension='+extension]});
 const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker',{timeout:15000});
 const extensionOrigin=worker.url().split('/').slice(0,3).join('/');
 console.log('Native extension worker:',worker.url());
 await worker.evaluate(async headed=>{const windows=await chrome.windows.getAll();await chrome.windows.update(windows[0].id,{left:0,top:0,width:headed?1000:800,height:headed?900:600});},process.env.SPECTER_HEADED==='1');
 const fixture=await context.newPage();await fixture.goto('http://127.0.0.1:'+server.address().port+'/fixture');
 const popup=await context.newPage();await popup.goto(extensionOrigin+'/popup.html');await popup.getByRole('button',{name:'Inspect page',exact:true}).waitFor();
 const popupChecks=await popup.evaluate(()=>({
  unnamed:[...document.querySelectorAll('button')].filter(el=>el.getClientRects().length&&!el.textContent.trim()&&!el.getAttribute('aria-label')&&!el.title).length,
  tiny:[...document.querySelectorAll('button,textarea')].filter(el=>el.getClientRects().length&&parseFloat(getComputedStyle(el).fontSize)<12).length,
  overflow:document.documentElement.scrollWidth>innerWidth
 }));
 assert.equal(popupChecks.unnamed,0);assert.equal(popupChecks.tiny,0);assert.equal(popupChecks.overflow,false);
 assert.equal(await popup.getByRole('textbox',{name:'Tokens'}).count(),0,'entry routes do not show an unrelated paste field');
 assert(await popup.getByRole('button',{name:'Check this page',exact:true}).evaluate(button=>button.classList.contains('action-secondary')));
 assert(await popup.getByRole('button',{name:'Scan page health',exact:true}).evaluate(button=>button.classList.contains('action-secondary')));

 await fixture.bringToFront();
 await popup.getByRole('button',{name:'Read this page',exact:true}).click();
 assert.equal(await popup.getByRole('tab').count(),0);

 await popup.locator('.page-value').first().waitFor({state:'attached'});
 assert(await popup.locator('.page-value').count()>0);console.log('PASS native Edge: popup, permissions, scripting and page-value inventory.');
 await popup.getByRole('button',{name:'Back',exact:true}).click();
 await popup.getByRole('button',{name:'Paste tokens',exact:true}).click();
 await popup.getByRole('textbox',{name:'Tokens',exact:true}).fill('{"colors":{"brand":"#ff0000"},"spacing":[8],"radii":[4]}');
 await fixture.bringToFront();
 await popup.getByRole('button',{name:'Continue',exact:true}).evaluate(button=>button.click());
 await popup.getByRole('button',{name:'Compare with this page',exact:true}).waitFor();
 assert.equal(await popup.locator('.reference-steps').count(),0);
 await fixture.bringToFront();
 await popup.getByRole('button',{name:'Compare with this page',exact:true}).evaluate(button=>button.click());
 await popup.locator('.token-results').waitFor();
 assert.equal(await popup.getByRole('button',{name:'Compare with this page',exact:true}).count(),0);
 assert(await popup.getByRole('button',{name:'Compare again',exact:true}).isVisible());
 assert.equal(await popup.locator('.comparison-summary dd').count(),2);
 await popup.evaluate(()=>{window.__originalClose=window.close;window.close=()=>{};});
 await worker.evaluate(async tabId=>{await chrome.scripting.executeScript({target:{tabId},func:()=>{chrome.runtime.onMessage.addListener((message,sender,reply)=>{if(message?.type==='showTokenVariables'&&message.mode==='differences')reply({error:'Legacy CSS viewer must not receive differences'});});}});},await worker.evaluate(async origin=>(await chrome.tabs.query({})).find(tab=>tab.url?.startsWith(origin)).id,new URL(fixture.url()).origin));
 await popup.getByRole('button',{name:'View differences in a modal',exact:true}).click();
 const differenceDialog=fixture.getByRole('dialog',{name:'Reference differences',exact:true});await differenceDialog.waitFor();
 assert(await differenceDialog.getByRole('columnheader',{name:'Current page',exact:true}).first().isVisible());
 assert(await differenceDialog.getByRole('columnheader',{name:'Reference comparison',exact:true}).first().isVisible());
 assert(await differenceDialog.locator('tbody tr').count()>0,'actual differences render in the page modal');
 assert.equal(await differenceDialog.getByRole('searchbox').count(),0,'unused CSS search does not appear');
 assert(await differenceDialog.getByRole('button',{name:'Show on page',exact:true}).first().isVisible());
 assert.equal(await fixture.getByRole('dialog',{name:'CSS variables',exact:true}).count(),0);
 const modalBox=await differenceDialog.boundingBox();const viewport=await fixture.evaluate(()=>({width:innerWidth,height:innerHeight}));assert(modalBox.width>Math.min(600,viewport.width-40));assert(Math.abs(modalBox.x+modalBox.width/2-viewport.width/2)<3);
 await differenceDialog.getByRole('button',{name:'Show on page',exact:true}).first().click();
 await differenceDialog.waitFor({state:'detached'});
 await fixture.getByRole('button',{name:'Clear highlights',exact:true}).waitFor();assert(await fixture.locator('[data-selection-marker]').count()>0);await fixture.keyboard.press('Escape');
 await popup.evaluate(()=>{window.close=window.__originalClose;});
 await fixture.bringToFront();await popup.reload();await popup.locator('.token-results').waitFor();
 console.log('PASS comparison report survives popup reload with matching document and reference.');

 assert(await popup.locator('.token-results .value-category').count()>0);
 assert.equal(await popup.locator('.token-results details[open]').count(),0);


 const styles=await worker.evaluate(async()=>Object.entries(await chrome.storage.local.get(null)).find(([key])=>key.startsWith('specter-styles:'))?.[1]);
 const opened=await worker.evaluate(async values=>chrome.tabs.sendMessage(values.tabId,{type:'showTokenVariables',url:values.url,documentId:values.documentId,graph:values.tokenGraph}),styles);assert(opened.opened);
 const variables=fixture.getByRole('dialog',{name:'CSS variables',exact:true});await variables.waitFor();await variables.getByRole('searchbox',{name:'Search CSS variables'}).fill('--primary');await variables.getByRole('button',{name:'--primary',exact:true}).click();assert(await variables.getByRole('heading',{name:'--primary',exact:true}).isVisible());await fixture.keyboard.press('Escape');assert.equal(await variables.count(),0);console.log('PASS native Edge: CSS variable modal, search, details and Escape dismissal.');
 await popup.evaluate(()=>document.querySelector('.review-scan').click());await popup.locator('.finding-row').first().waitFor();
 const stored=await worker.evaluate(async()=>Object.entries(await chrome.storage.local.get(null)).find(([key])=>key.startsWith('specter-review:'))?.[1]);
 assert(stored.latest.findings.some(f=>f.property==='padding'));console.log('PASS native Edge: interface scan and local storage.');
 await popup.evaluate(()=>document.querySelector('.finding-row').click());
 const reviewPanel=fixture.getByRole('region',{name:'Page review',exact:true});
 await reviewPanel.waitFor();
 const beforeDrag=await reviewPanel.boundingBox();
 const dragHandle=await reviewPanel.locator('[data-review-category]').boundingBox();
 await fixture.mouse.move(dragHandle.x+10,dragHandle.y+8);await fixture.mouse.down();
 await fixture.mouse.move(dragHandle.x-70,dragHandle.y+78,{steps:5});await fixture.mouse.up();
 const afterDrag=await reviewPanel.boundingBox();
 assert(Math.abs(afterDrag.x-beforeDrag.x)>20||Math.abs(afterDrag.y-beforeDrag.y)>20,'reviewer can be dragged away from page content');
 assert(afterDrag.x>=0&&afterDrag.y>=0);
 await fixture.getByRole('button',{name:'Clear highlights',exact:true}).waitFor();await fixture.getByRole('button',{name:'Clear highlights',exact:true}).click();
 console.log('PASS native Edge: messaging and page highlights.');
 await fixture.bringToFront();
 fixture.on('console',message=>console.log('Page console:',message.text()));
 await fixture.evaluate(()=>{window.__captureNotes=[];new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1)window.__captureNotes.push(node.textContent.slice(0,300));}).observe(document.documentElement,{childList:true});});
 await worker.evaluate(()=>{const create=chrome.windows.create.bind(chrome.windows);chrome.windows.create=options=>{if(options.url?.includes('capture-progress.html'))self.__progressOptions=options;return create(options);};});
 const progressPromise=context.waitForEvent('page');
 const downloadPromise=fixture.waitForEvent('download',{timeout:20000});downloadPromise.catch(()=>{});
 await worker.evaluate(async()=>{const [tab]=await chrome.tabs.query({active:true,currentWindow:true});await chrome.tabs.sendMessage(tab.id,{type:'fullPageShot'});});
 const progressPage=await progressPromise;await progressPage.waitForURL('**/capture-progress.html?id=*');
 await progressPage.getByRole('progressbar',{name:'Screenshot progress',exact:true}).waitFor();
 const progressWindow=await worker.evaluate(async()=>{const tabs=await chrome.tabs.query({});const tab=tabs.find(t=>t.url?.includes('capture-progress.html'));const windows=await chrome.windows.getAll();return {window:await chrome.windows.get(tab.windowId),anyFocused:windows.some(w=>w.focused),requested:self.__progressOptions};});
 assert.equal(progressWindow.requested.focused,true,'progress must request foreground rather than opening behind the browser');
 if(progressWindow.anyFocused)assert(progressWindow.window.focused,'progress must be the focused browser window');
 else console.log('Native harness has no OS-focused Edge window; foreground request verified, OS focus not asserted.');
 await progressPage.waitForFunction(()=>Number(document.getElementById('progress').getAttribute('aria-valuenow'))>0);
 assert.equal(await progressPage.locator('#progress').evaluate(el=>getComputedStyle(el).height),'16px');
 await progressPage.screenshot({path:resolve('qa/artifacts/capture-progress-window.png')});
 assert.equal(await fixture.locator('[data-specter-capture]').count(),0,'progress stays out of the captured page');
 const download=await downloadPromise;assert.equal(await download.failure(),null);const png=await readFile(await download.path());
 const dimensions=await fixture.evaluate(()=>({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,viewport:innerHeight,dpr:devicePixelRatio}));
 assert(Math.abs(png.readUInt32BE(16)-dimensions.width*dimensions.dpr)<=1);assert(png.readUInt32BE(20)>dimensions.viewport*dimensions.dpr);
 console.log('PASS native Edge: background capture API, stitched PNG download ('+png.readUInt32BE(16)+' × '+png.readUInt32BE(20)+').');
 await fixture.evaluate(()=>{document.querySelector('div').style.height='6000px';});
 await fixture.bringToFront();const cancelScroll=await fixture.evaluate(()=>document.scrollingElement.scrollTop);const cancelProgressPromise=context.waitForEvent('page');
 await worker.evaluate(async()=>{const [tab]=await chrome.tabs.query({active:true,currentWindow:true});await chrome.tabs.sendMessage(tab.id,{type:'fullPageShot'});});
 const cancelPage=await cancelProgressPromise;await cancelPage.waitForURL('**/capture-progress.html?id=*');await cancelPage.getByRole('button',{name:'Cancel screenshot'}).waitFor();
 const closed=cancelPage.waitForEvent('close');await cancelPage.keyboard.press('Escape');await closed;
 await fixture.waitForFunction(expected=>document.scrollingElement.scrollTop===expected,cancelScroll);
 console.log('PASS native Edge: stable progress window, Escape cancellation and scroll restoration.');

 // Test the actual picker and clipboard in this temporary profile.
 await fixture.bringToFront();await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(fixture.url()).origin});
 const previousClipboard=await fixture.evaluate(()=>navigator.clipboard.readText());
 try{
  await fixture.evaluate(()=>{const sample=document.createElement('div');sample.id='native-picker-sample';sample.style.cssText='position:fixed;left:100px;top:200px;width:120px;height:90px;background:linear-gradient(to right,#dd2211 50%,#2255dd 50%)';document.body.append(sample);});
  await worker.evaluate(async()=>{const [tab]=await chrome.tabs.query({active:true,currentWindow:true});await chrome.tabs.sendMessage(tab.id,{type:'pickColor'});});
  await fixture.getByRole('button',{name:'Close colour picker',exact:true}).waitFor();await fixture.mouse.move(149,240);
  const swatch=fixture.getByRole('group',{name:'Nearby colours'}).getByRole('button').first();await swatch.waitFor();const hex=(await swatch.getAttribute('aria-label')).replace('Copy nearby colour ','');
  await swatch.hover();assert.equal(await swatch.getAttribute('data-state'),'hover');await swatch.click();await fixture.getByText('Copied '+hex,{exact:true}).waitFor();
  assert.equal(await fixture.locator('[data-picker-readout]').count(),1);assert.equal(await fixture.locator('[data-picker-feedback]').count(),1);assert.equal(await swatch.getAttribute('data-state'),'copied');
  assert.equal((await fixture.evaluate(()=>navigator.clipboard.readText())).toUpperCase(),hex);await fixture.keyboard.press('Escape');assert.equal(await fixture.locator('[data-picker-readout]').count(),0);
  console.log('PASS native Edge: swatch hover/copy states, real clipboard, one local readout and Escape cleanup.');
 }finally{await fixture.evaluate(text=>navigator.clipboard.writeText(text),previousClipboard);}
 const origin=new URL(fixture.url()).origin;
 await worker.evaluate(async()=>{
   await chrome.storage.local.set({'specter-site-references':{'https://reference.example':{colors:{brand:'#123456'},fontSizes:[16],spacing:[8],radii:[4],baseline:{approved:true,name:'My app',origin:'https://reference.example',savedAt:1}}},tokens:{colors:{},fontSizes:[],spacing:[],radii:[]}});
 });
 const referencePopup=await context.newPage();await referencePopup.goto(extensionOrigin+'/popup.html');await fixture.bringToFront();await referencePopup.reload();
 assert.equal(await referencePopup.getByRole('button',{name:'Choose saved reference',exact:true}).count(),0,'one reference does not need a dropdown');
 await fixture.bringToFront();await referencePopup.getByRole('button',{name:'Use My app',exact:true}).evaluate(button=>button.click());
 await referencePopup.getByRole('button',{name:'Compare with this page',exact:true}).waitFor();
 const saved=await worker.evaluate(async()=> (await chrome.storage.local.get('specter-site-references'))['specter-site-references']);
 assert.equal(saved[origin].baseline.name,'My app');assert.equal(saved[origin].baseline.sourceOrigin,'https://reference.example');
 assert.equal(saved['https://reference.example'].baseline.origin,'https://reference.example');
 await referencePopup.getByRole('button',{name:'Choose another token source',exact:true}).evaluate(button=>button.click());
 await referencePopup.getByRole('button',{name:'Paste tokens',exact:true}).waitFor();
 await fixture.bringToFront();await referencePopup.getByRole('button',{name:'Read this page',exact:true}).evaluate(button=>button.click());
 await referencePopup.getByRole('button',{name:'View page styles in a modal',exact:true}).waitFor();
 await fixture.reload();await fixture.bringToFront();
 await referencePopup.getByRole('button',{name:'Replace saved reference',exact:true}).evaluate(button=>button.click());
 await referencePopup.getByRole('button',{name:'Compare with this page',exact:true}).waitFor();
 assert.equal(await worker.evaluate(async origin=>(await chrome.storage.local.get('specter-site-references'))['specter-site-references'][origin].baseline.name,origin),new URL(origin).host,'reading a new page names it after its domain, never the previously selected reference');
 await referencePopup.getByRole('button',{name:'Choose another token source',exact:true}).evaluate(button=>button.click());
 await referencePopup.getByRole('button',{name:'Choose saved reference',exact:true}).evaluate(button=>button.click());
 await fixture.bringToFront();await referencePopup.getByRole('menuitem',{name:'Use My app from reference.example',exact:true}).evaluate(button=>button.click());
 await referencePopup.getByRole('button',{name:'Compare with this page',exact:true}).waitFor();
 await fixture.bringToFront();await referencePopup.getByRole('button',{name:'Delete saved tokens',exact:true}).evaluate(button=>button.click());
 await referencePopup.getByRole('button',{name:'Paste tokens',exact:true}).waitFor();
 assert.equal(Object.keys(await worker.evaluate(async()=>(await chrome.storage.local.get('specter-site-references'))['specter-site-references'])).length,0);
 console.log('PASS single-reference use without dropdown, source navigation and total deletion.');
 await worker.evaluate(async()=>{
   const references=Object.fromEntries(Array.from({length:4},(_,i)=>['https://limit'+i+'.example',{colors:{brand:'#123456'},fontSizes:[16],spacing:[],radii:[],baseline:{approved:true,name:'Limit '+i,origin:'https://limit'+i+'.example'}}]));
   await chrome.storage.local.set({'specter-site-references':references});
 });
 await fixture.bringToFront();await referencePopup.reload();
 const menuTrigger=referencePopup.getByRole('button',{name:'Choose saved reference',exact:true});
 await menuTrigger.evaluate(button=>button.click());
 assert.equal(await referencePopup.getByRole('menuitem',{name:/^Use Limit/}).count(),4);
 await fixture.bringToFront();await referencePopup.getByRole('menuitem',{name:'Use Limit 0 from limit0.example',exact:true}).evaluate(button=>button.click());
 await referencePopup.getByText('4 saved site references reached. Remove an existing reference before adding another site.',{exact:true}).waitFor();
 await menuTrigger.evaluate(button=>button.click());
 await referencePopup.getByRole('menuitem',{name:'Delete Limit 3',exact:true}).evaluate(button=>button.click());
 await referencePopup.getByRole('menu',{name:'Saved references'}).waitFor({state:'detached'});
 await menuTrigger.evaluate(button=>button.click());
 await fixture.bringToFront();await referencePopup.getByRole('menuitem',{name:'Use Limit 0 from limit0.example',exact:true}).evaluate(button=>button.click());
 await referencePopup.getByRole('button',{name:'Compare with this page',exact:true}).waitFor();
 await menuTrigger.press('ArrowDown');await referencePopup.getByRole('menu',{name:'Saved references'}).waitFor();
 assert.equal(await referencePopup.getByRole('menuitem',{name:'Use Limit 0 from limit0.example',exact:true}).count(),1);
 await referencePopup.waitForFunction(()=>document.activeElement?.getAttribute('role')==='menuitem');
 await referencePopup.getByRole('menuitem',{name:'Use Limit 0 from limit0.example',exact:true}).press('Escape');
 assert.equal(await menuTrigger.getAttribute('aria-expanded'),'false');
 console.log('PASS multi-reference menu, inline deletion, four-site limit and keyboard navigation.');
}catch(error){console.error('Native test failed:',error);throw error;}finally{await context?.close();server.close();await rm(profile,{recursive:true,force:true});}
