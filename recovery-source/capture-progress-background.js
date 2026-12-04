export function registerProgressMessages(api=chrome) {
  const sessions=new Map();
  const finish=async(id,cancel=false)=>{const entry=sessions.get(id);if(!entry)return;sessions.delete(id);if(cancel)await api.tabs.sendMessage(entry.tabId,{type:'cancelScreenshot'},{frameId:0}).catch(()=>{});if(entry.windowId!=null)await api.windows.remove(entry.windowId).catch(()=>{});};
  api.windows?.onRemoved?.addListener(windowId=>{for(const [id,entry] of sessions)if(entry.windowId===windowId)finish(id,true);});
  api.runtime.onMessage.addListener((message,sender,respond)=>{
    const id=message?.id;
    if(message?.type==='openCaptureProgress'){
      if(!sender.tab?.id||!api.windows?.create){respond({available:false});return;}
      (async()=>{
        const parent=await api.windows.get(sender.tab.windowId);const entry={tabId:sender.tab.id,windowId:null,state:{text:'Preparing page',current:null,total:null}};sessions.set(id,entry);
        try{const window=await api.windows.create({url:api.runtime.getURL('capture-progress.html')+'?id='+encodeURIComponent(id),type:'popup',focused:true,width:380,height:205,left:Math.round((parent.left||0)+Math.max(0,((parent.width||1000)-380)/2)),top:Math.max(0,(parent.top||0)+40)});if(sessions.get(id)!==entry){await api.windows.remove(window.id).catch(()=>{});return {available:false};}entry.windowId=window.id;await api.windows.update(window.id,{focused:true,drawAttention:true}).catch(()=>{});return {available:true};}catch{sessions.delete(id);return {available:false};}
      })().then(respond).catch(()=>respond({available:false}));return true;
    }
    if(message?.type==='readCaptureProgress'){respond(sessions.get(id)?.state||null);return;}
    if(message?.type==='updateCaptureProgress'){
      const entry=sessions.get(id);if(!entry||entry.tabId!==sender.tab?.id)return;
      entry.state={text:message.text,current:message.current??null,total:message.total??null};api.runtime.sendMessage({type:'captureProgressState',id,...entry.state}).catch(()=>{});respond({ok:true});return;
    }
    if(message?.type==='closeCaptureProgress'){if(sessions.get(id)?.tabId!==sender.tab?.id)return;finish(id).then(()=>respond({closed:true}));return true;}
    if(message?.type==='cancelCaptureProgress'){finish(id,true).then(()=>respond({cancelled:true}));return true;}
  });
  api.tabs.onUpdated?.addListener((tabId,change)=>{if(change.status==='loading')for(const [id,entry] of sessions)if(entry.tabId===tabId)finish(id,true);});
  api.tabs.onRemoved?.addListener(tabId=>{for(const [id,entry] of sessions)if(entry.tabId===tabId)finish(id);});
}
