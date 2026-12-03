// Native Firefox add-on smoke test, not a mocked extension-API fixture.
import {firefox} from 'playwright';
import {createServer} from 'node:http';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {connect} from '../specter/node_modules/web-ext-run/lib/firefox/remote.js';
import {FIREFOX_ID,VERSION} from '../build-recovery.mjs';

const server=createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><body style="font-family:Arial;margin:50px"><style>.item{padding:8px;background:white;color:black}</style><button class="item">One</button><button class="item">Two</button><button class="item">Three</button><button class="item" style="padding:16px">Four</button><div style="height:1200px;background:#f4f3f8">Long page</div></body></html>');});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const origin='http://127.0.0.1:'+server.address().port;
const portServer=createServer();await new Promise(done=>portServer.listen(0,'127.0.0.1',done));const port=portServer.address().port;await new Promise(done=>portServer.close(done));
const profile=await mkdtemp('/private/tmp/specter-firefox-native-');
const uuid='1905be51-cba2-44c8-89bd-a81ef2157d92';
let context,remote;
try{
  context=await firefox.launchPersistentContext(profile,{headless:true,viewport:{width:1000,height:800},args:['-start-debugger-server',String(port)],firefoxUserPrefs:{'devtools.debugger.remote-enabled':true,'devtools.debugger.prompt-connection':false,'devtools.chrome.enabled':true,'xpinstall.signatures.required':false,'extensions.webextensions.uuids':JSON.stringify({[FIREFOX_ID]:uuid})}});
  let error;
  for(let attempt=0;attempt<30;attempt++){try{remote=await connect(port);break;}catch(e){error=e;await new Promise(done=>setTimeout(done,100));}}
  if(!remote)throw error;
  await remote.installTemporaryAddon(resolve('Specter-test-firefox/manifest.json'),false);
  const addon=await remote.getInstalledAddon(FIREFOX_ID);
  console.log('Temporary add-on installed:',addon.id);
  const page=await context.newPage();await page.goto(origin+'/fixture');
  const popup=await context.newPage();await popup.goto('moz-extension://'+uuid+'/popup.html');
  await popup.getByRole('button',{name:'Inspect page',exact:true}).waitFor();
  const manifest=await popup.evaluate(()=>browser.runtime.getManifest());assert.equal(manifest.version,VERSION);assert(!manifest.permissions.includes('debugger'));
  console.log('Native Firefox popup loaded; manifest and API initialization passed.');
  await page.bringToFront();
  await popup.evaluate(()=>document.querySelector('.review-scan').click());
  await popup.locator('.finding-row').first().waitFor();
  assert(await popup.getByText('Spacing',{exact:true}).isVisible());
  const stored=await popup.evaluate(async()=>{const all=await browser.storage.local.get(null);return Object.entries(all).find(([key])=>key.startsWith('specter-review:'))?.[1];});
  assert(stored.latest.findings.some(f=>f.property==='padding'));
  console.log('Native Firefox scripting + scan + local storage passed.');
  await popup.evaluate(()=>document.querySelector('.finding-row').click());
  await page.getByRole('button',{name:'Clear highlights',exact:true}).waitFor();
  assert(await page.getByRole('tooltip').isVisible());
  await page.getByRole('button',{name:'Clear highlights',exact:true}).click();
  console.log('Native Firefox content messaging and on-page callout passed.');
  console.log('PASS: native temporary installation, popup, browser API facade, real scripting, storage, finding location.');
}finally{
  remote?.disconnect();await context?.close();server.close();await rm(profile,{recursive:true,force:true});
}
