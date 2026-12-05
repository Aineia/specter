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
import {collectPageValues} from '../recovery-source/page-values.js';
import {pageHealth} from '../recovery-source/page-health.js';
import {calloutPosition, findingAdvice} from '../recovery-source/finding-copy.js';

const root=resolve(fileURLToPath(new URL('../Specter-test-chromium',import.meta.url)));
const foreign=createServer((req,res)=>{res.setHeader('Content-Type','text/css');res.end(':root{--remote-token:#abcdef}');});
await new Promise(done=>foreign.listen(0,'127.0.0.1',done));
const server=createServer(async(req,res)=>{
  if(req.url==='/sample-image.svg'){res.setHeader('Content-Type','image/svg+xml');await new Promise(done=>setTimeout(done,60));return res.end('<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12"><rect width="12" height="12" fill="red"/></svg>');}
  if(req.url==='/fixture'){res.setHeader('Content-Type','text/html');return res.end("<!doctype html><html><body style=\"font-family:Arial;margin:60px;background:white\"><style>:root{--purple-500:#5b4ddb;--action:var(--purple-500);--button-bg:var(--action);--space-base:8px;--button-padding:var(--space-base);--text-body:16px}.test-btn{padding:8px;background:var(--button-bg);color:white;border:0;font:16px Arial}</style><h1>Review example</h1><h3>Project actions</h3><button id=\"a\" class=\"test-btn\">One</button><button id=\"b\" class=\"test-btn\">Two</button><button id=\"c\" class=\"test-btn\">Three</button><button id=\"outlier\" class=\"test-btn\" style=\"padding:16px;font-size:14px\">Four</button><button id=\"outlier-two\" class=\"test-btn\" style=\"padding:24px;font-size:18px\">Five</button><img id=\"missing\" width=\"12\" height=\"12\" src=\"/sample-image.svg\"></body></html>");}
  const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!path.startsWith(root+'/')){res.writeHead(403);return res.end();}
  try{res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'})[extname(path)]||'application/octet-stream');res.end(await readFile(path));}catch{res.writeHead(404);res.end();}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const context=await browser.newContext({viewport:{width:900,height:700},permissions:['clipboard-read','clipboard-write']});
const store={settings:{theme:'light',inspectEnabled:false,heatmap:true}};
let fixture, popup; const errors=[];
const api={
  tabs:{query:async()=>[{id:1,url:origin+'/fixture'}],sendMessage:async(id,message)=>fixture.evaluate(message=>{
    let response;for(const fn of window.__messages)fn(message,{},value=>{response=value;});return response;
  },message)},
  scripting:{executeScript:async({func,args=[]})=>[{frameId:0,result:await fixture.evaluate(({source,args})=>(0,eval)('('+source+')')(...args),{source:func.toString(),args})}]},
  storage:{local:{get:async key=>({[key]:store[key]}),set:async patch=>{const changes={};for(const [key,value] of Object.entries(patch)){changes[key]={oldValue:store[key],newValue:value};store[key]=value;}if(fixture)await fixture.evaluate(changes=>{for(const fn of window.__storageListeners||[])fn(changes,'local');},changes);}}}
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
  const event=()=>({addListener(){},removeListener(){}});window.__messages=[];window.__storageListeners=[];window.close=()=>{window.__closeRequests=(window.__closeRequests||0)+1;};
  window.chrome={runtime:{id:'test',getURL:path=>location.origin+'/'+path,onMessage:{addListener(fn){window.__messages.push(fn);}},connect:()=>({onMessage:event(),onDisconnect:event(),postMessage(){},disconnect(){}}),sendMessage:(message,cb)=>{const p=window.extensionBridge('capture');if(cb)p.then(cb);return p;}},
    tabs:{query:()=>window.extensionBridge('query'),sendMessage:(id,message)=>window.extensionBridge('send',message),create(){}},
    storage:{local:{get:(key,cb)=>{const p=window.extensionBridge('get',key);if(cb)p.then(cb);return p;},set:patch=>window.extensionBridge('set',patch)},onChanged:{addListener:fn=>window.__storageListeners.push(fn)}},
    scripting:{executeScript:({func,args=[]})=>window.extensionBridge('execute',{source:func.toString(),args})}};
});
const selectCategory=async name=>{for(let i=0;i<10;i++){if((await fixture.locator('[data-review-category]').innerText()).startsWith(name+' ·'))return;const previous=fixture.getByRole('button',{name:'Previous category',exact:true});if(await previous.isEnabled())await previous.click();else break;}for(let i=0;i<10;i++){if((await fixture.locator('[data-review-category]').innerText()).startsWith(name+' ·'))return;await fixture.getByRole('button',{name:'Next category',exact:true}).click();}throw new Error('Missing category '+name);};
const openPopup=async()=>{popup=await context.newPage();popup.on('pageerror',e=>errors.push(e.message));await popup.setViewportSize({width:362,height:600});await popup.goto(origin+'/popup.html');await popup.getByRole('button',{name:'Inspect page',exact:true}).waitFor();};
try{
  fixture=await context.newPage();fixture.on('pageerror',e=>errors.push(e.message));await fixture.goto(origin+'/fixture');await fixture.addScriptTag({url:origin+'/content-scripts/content.js'});await fixture.evaluate(port=>new Promise(resolve=>{const link=document.createElement('link');link.rel='stylesheet';link.href='http://127.0.0.1:'+port+'/foreign.css';link.onload=resolve;document.head.append(link);}),foreign.address().port);
  const values=await fixture.evaluate(collectPageValues),graph=values.tokenGraph;
  assert(graph.blockedSheets>0,'unreadable cross-origin definitions must be disclosed');
  assert(graph.tokens.some(t=>t.name==='--remote-token'&&!t.declarations.length),'computed names can be shown without inventing their blocked definitions');
  assert(graph.tokens.some(t=>t.name==='--button-bg'&&t.references.includes('--action')));
  assert(graph.tokens.some(t=>t.name==='--action'&&t.references.includes('--purple-500')));
  assert(graph.tokens.find(t=>t.name==='--purple-500').declarations.some(d=>d.value==='#5b4ddb'));
  assert(values.categories.colours.find(v=>v.value==='rgb(91, 77, 219)').tokenNames.includes('--button-bg'));
  await fixture.evaluate(()=>{const style=document.createElement('style');style.textContent=':root{--fallback-link:var(--not-defined, #fff);--modern-colour:oklch(.65 .12 250);--p3-one:color(display-p3 1 0 0);--p3-two:color(display-p3 1 .1 0)}.modern-sample{color:var(--modern-colour)}.p3-first{color:var(--p3-one)}.p3-second{color:var(--p3-two)}';document.head.append(style);for(const klass of ['modern-sample','p3-first','p3-second']){const p=document.createElement('p');p.className=klass;p.textContent='Modern colour sample';document.body.append(p);}});
  const modernValues=await fixture.evaluate(collectPageValues);
  assert(modernValues.categories.colours.some(item=>item.value.startsWith('oklch(')&&item.tokenNames.includes('--modern-colour')));
  const firstP3=modernValues.categories.colours.find(item=>item.tokenNames.includes('--p3-one'));
  assert(firstP3&&!firstP3.tokenNames.includes('--p3-two'),'distinct wide-gamut values must not collapse through sRGB clipping');
  const initial=await runInterfaceScan(api,scanInterface);assert(initial.findings.length>=5);
  await openPopup();await popup.getByRole('button',{name:'Re-run audit',exact:true}).waitFor();
  assert.equal(await popup.locator('details.finding-group').count(),2);
  assert.equal(await popup.locator('details.finding-group[open]').count(),1);
  assert.equal(await popup.locator('section.finding-group').count(),1);
  const spacing=popup.locator('details.finding-group').filter({has:popup.locator('summary').filter({hasText:'Spacing'})});assert(await spacing.evaluate(el=>el.open));
  const typography=popup.locator('details.finding-group').filter({has:popup.locator('summary').filter({hasText:'Typography'})});assert.equal(await typography.evaluate(el=>el.open),false);
  const badgeStyles=await popup.locator('.finding-group .group-count').evaluateAll(nodes=>nodes.map(el=>{const s=getComputedStyle(el);return [s.fontSize,s.fontWeight,s.height].join('|');}));assert.equal(new Set(badgeStyles).size,1,'category badges use identical typography');
  const row=spacing.locator('.finding-row').first();assert.equal(await row.locator('[role="tooltip"]').isVisible(),false);await row.hover();assert(await row.getByRole('tooltip').isVisible());assert.equal(await row.evaluate(el=>getComputedStyle(el).borderRadius),'10px');
  await row.click();await fixture.getByRole('button',{name:'Next finding',exact:true}).waitFor();
  assert(await popup.evaluate(()=>window.__closeRequests>0));await popup.close();
  await selectCategory('Typography');
  assert(await fixture.getByRole('tooltip').filter({hasText:'Text size'}).isVisible());
  await fixture.getByRole('button',{name:'Next finding',exact:true}).click();
  assert.equal(await fixture.getByRole('button',{name:'Next finding',exact:true}).isEnabled(),false);
  await fixture.getByRole('button',{name:'Previous finding',exact:true}).click();
  await selectCategory('Accessibility');assert(await fixture.getByRole('tooltip').filter({hasText:'Image description'}).isVisible());
  await fixture.getByRole('button',{name:'Clear highlights',exact:true}).click();
  const largeItems=Array.from({length:250},(_,i)=>({id:'large-'+i,group:'Page structure',title:'Heading sample '+i,advice:'Check the page outline.',nodes:initial.findings[0].nodes}));
  await api.tabs.sendMessage(1,{type:'showReviewFinding',url:initial.url,documentId:initial.documentId,reviewItems:largeItems,selectedId:'large-249'});
  assert(await fixture.getByText('250 of 250',{exact:true}).isVisible());await fixture.getByRole('button',{name:'Clear highlights',exact:true}).click();
  const refs=[...new Map(initial.findings.flatMap(item=>item.nodes).map(ref=>[ref.selector,ref])).values()].slice(0,2);assert.equal(refs.length,2);
  await api.tabs.sendMessage(1,{type:'showReviewFinding',url:initial.url,documentId:initial.documentId,reviewItems:[{id:'type-pair',group:'Typography',title:'Text size',nodes:refs},{id:'spacing-one',group:'Spacing',title:'Padding',nodes:[refs[0]]}],selectedId:'type-pair'});
  assert.equal(await fixture.locator('[data-review-category]').innerText(),'Typography · 2');assert.equal(await fixture.getByRole('combobox').count(),0);assert.equal(await fixture.getByRole('listitem').count(),2);
  assert(await fixture.getByText('1 of 2',{exact:true}).isVisible());await fixture.getByRole('button',{name:'Next finding',exact:true}).click();assert(await fixture.getByText('2 of 2',{exact:true}).isVisible());
  assert.equal(await fixture.getByRole('button',{name:'Next matching element',exact:true}).isVisible(),false);
  await fixture.mouse.move(1,1);await fixture.getByRole('button',{name:'Clear highlights',exact:true}).evaluate(el=>el.blur());await fixture.waitForFunction(()=>getComputedStyle(document.getElementById('specter-inspector').shadowRoot.querySelector('[aria-label="Clear highlights"]')).backgroundColor==='rgba(0, 0, 0, 0)');
  const closeStyle=await fixture.getByRole('button',{name:'Clear highlights',exact:true}).evaluate(el=>({bg:getComputedStyle(el).backgroundColor,align:getComputedStyle(el).alignItems,svg:!!el.querySelector('svg')}));assert.deepEqual(closeStyle,{bg:'rgba(0, 0, 0, 0)',align:'center',svg:true});
  await fixture.getByRole('button',{name:'Next category',exact:true}).click();assert.equal(await fixture.locator('[data-review-category]').innerText(),'Spacing · 1');
  await fixture.getByRole('button',{name:'Clear highlights',exact:true}).click();
  await openPopup();await popup.getByRole('switch',{name:'Accessibility overlay',exact:true}).click();
  const guide=fixture.getByRole('region',{name:'Accessibility guide'});await guide.waitFor();await fixture.screenshot({path:fileURLToPath(new URL('./artifacts/accessibility-guide.png',import.meta.url)),animations:'disabled'});assert(await guide.getByText('Accessibility review',{exact:true}).isVisible());assert(!/a11y/.test(await guide.innerText()));
  await guide.getByRole('button',{name:'Close accessibility overlay',exact:true}).click();
  await fixture.waitForFunction(()=>chrome.storage.local.get('settings').then(v=>v.settings.a11y===false));assert.equal(await guide.count(),0);
  await popup.close();await openPopup();await popup.getByRole('switch',{name:'Accessibility overlay',exact:true}).click();await guide.waitFor();
  await guide.getByRole('button',{name:/Review \d+ items?/}).click();await fixture.getByRole('button',{name:'Next finding',exact:true}).waitFor();assert.equal(await guide.count(),0);assert(await fixture.getByRole('tooltip').isVisible());await fixture.keyboard.press('Escape');
  await popup.close();await openPopup();await popup.getByRole('button',{name:'Explore page styles',exact:true}).click();await popup.getByRole('button',{name:'View page styles',exact:true}).waitFor();
  assert.equal(await popup.getByText('CSS scan limit reached. This is part of the token graph.',{exact:true}).count(),0);
  await popup.getByRole('button',{name:'View page styles',exact:true}).click();
  const stylesDialog=fixture.getByRole('dialog',{name:'Page styles',exact:true});await stylesDialog.waitFor();assert.equal(await stylesDialog.locator('.style-group[open]').count(),0);await stylesDialog.locator('.style-group > summary').first().click();await fixture.screenshot({path:fileURLToPath(new URL('./artifacts/page-styles.png',import.meta.url)),animations:'disabled'});const exportReady=fixture.waitForEvent('download');await stylesDialog.getByRole('button',{name:'Export page styles',exact:true}).click();const exported=await exportReady;const exportedValues=JSON.parse(await readFile(await exported.path(),'utf8'));assert.equal(exportedValues.approved,false);assert(Object.keys(exportedValues.colors).length>0);await stylesDialog.getByRole('button',{name:'CSS variables',exact:true}).click();
  const variables=fixture.getByRole('dialog',{name:'CSS variables',exact:true});await variables.waitFor();assert(await popup.evaluate(()=>window.__closeRequests>0));
  const search=variables.getByRole('searchbox',{name:'Search CSS variables'});
  await search.fill('--button-bg');await variables.getByRole('button',{name:'--button-bg',exact:true}).click();await variables.getByRole('button',{name:'--action',exact:true}).click();assert(await variables.getByRole('heading',{name:'--action',exact:true}).isVisible());
  await search.fill('--missing-test');assert(await variables.getByText('No variables found.',{exact:true}).isVisible());await search.fill('--fallback-link');await variables.getByRole('button',{name:'--fallback-link',exact:true}).click();assert.equal(await variables.getByRole('button',{name:'--not-defined',exact:true}).isEnabled(),false);
  await fixture.screenshot({path:fileURLToPath(new URL('./artifacts/css-variables.png',import.meta.url)),animations:'disabled'});
  await fixture.keyboard.press('Escape');assert.equal(await variables.count(),0);
  await popup.getByRole('button',{name:'View page styles',exact:true}).click();await stylesDialog.waitFor();await stylesDialog.getByRole('button',{name:'CSS variables',exact:true}).click();await variables.waitFor();await variables.getByRole('button',{name:'Close CSS variables',exact:true}).click();assert.equal(await variables.count(),0);
  await fixture.setViewportSize({width:320,height:640});await popup.getByRole('button',{name:'View page styles',exact:true}).click();await stylesDialog.waitFor();await stylesDialog.getByRole('button',{name:'CSS variables',exact:true}).click();await variables.waitFor();const bounds=await variables.boundingBox();assert(bounds.x>=0&&bounds.x+bounds.width<=320);await fixture.mouse.click(1,1);assert.equal(await variables.count(),0);await fixture.setViewportSize({width:900,height:700});
  const stale=await api.tabs.sendMessage(1,{type:'showTokenVariables',url:values.url,documentId:'old-document',graph:values.tokenGraph});assert(stale.error);assert.equal(await variables.count(),0);
  await popup.getByRole('button',{name:'View page styles',exact:true}).click();await stylesDialog.waitFor();await stylesDialog.locator('.style-group > summary').first().click();await stylesDialog.locator('.style-row').first().click();assert.equal(await stylesDialog.count(),0);assert(await fixture.locator('[data-selection-marker]').count()>0);await fixture.keyboard.press('Escape');
  await popup.getByRole('button',{name:'View page styles',exact:true}).click();await stylesDialog.waitFor();await stylesDialog.getByRole('button',{name:'CSS variables',exact:true}).click();await variables.waitFor();
  await popup.locator('.value-category > summary').filter({hasText:/^Spacing/}).click();
  await popup.getByRole('button',{name:'Show Padding on page',exact:true}).first().click();assert.equal(await variables.count(),0);await fixture.getByRole('button',{name:'Next finding',exact:true}).waitFor();await fixture.screenshot({path:fileURLToPath(new URL('./artifacts/page-review-session.png',import.meta.url)),animations:'disabled'});
  await fixture.setViewportSize({width:360,height:640});await fixture.waitForFunction(()=>{const r=document.querySelector('#specter-inspector').shadowRoot.querySelector('[data-finding-callout]').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;});const callout=await fixture.getByRole('tooltip').boundingBox();assert(callout.x>=0&&callout.x+callout.width<=360);await fixture.keyboard.press('Escape');
  await popup.close();
  await fixture.setViewportSize({width:900,height:700});
  const animated=await fixture.evaluate(()=>{const button=document.createElement('button');button.id='moving-review';button.textContent='Animated control';button.style.cssText='position:fixed;left:30px;top:350px';document.body.append(button);return {url:location.href,documentId:String(performance.timeOrigin),nodes:[{selector:'#moving-review',tag:'button',text:'Animated control'}],title:'Moving control'};});
  await api.tabs.sendMessage(1,{type:'showReviewFinding',...animated});
  await fixture.evaluate(()=>document.querySelector('#moving-review').animate([{transform:'translateX(0)'},{transform:'translateX(160px)'}],{duration:350,fill:'forwards'}));
  // Re-observation must catch JS-driven transforms and content replacement too.
  await fixture.evaluate(()=>document.querySelector('#moving-review').style.transform='translateX(160px)');
  await fixture.waitForFunction(()=>{const target=document.querySelector('#moving-review').getBoundingClientRect(),marker=document.querySelector('#specter-inspector').shadowRoot.querySelector('[data-selection-marker]').getBoundingClientRect();return Math.abs(marker.left-target.left+6)<2;});
  await fixture.getByRole('button',{name:'Dismiss finding',exact:true}).click();assert.equal(await fixture.getByRole('button',{name:'Clear highlights',exact:true}).count(),0);await fixture.evaluate(()=>document.querySelector('#moving-review').remove());
  await fixture.evaluate(()=>{document.querySelector('#missing').alt='';const old=document.querySelector('h3'),heading=document.createElement('h2');heading.textContent=old.textContent;old.replaceWith(heading);});
  await api.storage.local.set({settings:{...store.settings,a11y:true,inspectEnabled:false}});await guide.waitFor();
  assert(await guide.getByText('2 headings mapped · Nothing flagged by these checks',{exact:true}).isVisible());
  assert.equal(await guide.getByRole('button',{name:/Review \d+ items?/}).count(),0);
  await fixture.screenshot({path:fileURLToPath(new URL('./artifacts/accessibility-no-flags.png',import.meta.url)),animations:'disabled'});
  await fixture.keyboard.press('Escape');await fixture.waitForFunction(()=>chrome.storage.local.get('settings').then(v=>v.settings.a11y===false));
  const lastReview=store['specter-review:1'];store['specter-review:1']={...lastReview,latest:{...lastReview.latest,findings:[],comparison:null}};await openPopup();const clean=popup.locator('.scan-clear');await clean.getByText('No issues found in this scan.',{exact:true}).waitFor();assert.equal(await clean.locator('svg').count(),1);assert.notEqual(await clean.evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');assert(await popup.getByRole('button',{name:'Download Markdown report',exact:true}).isVisible());await popup.screenshot({path:fileURLToPath(new URL('./artifacts/clean-scan.png',import.meta.url)),fullPage:true,animations:'disabled'});
  await popup.close();store['specter-review:1']={...lastReview,latest:{...lastReview.latest,findings:[],documentId:'old-document'}};await openPopup();await popup.getByText('The page or window size changed. Re-run the audit before relying on these results.',{exact:true}).waitFor();assert.equal(await popup.locator('.scan-clear').count(),0,'stale results must not show a green success');await popup.close();store['specter-review:1']={...lastReview,latest:{...lastReview.latest,findings:[],inspected:0}};await openPopup();await popup.getByText('No elements were checked. Try the app preview or a different page.',{exact:true}).waitFor();assert.equal(await popup.locator('.scan-clear').count(),0,'zero inspected elements must not show a green success');
  await popup.close();
  store['specter-review:1']={...lastReview,latest:{...lastReview.latest,findings:[]}};await fixture.setViewportSize({width:800,height:700});await openPopup();await popup.getByText('The page or window size changed. Re-run the audit before relying on these results.',{exact:true}).waitFor();assert.equal(await popup.locator('.scan-clear').count(),0,'resized snapshots are stale');await popup.close();await fixture.setViewportSize({width:900,height:700});
  const responsiveReview=await fixture.evaluate(()=>{
    const style=document.createElement('style');style.id='review-responsive-style';style.textContent='@media(max-width:600px){#review-desktop-links{display:none!important}}';document.head.append(style);
    const group=document.createElement('div');group.id='review-desktop-links';group.style.cssText='position:absolute;right:30px;top:30px;display:flex;gap:8px';const nodes=[];
    for(let i=0;i<4;i++){const a=document.createElement('a');a.id='review-desktop-link-'+i;a.href='https://example.com/profile/'+i;a.style.cssText='display:block;width:24px;height:24px;background:#345';group.append(a);nodes.push({selector:'#'+a.id,tag:'a',text:''});}document.body.append(group);const spacer=document.createElement('div');spacer.id='review-spacer';spacer.style.height='1600px';document.body.append(spacer);return {url:location.href,documentId:String(performance.timeOrigin),reviewItems:nodes.map((node,i)=>({id:'responsive-'+i,group:'Accessibility',title:'Control name',property:'accessible-name',actual:'No name found',expected:'A descriptive accessible name',nodes:[node]})),selectedId:'responsive-0'};
  });
  await api.tabs.sendMessage(1,{type:'showReviewFinding',...responsiveReview});await fixture.getByRole('button',{name:'Next finding',exact:true}).click();await fixture.getByRole('button',{name:'Next finding',exact:true}).click();
  const reviewBar=fixture.getByRole('region',{name:'Page review',exact:true});const listBounds=await reviewBar.getByRole('list',{name:'Suggested checks'}).boundingBox(),rowBounds=await reviewBar.locator('[aria-current=true]').boundingBox();assert(rowBounds.y>=listBounds.y-2&&rowBounds.y+rowBounds.height<=listBounds.y+listBounds.height+2,'selected review row stays visible');
  const targetBounds=await fixture.locator('#review-desktop-link-2').boundingBox(),barBounds=await reviewBar.boundingBox();assert(targetBounds.x+targetBounds.width<=barBounds.x||targetBounds.x>=barBounds.x+barBounds.width||targetBounds.y+targetBounds.height<=barBounds.y||targetBounds.y>=barBounds.y+barBounds.height,'review panel must move away from its target');
  await fixture.setViewportSize({width:500,height:600});await reviewBar.getByText('This element is hidden at the current page size. Re-run the audit.',{exact:true}).waitFor();assert.equal(await fixture.getByRole('tooltip').count(),0,'hidden responsive targets have no phantom callout');assert.equal(await fixture.locator('[data-selection-marker]').count(),0);await fixture.getByRole('button',{name:'Next finding',exact:true}).click();assert(await reviewBar.getByText('4 of 4',{exact:true}).isVisible());await fixture.getByRole('button',{name:'Previous finding',exact:true}).click();
  await fixture.setViewportSize({width:900,height:700});await fixture.getByRole('tooltip').waitFor();await fixture.evaluate(()=>scrollTo(0,600));await reviewBar.getByText('This element is off-screen.',{exact:true}).waitFor();assert.equal(await fixture.getByRole('tooltip').count(),0);await reviewBar.getByRole('button',{name:'Show selected element',exact:true}).click();await fixture.getByRole('tooltip').waitFor();assert(await fixture.locator('[data-selection-marker]').count()>0);
  await fixture.locator('#review-desktop-link-2').evaluate(el=>el.remove());await reviewBar.getByText('This element was removed. Re-run the audit to update the results.',{exact:true}).waitFor();assert.equal(await fixture.getByRole('tooltip').count(),0);await reviewBar.getByRole('button',{name:'Next finding',exact:true}).click();await fixture.getByRole('tooltip').waitFor();await reviewBar.getByRole('button',{name:'Clear highlights',exact:true}).click();
  assert.deepEqual(errors,[]);console.log('PASS: singleton/accordion grouping, hover hints, multi-category review after popup close, accessibility guidance/dismissal, authored CSS token references and narrow viewport.');
}finally{await browser.close();server.close();foreign.close();}
