const sidebar=document.getElementById('feature-sidebar');
const menu=document.querySelector('.menu-toggle');
const backdrop=document.querySelector('.nav-backdrop');
const smallScreen=matchMedia('(max-width:760px)');
const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
let drawerOpen=false;
function setDrawer(open,restoreFocus=false){
  drawerOpen=Boolean(open&&smallScreen.matches);
  document.body.classList.toggle('nav-open',drawerOpen);
  document.body.style.overflow=drawerOpen?'hidden':'';
  menu.setAttribute('aria-expanded',String(drawerOpen));
  menu.setAttribute('aria-label',drawerOpen?'Close feature navigation':'Open feature navigation');
  sidebar.inert=smallScreen.matches&&!drawerOpen;
  if(drawerOpen)sidebar.querySelector('a').focus();
  else if(restoreFocus)menu.focus();
}
menu.addEventListener('click',()=>setDrawer(!drawerOpen,drawerOpen));
backdrop.addEventListener('click',()=>setDrawer(false,true));
smallScreen.addEventListener('change',()=>setDrawer(false));
document.addEventListener('keydown',event=>{
  if(!drawerOpen)return;
  if(event.key==='Escape'){event.preventDefault();setDrawer(false,true);}
  if(event.key==='Tab'){
    const controls=[menu,...sidebar.querySelectorAll('a[href]')],first=controls[0],last=controls.at(-1);
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
});
setDrawer(false);

const content=document.querySelector('.nav-content');
const scroller=document.querySelector('.nav-scroll');
const links=[...document.querySelectorAll('.nav-links a')];
const sections=links.map(link=>document.querySelector(link.hash)).filter(Boolean).sort((a,b)=>a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
let pending=0,navigationTarget='',settleTimer=0,navigationDeadline=0;
function activate(id){
  const active=links.find(link=>link.hash==='#'+id);if(!active)return;
  for(const link of links){if(link===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}
  const y=active.getBoundingClientRect().top-content.getBoundingClientRect().top;
  content.style.setProperty('--active-y',y+'px');
  content.style.setProperty('--marker-offset',(active.offsetHeight-19)/2+'px');
  document.querySelector('.nav-frame').style.height=active.offsetHeight+'px';
  content.dataset.ready='true';content.dataset.active=id;
}
function updateSection(){
  pending=0;if(navigationTarget){activate(navigationTarget);return;}let current=sections[0];
  const boundary=(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0)+70;
  for(const section of sections){if(section.getBoundingClientRect().top<=boundary)current=section;}
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)current=sections.at(-1);
  if(current)activate(current.id);
}
function queueUpdate(){if(!pending)pending=requestAnimationFrame(updateSection);}
function releaseNavigation(){clearTimeout(settleTimer);navigationTarget='';queueUpdate();}
function waitForScrollEnd(){
  clearTimeout(settleTimer);settleTimer=setTimeout(()=>{
    const target=document.getElementById(navigationTarget);
    if(target&&performance.now()<navigationDeadline){
      const inset=(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0)+(parseFloat(getComputedStyle(target).scrollMarginTop)||0);
      const destination=Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,scrollY+target.getBoundingClientRect().top-inset));
      if(Math.abs(scrollY-destination)>3){waitForScrollEnd();return;}
    }
    releaseNavigation();
  },140);
}
window.addEventListener('scroll',()=>{queueUpdate();if(navigationTarget)waitForScrollEnd();},{passive:true});
window.addEventListener('wheel',releaseNavigation,{passive:true});
window.addEventListener('touchstart',releaseNavigation,{passive:true});
window.addEventListener('keydown',event=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key))releaseNavigation();});
window.addEventListener('resize',queueUpdate,{passive:true});
scroller.addEventListener('scroll',()=>{scroller.dataset.scrolled=String(scroller.scrollTop>2);},{passive:true});
for(const link of links)link.addEventListener('click',event=>{
  const target=document.querySelector(link.hash);if(!target)return;
  event.preventDefault();setDrawer(false);history.replaceState(null,'',link.hash);
  navigationTarget=target.id;navigationDeadline=performance.now()+5000;waitForScrollEnd();
  target.scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth',block:'start'});
  activate(target.id);
});
new ResizeObserver(queueUpdate).observe(sidebar);
document.fonts.ready.then(queueUpdate);
activate(links.some(link=>link.hash===location.hash)?location.hash.slice(1):'overview');queueUpdate();

// Fill media slots only when a real file has been supplied in media.json.
fetch(new URL('media.json',document.baseURI)).then(response=>{if(!response.ok)throw new Error('Media configuration unavailable');return response.json();}).then(entries=>{
  for(const [key,entry] of Object.entries(entries)){
    const figure=document.querySelector('[data-media-slot="'+CSS.escape(key)+'"]');
    if(!figure||!entry.src)continue;
    const source=new URL(entry.src,document.baseURI);if(!['http:','https:'].includes(source.protocol))continue;
    const video=entry.type==='video'||/\.(mp4|webm)$/i.test(source.pathname);
    const media=document.createElement(video?'video':'img');
    if(video){media.addEventListener('play',()=>{for(const other of document.querySelectorAll('.media-slot video'))if(other!==media)other.pause();});media.controls=true;media.preload='metadata';media.playsInline=true;media.setAttribute('aria-label',entry.alt||figure.getAttribute('aria-label'));if(entry.poster)media.poster=entry.poster;}
    else{media.alt=entry.alt||figure.getAttribute('aria-label');media.loading='lazy';media.decoding='async';}
    if(entry.width&&entry.height){media.width=entry.width;media.height=entry.height;}
    const fallback=figure.firstElementChild;
    media.addEventListener('error',()=>{figure.classList.remove('has-media');figure.replaceChildren(fallback);},{once:true});
    media.src=source.href;figure.replaceChildren(media);figure.classList.add('has-media');
    if(entry.caption){const caption=document.createElement('figcaption');caption.textContent=entry.caption;figure.append(caption);}
  }
}).catch(error=>console.warn('Specter showcase:',error.message)).finally(()=>{document.documentElement.dataset.mediaReady='true';});
