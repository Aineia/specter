import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
import {scanInterface} from '../recovery-source/interface-scan.js';
const root=resolve(import.meta.dirname,'../docs');
const server=createServer(async(req,res)=>{const path=resolve(root,'.'+new URL(req.url,'http://local').pathname);if(path!==root&&!path.startsWith(root+'/')){res.writeHead(403);return res.end();}try{res.setHeader('Content-Type',({'.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'})[extname(path)]||'text/plain');res.end(await readFile(path===root?resolve(root,'index.html'):path));}catch{res.writeHead(404);res.end();}});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1200,height:900}}),errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');await page.evaluate(()=>document.fonts.ready);
 assert(await page.getByRole('link',{name:'Add to Edge',exact:true}).isVisible());assert(await page.getByRole('link',{name:'Add to Firefox',exact:true}).isVisible());
 assert.equal(await page.getByRole('link',{name:'Enea Papa',exact:true}).count(),1);
 const before=await page.evaluate(scanInterface),outliers=before.findings.filter(f=>f.nodes.some(n=>n.selector==='#project-outlier'));
 assert(outliers.some(f=>f.property==='padding'));assert(outliers.some(f=>f.property==='font-size'));
 await page.getByRole('button',{name:'Fix the demo',exact:true}).click();
 const after=await page.evaluate(scanInterface);assert(!after.findings.some(f=>f.nodes.some(n=>n.selector==='#project-outlier')));
 await page.getByRole('button',{name:'Reset example',exact:true}).click();assert((await page.evaluate(scanInterface)).findings.some(f=>f.nodes.some(n=>n.selector==='#project-outlier')));
 const links=page.getByRole('navigation',{name:'Feature navigation'}).getByRole('link');assert.equal(await links.count(),10);
 for(const href of await links.evaluateAll(nodes=>nodes.map(el=>el.getAttribute('href'))))assert(await page.locator(href).count(),'sidebar anchor must exist');
 await page.evaluate(()=>{navigator.clipboard.writeText=async text=>{window.__copiedExample=text;};});
 await page.getByRole('button',{name:'Copy #5B4DDB',exact:true}).click();assert.equal(await page.evaluate(()=>window.__copiedExample),'#5B4DDB');assert(await page.getByText('Copied #5B4DDB',{exact:true}).isVisible());
 assert(await page.locator('#images img').evaluate(image=>image.complete&&image.naturalWidth===640));
 await page.getByRole('navigation',{name:'Feature navigation'}).getByRole('link',{name:'Design tokens',exact:true}).click();await page.waitForFunction(()=>{const top=document.getElementById('tokens').getBoundingClientRect().top;return top>70&&top<220;});
 await page.evaluate(()=>{scrollTo({top:0,behavior:'instant'});document.activeElement?.blur();});
 await mkdir(new URL('./artifacts/',import.meta.url),{recursive:true});await page.screenshot({path:new URL('./artifacts/launch-desktop.png',import.meta.url).pathname,fullPage:true,animations:'disabled'});
 for(const width of [375,320]){await page.setViewportSize({width,height:800});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,'page must not overflow on small screens');}
 await page.screenshot({path:new URL('./artifacts/launch-mobile.png',import.meta.url).pathname,fullPage:true,animations:'disabled'});
 assert.deepEqual(errors,[]);console.log('PASS: install links, creator attribution, real demo findings/fix/reset, desktop and 320/375px layouts.');
}finally{await browser.close();server.close();}
