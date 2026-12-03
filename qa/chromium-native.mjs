// Isolated native Edge installation. No mocked extension APIs or normal profile.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const server=createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><body style="font:16px Arial;background:white;margin:0"><style>.item{display:block;padding:8px;color:#222}</style><button class="item">One</button><button class="item">Two</button><button class="item">Three</button><button class="item" style="padding:16px">Four</button><div style="height:1200px;background:#f4f3f8">Long page</div></body></html>');});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const profile=await mkdtemp(join(tmpdir(),'specter-edge-native-')),extension=resolve('Specter-test-chromium');
let context;
try{
 context=await chromium.launchPersistentContext(profile,{executablePath:process.env.EDGE_PATH||'/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',headless:true,acceptDownloads:true,viewport:null,ignoreDefaultArgs:['--disable-extensions'],args:['--window-size=1000,900','--disable-extensions-except='+extension,'--load-extension='+extension]});
 const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker',{timeout:15000});
 const extensionOrigin=worker.url().split('/').slice(0,3).join('/');
 console.log('Native extension worker:',worker.url());
 const fixture=await context.newPage();await fixture.goto('http://127.0.0.1:'+server.address().port+'/fixture');
 const popup=await context.newPage();await popup.goto(extensionOrigin+'/popup.html');await popup.getByRole('button',{name:'Inspect page',exact:true}).waitFor();
 await fixture.bringToFront();
 await popup.evaluate(()=>document.querySelector('.token-explore > button').click());
 await popup.locator('.page-value').first().waitFor();
 assert(await popup.locator('.page-value').count()>0);console.log('PASS native Edge: popup, permissions, scripting and page-value inventory.');
 await popup.evaluate(()=>document.querySelector('.review-scan').click());await popup.locator('.finding-row').first().waitFor();
 const stored=await worker.evaluate(async()=>Object.entries(await chrome.storage.local.get(null)).find(([key])=>key.startsWith('specter-review:'))?.[1]);
 assert(stored.latest.findings.some(f=>f.property==='padding'));console.log('PASS native Edge: interface scan and local storage.');
 await popup.evaluate(()=>document.querySelector('.finding-row').click());
 await fixture.getByRole('button',{name:'Clear highlights',exact:true}).waitFor();await fixture.getByRole('button',{name:'Clear highlights',exact:true}).click();
 console.log('PASS native Edge: messaging and page highlights.');
 await fixture.bringToFront();
 fixture.on('console',message=>console.log('Page console:',message.text()));
 await fixture.evaluate(()=>{window.__captureNotes=[];new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1)window.__captureNotes.push(node.textContent.slice(0,300));}).observe(document.documentElement,{childList:true});});
 const downloadPromise=fixture.waitForEvent('download',{timeout:20000});downloadPromise.catch(()=>{});
 await worker.evaluate(async()=>{const [tab]=await chrome.tabs.query({active:true,currentWindow:true});await chrome.tabs.sendMessage(tab.id,{type:'fullPageShot'});});
 const download=await downloadPromise;assert.equal(await download.failure(),null);const png=await readFile(await download.path());
 const dimensions=await fixture.evaluate(()=>({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,viewport:innerHeight}));
 assert(Math.abs(png.readUInt32BE(16)-dimensions.width)<=1);assert(png.readUInt32BE(20)>dimensions.viewport);
 console.log('PASS native Edge: background capture API, stitched PNG download ('+png.readUInt32BE(16)+' × '+png.readUInt32BE(20)+').');
}catch(error){console.error('Native test failed:',error);throw error;}finally{await context?.close();server.close();await rm(profile,{recursive:true,force:true});}
