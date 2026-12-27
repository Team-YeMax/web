(() => {
  const limit = 5242880;
  const pending = new Map();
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
        credentials:'omit', redirect:'error', referrerPolicy:'no-referrer',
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
          if (resized.size <= limit) return {url:await dataURL(resized)};
        }
        return {url:await dataURL(blob)};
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
    if (!pending.has(id)) pending.set(id,load(id).catch(error => ({error:error.name+': '+error.message})).finally(() => pending.delete(id)));
    pending.get(id).then(reply);
    return true;
  });
})();
