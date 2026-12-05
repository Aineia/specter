// Real extension reloads with a live inspector; no mocked browser APIs.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const server=createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><body style="font:16px Arial"><button style="margin:100px;padding:20px">Inspect me</button>');});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const profile=await mkdtemp(join(tmpdir(),'specter-reload-')),extension=resolve('Specter-test-chromium');let context;
try{
 context=await chromium.launchPersistentContext(profile,{executablePath:process.env.EDGE_PATH||'/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',headless:true,timeout:30000,ignoreDefaultArgs:['--disable-extensions'],args:['--disable-extensions-except='+extension,'--load-extension='+extension]});
 let worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker',{timeout:15000});
 const page=await context.newPage(),warnings=[],errors=[];
 page.on('console',message=>{if(/could not persist stop|extension context invalidated/i.test(message.text()))warnings.push(message.text());});
 page.on('pageerror',error=>errors.push(error.message));
 const url='http://127.0.0.1:'+server.address().port;
 await page.goto(url);
 for(let iteration=0;iteration<2;iteration++){
  await worker.evaluate(()=>chrome.storage.local.set({settings:{theme:'light',inspectEnabled:true}}));
  await page.waitForFunction(()=>!!document.querySelector('#specter-inspector'));
  await page.mouse.move(150,140);await page.locator('#specter-inspector .card').waitFor();
  const restarted=context.waitForEvent('serviceworker',{timeout:15000});
  await worker.evaluate(()=>{setTimeout(()=>chrome.runtime.reload(),50);});
  worker=await restarted;
  // Escape still reaches the old, detached content script in this open tab.
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.querySelector('#specter-inspector').shadowRoot.querySelector('.card').style.display==='none');
  await page.reload();
  await page.waitForFunction(()=>!!document.querySelector('#specter-inspector'));
  await page.keyboard.press('Escape');
  let stopped=false;for(let attempt=0;attempt<30;attempt++){stopped=await worker.evaluate(()=>chrome.storage.local.get('settings').then(({settings})=>settings.inspectEnabled===false));if(stopped)break;await page.waitForTimeout(50);}assert(stopped,'fresh script persists inspector stop');
 }
 assert.deepEqual(warnings,[]);assert.deepEqual(errors,[]);
 console.log('PASS native reload: two real extension reloads, old-page Escape cleanup, refreshed scripts and persisted stop; no invalid-context warnings or page errors.');
}finally{await context?.close();server.close();await rm(profile,{recursive:true,force:true});}
