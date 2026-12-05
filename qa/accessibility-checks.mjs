import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {scanInterface} from '../recovery-source/interface-scan.js';
import {findingAdvice} from '../recovery-source/finding-copy.js';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{
 const page=await browser.newPage();
 await page.setContent('<html><head><title></title></head><body style="background:white"><p style="color:#aaa;font-size:8px">Small faint text</p><input id="unlabelled"><label for="labelled">Name</label><input id="labelled"><h2 style="min-height:20px"></h2><button aria-describedby="missing">Save</button><iframe srcdoc="hello"></iframe><input type="image" width="30" height="30" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E"><button><svg width="20" height="20"><title>Open menu</title></svg></button><img width="20" height="20" role="presentation"><img width="20" height="20" aria-label="Team photo"></body></html>');
 const report=await page.evaluate(scanInterface);
 for(const property of ['small-text','contrast','form-label','empty-heading','aria-reference','frame-title','document-language','document-title','image-button-name'])assert(report.findings.some(f=>f.property===property),property);
 assert.equal(report.findings.filter(f=>f.property==='form-label').length,1);
 assert(!report.findings.some(f=>f.property==='alt'||f.property==='accessible-name'),'valid SVG titles and accessible/decorative images must not be flagged');
 assert.equal(report.findings.find(f=>f.property==='small-text').type,'readability');
 for(const finding of report.findings)assert(findingAdvice(finding).length>20);
 await page.evaluate(()=>{document.documentElement.lang='en';document.title='Example';document.querySelector('p').style.cssText='color:black;font-size:16px';document.querySelector('#unlabelled').setAttribute('aria-label','Email');document.querySelector('h2').textContent='Details';document.querySelector('button').removeAttribute('aria-describedby');document.querySelector('iframe').title='Example';document.querySelector('input[type=image]').alt='Submit';});
 assert.equal((await page.evaluate(scanInterface)).findings.filter(f=>f.type!=='consistency').length,0);
 console.log('PASS expanded accessibility and readability checks detect fixtures and clear after fixes.');
}finally{await browser.close();}
