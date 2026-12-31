(() => {
  const limit = 5242880;
  const pending = new Map();
  const hour = 3600000;
  const maxAge = 30 * 24 * hour;
  const missingAge = 5 * 60000;
  let database;
  function openCache() {
    if (!database) database = new Promise((resolve,reject) => {
      const request = indexedDB.open('yemax-banner-cache',1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore('images');
        request.result.createObjectStore('entries',{keyPath:'id'});
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => { db.close(); database = null; };
        db.onclose = () => { database = null; };
        resolve(db);
      };
      request.onerror = () => { database = null; reject(request.error); };
    });
    return database;
  }
  async function cached(id) {
    const db = await openCache();
    return new Promise((resolve,reject) => {
      const tx = db.transaction(['entries','images']);
      const meta = tx.objectStore('entries').get(id);
      let image;
      meta.onsuccess = () => {
        if (meta.result?.size && Date.now()-meta.result.time < maxAge)
          image = tx.objectStore('images').get(id);
      };
      tx.oncomplete = () => resolve({entry:meta.result,blob:image?.result});
      tx.onabort = () => reject(tx.error);
    });
  }
  async function maintain(id,blob) {
    const db = await openCache();
    return new Promise((resolve,reject) => {
      const tx = db.transaction(['entries','images'],'readwrite');
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
      const entries = tx.objectStore('entries'), images = tx.objectStore('images');
      const now = Date.now();
      if (id) {
        if (blob) images.put(blob,id);
        else images.delete(id);
        entries.put({id,time:now,size:blob?.size||0});
      }
      const rows = entries.getAll();
      rows.onsuccess = () => {
        let bytes = 0, count = 0;
        for (const row of rows.result.sort((a,b)=>b.time-a.time)) {
          if (now-row.time >= (row.size ? maxAge : missingAge) ||
              count >= 512 || bytes+row.size > 64*1024*1024) {
            entries.delete(row.id);
            images.delete(row.id);
          } else {
            bytes += row.size;
            count++;
          }
        }
      };
    });
  }
  async function banner(id,refresh) {
    const {entry,blob} = await cached(id).catch(()=>({}));
    const age = entry ? Date.now()-entry.time : Infinity;
    if (blob && (age < hour || !refresh)) {
      return {url:await dataURL(blob),expires:entry.time+maxAge,refreshAfter:hour-age,stale:age>=hour};
    }
    if (entry?.size===0 && age < missingAge) return {status:404,refreshAfter:missingAge-age};
    const result = await load(id).catch(error=>({error:error.message}));
    if (result.blob || result.status===404 || result.status===422) {
      await maintain(id,result.blob).catch(error=>console.warn('[YeMax] Banner cache write failed',error));
      if (result.blob) return {url:await dataURL(result.blob),expires:Date.now()+maxAge,refreshAfter:hour};
      return {status:result.status,refreshAfter:missingAge};
    }
    if (blob && Date.now()-entry.time < maxAge)
      return {url:await dataURL(blob),expires:entry.time+maxAge,refreshAfter:Math.min(missingAge,maxAge-(Date.now()-entry.time))};
    return result;
  }
  chrome.alarms.onAlarm.addListener(alarm=>{
    if (alarm.name==='yemax-banner-cleanup') maintain().catch(()=>{});
  });
  chrome.alarms.get('yemax-banner-cleanup').then(alarm=>{
    if(!alarm)return chrome.alarms.create('yemax-banner-cleanup',{periodInMinutes:1440});
  }).catch(()=>{});
  function dimensions(bytes) {
    const view = new DataView(bytes.buffer);
    const word = i => view.getUint16(i);
    if (view.getUint32(0) === 0x89504e47 && view.getUint32(4) === 0x0d0a1a0a &&
        view.getUint32(12) === 0x49484452) {
      return ['image/png',view.getUint32(16),view.getUint32(20)];
    }
    if (/^GIF8[79]a$/.test(String.fromCharCode(...bytes.slice(0,6)))) {
      return ['image/gif',view.getUint16(6,true),view.getUint16(8,true)];
    }
    if (word(0) === 0xffd8) {
      let i = 2;
      while (bytes[i] === 255) {
        while (bytes[i] === 255) i++;
        const marker = bytes[i++];
        const length = word(i);
        if (length < 2 || marker === 218 || i + length > bytes.length) break;
        if ([192,193,194].includes(marker)) return ['image/jpeg',word(i+5),word(i+3)];
        i += length;
      }
    }
    throw Error('Unsupported banner');
  }
  function dataURL(blob) {
    return new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
  async function load(id) {
    const controller = new AbortController();
    let timer = setTimeout(() => controller.abort(),5000);
    try {
      const response = await fetch('https://d.yemax.ru/banners/' + id, {
        cache:'no-store', credentials:'omit', redirect:'error', referrerPolicy:'no-referrer',
        headers:{Accept:'image/gif, image/png, image/jpeg'}, signal:controller.signal
      });
      clearTimeout(timer);
      timer = setTimeout(() => controller.abort(),7000);
      if (response.status !== 200 || Number(response.headers.get('Content-Length')) > limit)
        return {status:response.status};
      const reader = response.body.getReader();
      const parts = [];
      let size = 0;
      for (;;) {
        const {done,value} = await reader.read();
        if (done) break;
        size += value.length;
        if (size > limit) return {};
        parts.push(value);
      }
      const source = new Blob(parts);
      parts.length = 0;
      const prefix = new Uint8Array(await source.slice(0,24).arrayBuffer());
      const [type,w,h] = dimensions(prefix[0] === 255 ? new Uint8Array(await source.arrayBuffer()) : prefix);
      if (!w || !h || Math.max(w,h) > 7680) return {};
      const blob = source.slice(0,size,type);
      const scale = Math.min(1,1280/Math.max(w,h));
      const bitmap = await createImageBitmap(blob,{resizeWidth:Math.max(1,Math.round(w*scale)),
        resizeHeight:Math.max(1,Math.round(h*scale))});
      try {
        if (type !== 'image/gif' && scale < 1) {
          const canvas = new OffscreenCanvas(bitmap.width,bitmap.height);
          canvas.getContext('2d').drawImage(bitmap,0,0);
          const resized = await canvas.convertToBlob({type:'image/webp',quality:0.92});
          if (resized.size <= limit) return {blob:resized};
        }
        return {blob};
      } finally { bitmap.close(); }
    } finally {
      clearTimeout(timer);
      controller.abort();
    }
  }
  chrome.runtime.onMessage.addListener((message,sender,reply) => {
    if (message?.type !== 'yemax:banner' || !sender.url?.startsWith('https://web.max.ru/')) return false;
    const id = message.id;
    if (typeof id !== 'string' || !/^[1-9]\d{0,19}$/.test(id) || BigInt(id) > 18446744073709551615n) return false;
    const refresh = message.refresh === true;
    const key = refresh ? 'refresh:'+id : id;
    if (!pending.has(key)) pending.set(key,banner(id,refresh).catch(error => ({error:error.name+': '+error.message})).finally(() => pending.delete(key)));
    pending.get(key).then(reply);
    return true;
  });
})();
