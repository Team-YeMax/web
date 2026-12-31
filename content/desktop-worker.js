(()=>{
  async function wallpaper({owner,chat,value,inherit,includeScope}){
    if(!/^\d{1,20}$/.test(owner)||! /^(all|-?\d{1,20})$/.test(chat))throw Error();
    const db=await new Promise((ok,no)=>{
      const req=indexedDB.open('yemax-wallpapers',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('pictures');
      req.onerror=()=>no(req.error);
      req.onsuccess=()=>ok(req.result);
    });
    try{
      const write=value!==undefined;
      const result=await new Promise((ok,no)=>{
        const tx=db.transaction('pictures',write?'readwrite':'readonly');
        const table=tx.objectStore('pictures'),key=[owner,chat];
        const req=write?(value?table.put(value,key):table.delete(key)):table.get(key);
        let fallback,keys;
        if(!write&&inherit&&chat!=='all')req.onsuccess=()=>{
          if(!req.result){
            fallback=table.get([owner,'all']);
            if(includeScope)keys=table.getAllKeys(IDBKeyRange.bound([owner],[owner,[]]),1025);
          }
        };
        tx.oncomplete=()=>{
          if(keys&&keys.result.length<=1024){
            ok({shared:true,picture:fallback.result||null,overrides:keys.result.map(key=>key[1])});
          }else ok(write?true:req.result||fallback?.result||null);
        };
        tx.onabort=()=>no(tx.error);
      });
      if(write)await chrome.storage.local.set({wallRevision:{owner,chat,id:crypto.randomUUID()}});
      return result;
    }finally{db.close()}
  }
  async function toolbar(url){
    if(!url)return chrome.action.setIcon({path:'icons/icon128.png'});
    if(!url.startsWith('data:image/png;base64,')||url.length>200000)throw Error();
    const bitmap=await createImageBitmap(await (await fetch(url)).blob());
    try{
      const ctx=new OffscreenCanvas(48,48).getContext('2d');
      ctx.drawImage(bitmap,0,0,48,48);
      await chrome.action.setIcon({imageData:ctx.getImageData(0,0,48,48)});
    }finally{bitmap.close()}
  }
  chrome.storage.local.get('toolbarIcon').then(r=>r.toolbarIcon&&toolbar(r.toolbarIcon)).catch(()=>{});
  chrome.runtime.onMessage.addListener((m,s,reply)=>{
    if(!s.url?.startsWith('https://web.max.ru/'))return false;
    let task;
    if(m.type==='ym-wall')task=wallpaper(m);
    else if(m.type==='ym-toolbar')task=toolbar(m.url).then(()=>chrome.storage.local.set({toolbarIcon:m.url}));
    else return false;
    task.then(value=>reply({ok:true,value}),()=>reply({ok:false}));
    return true;
  });
})();
