import { cpSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, relative } from 'node:path';
import { build } from './specter/node_modules/esbuild/lib/main.js';

export const VERSION='0.6.0';
export const FIREFOX_ID='{7e698d23-9214-4f4d-a38c-77121b52ccb4}';
const root=fileURLToPath(new URL('./',import.meta.url));
const path=relativePath=>resolve(root,relativePath);

export async function buildExtension({browser='chromium',output=browser==='firefox'?'Specter-test-firefox':'Specter-test-chromium',release=false}={}) {
  if(!['chromium','chrome','edge','firefox'].includes(browser))throw new Error('Unknown browser');
  const destination=path(output),localPath=relative(root,destination);
  if(localPath.startsWith('..')||!/^Specter-(test-|publish\/)/.test(localPath))throw new Error('Output must be a generated Specter test/publish directory inside this project.');
  rmSync(destination,{recursive:true,force:true});
  cpSync(path('recovered-specter-0.2.0/0.2.0_0'),destination,{recursive:true});
  rmSync(`${destination}/_metadata`,{recursive:true,force:true});
  const manifest=JSON.parse(readFileSync(`${destination}/manifest.json`,'utf8'));
  delete manifest.key;delete manifest.update_url;delete manifest.browser_specific_settings;
  manifest.name=release?'Specter — design inspector':'Specter — local test';
  manifest.version=VERSION;
  manifest.author='Enea Papa — eneapapa.com';
  if(!manifest.permissions.includes('clipboardWrite'))manifest.permissions.push('clipboardWrite');
  if(!release)manifest.version_name=VERSION+' local test';else delete manifest.version_name;
  for(const script of manifest.content_scripts||[]){script.match_about_blank=true;script.match_origin_as_fallback=true;}
  if(browser==='firefox'){
    manifest.background={scripts:['background.js']};
    manifest.permissions=manifest.permissions.filter(permission=>permission!=='debugger');
    delete manifest.version_name;
    manifest.browser_specific_settings={gecko:{id:FIREFOX_ID,strict_min_version:'142.0',data_collection_permissions:{required:['none']}}};
  }
  writeFileSync(`${destination}/manifest.json`,JSON.stringify(manifest,null,2)+'\n');
  for(const [entry,outfile,format] of [['popup.js','chunks/popup-BZtk59Dy.js','esm'],['content.js','content-scripts/content.js','iife'],['background.js','background.js','iife'],['capture-progress.js','capture-progress.js','esm'],['reference-differences.js','reference-differences.js','iife']]){
    await build({entryPoints:[path('recovery-source/'+entry)],outfile:`${destination}/${outfile}`,bundle:true,format,legalComments:'inline',plugins:browser==='firefox'?[{name:'firefox-state-preview',setup(plugin){plugin.onResolve({filter:/^\.\/state-preview\.js$/},()=>({path:path('recovery-source/state-preview-firefox.js')}));}}]:[]});
  }
  cpSync(path('recovery-source/capture-progress.html'),`${destination}/capture-progress.html`);
  cpSync(path('recovery-source/LUCIDE-LICENSE'),`${destination}/LUCIDE-LICENSE`);
  for(const file of ['LICENSE.txt','NOTICE','LICENSING.md','BRANDING.md','THIRD_PARTY_NOTICES.md'])cpSync(path(file),`${destination}/${file}`);
  cpSync(path('licenses'),`${destination}/licenses`,{recursive:true});
  const css=`${destination}/assets/popup-yBPbHFaX.css`;
  writeFileSync(css,readFileSync(css,'utf8')+'\n'+readFileSync(path('recovery-source/popup-overrides.css'),'utf8'));
  const html=`${destination}/popup.html`;
  writeFileSync(html,readFileSync(html,'utf8').replace('class="dark"','data-theme="light"'));
  console.log(`Built ${browser} ${VERSION}: ${destination}`);
  return destination;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2),browser=args.includes('--firefox')?'firefox':'chromium';
  await buildExtension({browser});
}
