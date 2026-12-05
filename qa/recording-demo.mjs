import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const html=await readFile(new URL('./recording-demo.html',import.meta.url),'utf8'),tokens=await readFile(new URL('./recording-tokens.json',import.meta.url));
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="240" viewBox="0 0 1200 240"><rect width="1200" height="240" fill="#f4f3f8"/><g stroke="#e6e4ee"><path d="M0 60H1200M0 120H1200M0 180H1200M200 0V240M400 0V240M600 0V240M800 0V240M1000 0V240"/></g><path d="M0 200L200 150 400 170 600 90 800 110 1000 45 1200 20" fill="none" stroke="#5b4ddb" stroke-width="5"/></svg>';
const server=createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost');res.setHeader('Cache-Control','no-store');
 if(url.pathname==='/tokens.json'){res.setHeader('Content-Type','application/json');return res.end(tokens);}
 if(url.pathname==='/slow-preview.svg'){if(!url.searchParams.has('fast'))await new Promise(resolve=>setTimeout(resolve,1800));res.setHeader('Content-Type','image/svg+xml');return res.end(svg);}
 if(url.pathname==='/slow-interface-font.woff2'){if(!url.searchParams.has('fast'))await new Promise(resolve=>setTimeout(resolve,1200));res.setHeader('Content-Type','font/woff2');return res.end(await readFile(new URL('../docs/assets/geist.woff2',import.meta.url)));}
 if(url.pathname!=='/'){res.writeHead(404);return res.end();}
 const fixed=url.searchParams.has('fixed');res.setHeader('Content-Type','text/html');res.end(html.replaceAll('__RESOURCE_QUERY__',fixed?'?fast=1':'').replace('__OFF_TOKEN_STYLE__',fixed?'':'style="background:#d97706;font-size:19px"').replace('__DEMO_NOTE__',fixed?'Demo controls · this version uses the approved token values.':'Demo controls · the orange button intentionally uses an unapproved colour and text size.'));
 }catch{res.writeHead(500);res.end('Fixture failed.');}});
server.listen(Number(process.env.SPECTER_DEMO_PORT||4174),'127.0.0.1',()=>console.log('Specter recording fixture: http://127.0.0.1:'+server.address().port));
