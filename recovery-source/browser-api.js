// Firefox's browser namespace is promise-based. The recovered code mixes
// promises and Chrome-style callbacks; preserve both until that code is split.
if (globalThis.browser?.runtime?.id && /Firefox\//.test(navigator.userAgent)) {
  const api=globalThis.browser;
  const callbackCompatible=(fn,fallback)=>(...args)=>{
    const callback=typeof args.at(-1)==='function'?args.pop():null;
    const promise=Promise.resolve().then(()=>fn(...args));
    if(callback)return promise.then(value=>callback(value),()=>callback(fallback));
    return promise;
  };
  const facade={...api,runtime:{...api.runtime,sendMessage:callbackCompatible((...args)=>api.runtime.sendMessage(...args),null)},storage:{...api.storage,local:{...api.storage.local,get:callbackCompatible((...args)=>api.storage.local.get(...args),{})}}};
  globalThis.chrome=facade;
}
