(()=>{
  const db=new Promise((resolve,reject)=>{
    const req=indexedDB.open('yemax-plugins',1);
    req.onupgradeneeded=()=>{for(const n of ['registry','packages','data'])req.result.createObjectStore(n)};
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
  async function get(name,id){
    const store=(await db).transaction(name).objectStore(name);
    const req=id===undefined?store.getAll():store.get(id);
    return new Promise((ok,no)=>{req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)});
  }
  async function write(id,entries){
    const connection=await db;
    await new Promise((ok,no)=>{
      const tx=connection.transaction(Object.keys(entries),'readwrite');
      tx.oncomplete=ok;tx.onabort=()=>no(tx.error);
      for(const [name,value] of Object.entries(entries)){
        const store=tx.objectStore(name);
        if(value===null)store.delete(id);else store.put(value,id);
      }
    });
  }
  const art=images=>Promise.all(Object.values(images).map(blob=>new Promise((ok,no)=>{
    const reader=new FileReader();
    reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(blob);
  })));
  let libraries,queue=Promise.resolve();
  async function action({op,id,file,key,value,command,args}){
    if(op==='list'){
      const [items,{pluginsEnabled:enabled=true}]=await Promise.all([get('registry'),chrome.storage.local.get('pluginsEnabled')]);
      return {enabled,items};
    }
    if(op==='master'){await chrome.storage.local.set({pluginsEnabled:value===true});return true}
    if(op==='preview'||op==='install'){
      const items=await get('registry');
      if(items.length>=24||typeof file!=='string'||file.length>11184812)throw Error('Превышен лимит установки');
      const bytes=Uint8Array.from(atob(file),c=>c.charCodeAt(0));
      const {manifest,source,images,settings}=await readYeAddon(new File([bytes],'plugin.yeaddon'));
      if(items.some(p=>p.manifest.id===manifest.id))throw Error('Этот ID уже установлен');
      if(op==='preview')return {manifest,images:await art(images)};
      await write(manifest.id,{registry:{manifest,settings,enabled:false},packages:{source,images}});
    }else{
      const item=typeof id==='string' && await get('registry',id);
      if(!item)throw Error('Плагин не установлен');
      if(op==='remove')await write(id,{registry:null,packages:null,data:null});
      else if(op==='images')return art((await get('packages',id)).images);
      else if(op==='run'){
        const {pluginsEnabled:enabled=true}=await chrome.storage.local.get('pluginsEnabled');
        if(!enabled||!item.enabled)throw Error('Плагин выключен');
        libraries??=await (await fetch(chrome.runtime.getURL('content/addons/runtime.js'))).text();
        const {source}=await get('packages',id);
        const result=await runYeAddon({...item,source},command,args,(await get('data',id))||{},libraries);
        if(result.changed)await write(id,{data:result.data});
        return result.text;
      }else{
        if(op==='toggle')item.enabled=value===true;
        else if(op==='setting'){
          const s=item.manifest.settings.find(x=>x.key===key);
          if(!s||!(s.type==='switch'&&typeof value==='boolean'||s.type==='input'&&typeof value==='string'&&value.length<=512||
              s.type==='select'&&Number.isInteger(value)&&value>=0&&value<s.items.length))throw Error('Проверьте настройку');
          item.settings[key]=typeof value==='string'?value.trim():value;
        }else throw Error('Неизвестная операция');
        await write(id,{registry:item});
      }
    }
    await chrome.storage.local.set({addonRevision:crypto.randomUUID()});
    return true;
  }
  chrome.runtime.onMessage.addListener((message,sender,reply)=>{
    if(message?.type!=='yemax:addon'||!sender.url?.startsWith('https://web.max.ru/'))return false;
    const job=queue.then(()=>action(message));
    queue=job.then(()=>{},()=>{});
    job.then(value=>reply({value}),error=>reply({error:String(error.message||error).slice(0,240)}));
    return true;
  });
})();
