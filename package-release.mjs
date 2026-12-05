import {buildExtension, VERSION} from './build-recovery.mjs';
import {readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, readdirSync, renameSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=dirname(fileURLToPath(import.meta.url));
const output=resolve(root,'Specter-publish');
mkdirSync(output,{recursive:true});
// Keep earlier generated releases available without mixing their upload files.
for(const name of readdirSync(output)){
  const version=name.match(/^specter-(\d+\.\d+\.\d+)-.*\.zip$/)?.[1];
  if(version&&version!==VERSION){const archive=resolve(root,'Specter-archive','releases',version);mkdirSync(archive,{recursive:true});renameSync(resolve(output,name),resolve(archive,name));}
}

const legacyArchive=resolve(output,'previous-builds');
try{for(const version of readdirSync(legacyArchive)){const destination=resolve(root,'Specter-archive','releases',version);mkdirSync(destination,{recursive:true});cpSync(resolve(legacyArchive,version),destination,{recursive:true});}rmSync(legacyArchive,{recursive:true});}catch(error){if(error.code!=='ENOENT')throw error;}

const zip=(folder,destination)=>execFileSync('python3',['-c',`
import os,sys,zipfile
with zipfile.ZipFile(sys.argv[2],'w',zipfile.ZIP_DEFLATED) as archive:
 for base,dirs,files in os.walk(sys.argv[1]):
  dirs[:]=sorted(d for d in dirs if d not in ['node_modules','.git','_metadata','__pycache__'])
  for name in sorted(files):
   if name=='.DS_Store' or name.startswith('._'): continue
   path=os.path.join(base,name)
   info=zipfile.ZipInfo(os.path.relpath(path,sys.argv[1]),(2026,12,3,0,0,0))
   info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o644<<16
   archive.writestr(info,open(path,'rb').read())
`,folder,destination]);
for(const browser of ['edge','chrome','firefox']){
  const folder=await buildExtension({browser,output:`Specter-publish/${browser}`,release:true});
  zip(folder,resolve(output,`specter-${VERSION}-${browser}.zip`));
}
const source=resolve(output,'sources');rmSync(source,{recursive:true,force:true});mkdirSync(source);
// Only repository files: never include ignored local notes, caches or credentials.
const files=execFileSync('git',['ls-files','--cached','--others','--exclude-standard'],{cwd:root,encoding:'utf8'}).trim().split('\n');
for(const file of files){
  if(!file||file.startsWith('.git/')||file.startsWith('Specter-'))continue;
  mkdirSync(dirname(resolve(source,file)),{recursive:true});cpSync(resolve(root,file),resolve(source,file));
}
zip(source,resolve(output,`specter-${VERSION}-sources.zip`));
rmSync(source,{recursive:true,force:true});
cpSync(resolve(root,'PRIVACY.md'),resolve(output,'specter-privacy-policy.md'));
writeFileSync(resolve(output,'UPLOAD-GUIDE.txt'),`SPECTER ${VERSION} — UPLOAD GUIDE

UPLOAD ONLY THESE FILES TO THEIR MATCHING EXISTING STORE LISTING.
Unpacked folders are for local testing, not store upload.

specter-${VERSION}-edge.zip
  Microsoft Edge Add-ons: https://partner.microsoft.com/dashboard/microsoftedge
specter-${VERSION}-chrome.zip
  GitHub / portfolio download for Chromium. Use the chrome/ folder with Developer mode > Load unpacked at chrome://extensions.
specter-${VERSION}-firefox.zip
  Firefox Add-ons: https://addons.mozilla.org/developers/
  Firefox 142+. Preserve the existing listing and extension ID.
specter-${VERSION}-sources.zip
  Attach when Firefox asks for source. Build steps and the recovered-source
  limitation are disclosed in REVIEWER-BUILD.md inside the source archive.

Unpacked folders edge/, chrome/, firefox/ contain the same release code.
Edge local testing: edge://extensions > Developer mode > Load unpacked > edge/.
Firefox temporary testing: about:debugging > This Firefox > Load Temporary
Add-on > firefox/manifest.json. Normal Firefox distribution requires signing.
Disable other Specter copies, reload the extension and refresh the test page.

Version ${VERSION} is prepared locally; it has NOT been uploaded to any store.
Chromium fixtures cover UI, scan workflows and screenshot pixels. The native
Edge check also passes scripting, storage, highlights and a stitched download.
Native Firefox launch testing is blocked by the test browser's profile startup
error before the add-on loads. Mozilla lint: 0 errors, 14 dynamic-HTML warnings
(UNSAFE_VAR_ASSIGNMENT). These need reviewer/manual attention; lint is not runtime
verification. Test the temporary Firefox add-on before submitting its store update.
Firefox runtime testing and store review remain outstanding.

Privacy policy: specter-privacy-policy.md. It now describes saved local reviews.
Store screenshots from 0.1.0 are outdated and have not been copied as current.
Core Apache 2.0; Specter branding reserved. Nothing is uploaded automatically.
`);
writeFileSync(resolve(output,'SHA256SUMS.txt'),readdirSync(output).filter(name=>name.endsWith('.zip')).sort().map(name=>createHash('sha256').update(readFileSync(resolve(output,name))).digest('hex')+'  '+name).join('\n')+'\n');
console.log(`Prepared ${VERSION} browser packages and reviewer source in ${output}`);
