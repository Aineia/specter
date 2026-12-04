// Real extension APIs: compare controls/download and clipboard content, not labels alone.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const server=createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><style>body{margin:0;background:#fff;height:1400px}p{position:fixed;box-sizing:border-box;margin:0;width:180px;height:60px;font:16px/22px Arial;color:#616161;background:white;padding:8px;border:2px solid #123456;border-radius:4px}#a{left:60px;top:170px}#b{left:350px;top:170px;height:90px;font-size:18px}</style><p id="a">First</p><p id="b">Second</p>');});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port,profile=await mkdtemp(join(tmpdir(),'specter-actions-')),extension=fileURLToPath(new URL('../Specter-test-chromium',import.meta.url));let context,previous,page;
try{
 context=await chromium.launchPersistentContext(profile,{executablePath:process.env.CHROME_PATH||process.env.EDGE_PATH||'/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',headless:true,acceptDownloads:true,viewport:null,ignoreDefaultArgs:['--disable-extensions'],args:['--window-size=1000,900','--disable-extensions-except='+extension,'--load-extension='+extension]});
 const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker',{timeout:15000});page=await context.newPage();await page.goto(origin);await context.grantPermissions(['clipboard-read','clipboard-write'],{origin});
 previous=await page.evaluate(async()=>{try{return await Promise.all((await navigator.clipboard.read()).map(item=>Promise.all(item.types.map(async type=>({type,data:[...new Uint8Array(await(await item.getType(type)).arrayBuffer())]})))));}catch{return null;}});
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 const tabId=await worker.evaluate(async origin=>(await chrome.tabs.query({})).find(tab=>tab.url?.startsWith(origin)).id,origin);
 async function pin(x=90,y=190){await worker.evaluate(()=>chrome.storage.local.set({settings:{theme:'light',inspectEnabled:false}}));await page.waitForFunction(()=>!document.querySelector('#specter-inspector')||document.querySelector('#specter-inspector').shadowRoot.querySelector('.card').style.display==='none');await worker.evaluate(()=>chrome.storage.local.set({settings:{theme:'light',inspectEnabled:true}}));await page.mouse.move(x,y);await page.locator('#specter-inspector .card').waitFor();await page.mouse.click(x,y);}
 const button=kind=>page.locator('#specter-inspector [data-cp="'+kind+'"]');
 const text=()=>page.evaluate(()=>navigator.clipboard.readText());
 async function copy(kind){await button(kind).click();await page.waitForFunction(kind=>document.querySelector('#specter-inspector').shadowRoot.querySelector('[data-cp="'+kind+'"]').classList.contains('done'),kind);return text();}
 await pin();await page.evaluate(()=>navigator.clipboard.writeText('keep clipboard'));
 await button('tok').click();await page.waitForFunction(()=>!!document.querySelector('#specter-inspector').shadowRoot.querySelector('[data-cp="tok"]').dataset.exportError);assert.equal(await text(),'keep clipboard');assert.equal(await button('tok').evaluate(el=>el.classList.contains('done')),false);
 const reference={colors:{brand:'#616161','--alias':'rgb(97, 97, 97)',border:'#123456',unused:'#ff0000'},fontSizes:[16,24],spacing:[8,32],radii:[4,50],baseline:{approved:true,origin}};
 await worker.evaluate(tokens=>chrome.storage.local.set({tokens}),reference);await pin();
 const matches=JSON.parse(await copy('tok'));assert.deepEqual(matches,{colors:{brand:'#616161','--alias':'#616161',border:'#123456'},fontSizes:[16],spacing:[8],radii:[4]});
 const css=await copy('css');assert(css.includes('font-size: 16px;')&&css.includes('color: rgb(97, 97, 97);'));assert(!css.startsWith('{'));
 const tailwind=await copy('tw');assert(tailwind.includes('text-[16px]')&&tailwind.includes('text-[#616161]'));assert(!tailwind.includes('var('),'Tailwind must not invent CSS variables from JSON token names');
 await page.evaluate(()=>document.querySelector('#a').style.borderRadius='50%');await pin();assert.equal(JSON.parse(await copy('tok')).radii,undefined,'50% radius must not match a 50px token');
 await page.evaluate(()=>document.querySelector('#a').style.borderRadius='4px');
 await worker.evaluate(tokens=>chrome.storage.local.set({tokens:{...tokens,colors:{unused:'#f00'},fontSizes:[99],spacing:[99],radii:[99]}}),reference);await pin();await page.evaluate(()=>navigator.clipboard.writeText('no match'));await button('tok').click();await page.waitForFunction(()=>!!document.querySelector('#specter-inspector').shadowRoot.querySelector('[data-cp="tok"]').dataset.exportError);assert.equal(await text(),'no match');assert.match(await button('tok').getAttribute('data-tip'),/No saved tokens/);
 await worker.evaluate(tokens=>chrome.storage.local.set({tokens}),reference);await pin();
 await worker.evaluate(tabId=>chrome.scripting.executeScript({target:{tabId},func:()=>{window.__inspectorWrite=navigator.clipboard.writeText;navigator.clipboard.writeText=async()=>{throw new DOMException('Denied','NotAllowedError');};}}),tabId);
 for(const kind of ['css','tok','tw']){await button(kind).click();await page.waitForFunction(kind=>!!document.querySelector('#specter-inspector').shadowRoot.querySelector('[data-cp="'+kind+'"]').dataset.exportError,kind);assert.equal(await button(kind).evaluate(el=>el.classList.contains('done')),false);assert(await button(kind).isEnabled());}
 await worker.evaluate(tabId=>chrome.scripting.executeScript({target:{tabId},func:()=>{navigator.clipboard.writeText=window.__inspectorWrite;}}),tabId);
 await button('cmp').click();await page.mouse.click(380,190);const card=page.locator('#specter-inspector .card');await card.getByText('Compare',{exact:true}).waitFor();assert(!await card.innerText().then(value=>value.includes('undefined')));assert.equal(await card.locator('[data-cmpsave] svg.lucide-download').count(),1);assert.equal(await card.locator('[data-cmpx] svg.lucide-x').count(),1);
 const ready=page.waitForEvent('download');await card.getByRole('button',{name:'Save redline PNG',exact:true}).click();const download=await ready;assert.equal(await download.failure(),null);assert.equal(download.suggestedFilename(),'redline.png');const png=await readFile(await download.path());assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');assert(png.readUInt32BE(16)>180&&png.readUInt32BE(20)>60);
 await card.getByRole('button',{name:'Close comparison',exact:true}).click();await button('cmp').waitFor();await button('cmp').click();await page.mouse.click(380,190);await page.keyboard.press('Escape');await button('cmp').waitFor();await page.evaluate(()=>{const span=document.createElement('span');span.id='icon-group';span.style.cssText='position:fixed;left:60px;top:360px;font:24px/40px Arial';span.innerHTML='<svg id="icon" width="40" height="40" viewBox="0 0 40 40" style="pointer-events:none;vertical-align:middle"><rect width="40" height="40" fill="blue"/></svg> Copilot';document.body.append(span);});
 await pin(80,380);await page.locator('#specter-inspector [data-cp="svgcopy"]').waitFor();await page.locator('#specter-inspector [data-cp="svgcopy"]').click();await page.waitForFunction(()=>navigator.clipboard.readText().then(value=>value.startsWith('<svg')));assert((await text()).includes('id="icon"'));
 await pin(145,380);await button('tok').waitFor();assert.equal(await page.locator('#specter-inspector [data-cp="svgcopy"]').count(),0,'text beside the icon must keep the wrapper selection');
 await page.evaluate(()=>document.querySelector('#icon').style.visibility='hidden');await pin(80,380);assert.equal(await page.locator('#specter-inspector [data-cp="svgcopy"]').count(),0,'hidden media must not be selected');
 assert.deepEqual(errors,[]);
 console.log('PASS native inspector: actual CSS, matching-token JSON and literal Tailwind; no-reference/no-match/clipboard-denial feedback; percentage-unit guard; Compare icons, PNG download, close and Escape.');
}finally{
 if(previous&&page&&!page.isClosed())await page.evaluate(async records=>{if(records.length)await navigator.clipboard.write(records.map(types=>new ClipboardItem(Object.fromEntries(types.map(({type,data})=>[type,new Blob([new Uint8Array(data)],{type})])))));},previous).catch(()=>{});
 await context?.close();server.close();await rm(profile,{recursive:true,force:true});
}
