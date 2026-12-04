import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {scanInterface} from '../recovery-source/interface-scan.js';
import {collectPageValues} from '../recovery-source/page-values.js';
import {reviewSequence} from '../recovery-source/finding-copy.js';
import {restoreInterfaceScan} from '../recovery-source/review-store.js';

const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const page=await browser.newPage({viewport:{width:1000,height:800}});
const cases=[];
assert.deepEqual(reviewSequence([{id:'a',property:'padding'},{id:'b',property:'font-size'},{id:'c',property:'padding'}]).map(item=>item.id),['a','c','b']);
async function check(name,html,predicate){
  await page.setContent('<style>body{background:white}.item{display:block;font:16px Arial;padding:8px;color:#26272e}</style>'+html);
  const result=await page.evaluate(scanInterface);predicate(result);cases.push(name);console.log('PASS:',name);
}
const items=(last,style='')=>`<div style="${style}"><a class="item">One</a><a class="item">Two</a><a class="item">Three</a><a class="item" id="outlier" style="${last}">Four</a></div>`;
const colours=result=>result.findings.filter(f=>['color','background'].includes(f.property));
try{
  await check('white text on a dark card is not compared with dark text on white',items('color:white;background:#26272e'),r=>assert.equal(colours(r).length,0));
  await check('a majority colour below contrast minimum is never suggested',items('color:white','background:#191919'),r=>assert.equal(colours(r).length,0));
  await check('image-backed text has no unverified colour suggestion',items('color:white','background-image:url(data:image/svg+xml,<svg></svg>)'),r=>assert.equal(colours(r).length,0));
  await check('gradient-backed text has no unverified colour suggestion',items('color:white','background:linear-gradient(black,white)'),r=>assert.equal(colours(r).length,0));
  await check('translucent backgrounds have no unverified colour suggestion',items('color:white','background:rgba(0,0,0,.5)'),r=>assert.equal(colours(r).length,0));
  await check('parent opacity prevents a contrast recommendation',items('color:#333','opacity:.5'),r=>assert.equal(colours(r).length,0));
  await check('pseudo-element overlays prevent a contrast recommendation','<style>.layer{position:relative}.layer:before{content:"";position:absolute;inset:0;background:black;opacity:.3}</style>'+items('color:#333').replace('<div style="','<div class="layer" style="'),r=>assert.equal(colours(r).length,0));
  await check('same solid background with a readable alternative remains comparable',items('color:#333333'),r=>assert(r.findings.some(f=>f.property==='color'&&f.expected==='rgb(38, 39, 46)')));
  await check('background changes that would obscure text are suppressed',items('color:white;background:black','background:black')+'<style>.item:not(#outlier){color:white;background:white}</style>',r=>assert(!colours(r).some(f=>f.property==='background')));
  await check('spacing checks remain independent of colour context',items('padding:16px;color:white','background:linear-gradient(black,white)'),r=>assert(r.findings.some(f=>f.property==='padding')));
  await check('normal text does not accept a large-text-only colour',items('color:black')+'<style>.item:not(#outlier){color:#888}</style>',r=>assert(!colours(r).some(f=>f.property==='color')));
  await check('large text uses its own contrast threshold',items('color:black')+'<style>.item{font-size:24px}.item:not(#outlier){color:#888}</style>',r=>assert(colours(r).some(f=>f.property==='color')));
  await check('a smaller suggested text size cannot break its contrast threshold',items('font-size:24px')+'<style>.item{color:#888}</style>',r=>assert(!r.findings.some(f=>f.property==='font-size')));
  await page.setContent('<div style="color:white;background:black;padding:12px;border-radius:8px">Text</div><div style="color:white;background:black;padding:12px">More text</div>');
  const values=await page.evaluate(collectPageValues);
  assert(values.categories.colours.some(v=>v.value==='rgb(255, 255, 255)'&&v.count===2));
  assert(values.categories.spacing.some(v=>v.value==='12px'&&v.count===2),'count elements rather than repeated sides');
  assert(values.categories.corners.some(v=>v.value==='8px'));
  const old={schema:1,pageURL:'https://example.com',findings:[{property:'color',expected:'black'}]};
  const restored=await restoreInterfaceScan({tabs:{query:async()=>[{id:1,url:old.pageURL}]},storage:{local:{get:async()=>({'specter-review:1':{latest:old}})}}});
  assert.equal(restored,null,'unsafe pre-fix colour recommendations must not reappear from storage');
  await page.setContent('<style>body{background:white}.item{color:black;padding:8px;font:16px Arial}</style>'+Array.from({length:2000},(_,i)=>'<p class="item">Sample '+i+'</p>').join(''));
  const started=performance.now();const large=await page.evaluate(scanInterface),elapsed=Math.round(performance.now()-started);
  assert(large.inspected>=2000);assert(elapsed<5000,'bounded scan should finish without an extended UI stall');
  console.log('PASS: 2,000-element scan completed in '+elapsed+' ms');
  console.log(`PASS: ${cases.length} colour-context cases, page-value inventory and old-scan invalidation.`);
}finally{await browser.close();}
