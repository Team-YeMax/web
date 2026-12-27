globalThis.runYeAddon = async (plugin, command, args, data, libraries) => {
  const {manifest:m,settings,source} = plugin;
  if (!m.commands.some(c=>c.name===command) || typeof args!=='string' || args.length>4096) throw Error('Проверьте команду и аргументы');
  const vm = await addonVM();
  let deadline = performance.now()+1500;
  let requests = 0, calls = 0, changed = false;
  const encoder = new TextEncoder();
  const fail = message => { throw Error(message); };
  const fetchText = async url => {
    if (!m.permissions.includes('internet') || ++requests>3) fail('Нет доступа к интернету или исчерпан лимит');
    let supportsPublic = false;
    try { new Request('https://example.invalid/',{targetAddressSpace:'invalid'}); }
    catch { supportsPublic = true; }
    if (!supportsPublic) fail('Браузер не поддерживает проверку публичного адреса');
    if (url.length>4096 || !/^https:\/\/[a-z0-9.-]+\.[a-z0-9-]+(?:[/?]|$)/i.test(url) || /[#\\\s]/.test(url)) fail('Разрешён только публичный HTTPS');
    const u = new URL(url);
    if (u.hostname.endsWith('.') || !u.hostname.includes('.')) fail('Адрес запрещён');
    if (/(^|\.)(download\.max\.ru|localhost|local|internal|onion|home|lan|arpa|[0-9]+)$/i.test(u.hostname) ||
        /\.(apk|jar|dex|so|zip|exe|dll|wasm|bin|js|crx|tar|gz|rar|7z)$/i.test(decodeURIComponent(u.pathname))) fail('Адрес запрещён');
    const enabled = await chrome.declarativeNetRequest.getEnabledRulesets();
    for (const name of ['analytics','ads']) {
      if (!enabled.includes(name)) continue;
      const rules = await (await fetch(chrome.runtime.getURL('rules/'+name+'.json'))).json();
      for (const rule of rules) {
        const domain = rule.condition.urlFilter?.slice(2).split(/[\^/]/)[0];
        if (domain && (u.hostname===domain || u.hostname.endsWith('.'+domain))) fail('Адрес заблокирован настройками YeMax');
      }
    }
    const controller = new AbortController();
    let timer = setTimeout(()=>controller.abort(),4000);
    try {
      const r = await fetch(u,{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
        targetAddressSpace:'public',signal:controller.signal});
      clearTimeout(timer);
      timer = setTimeout(()=>controller.abort(),5000);
      if (!r.ok || /attachment/i.test(r.headers.get('content-disposition')) ||
          !/^(?:text\/(?:plain|html|csv|markdown|xml)|application\/(?:[\w.-]+\+)?(?:json|xml))(?:;|$)/i.test(r.headers.get('content-type'))) fail('Ожидался текстовый ответ');
      const reader = r.body.getReader(), chunks = [];
      let size = 0;
      for (;;) {
        const {done,value} = await reader.read();
        if (done) break;
        size += value.length;
        if (size>524288) fail('Ответ больше 512 КБ');
        chunks.push(value);
      }
      const text = new TextDecoder('utf-8',{fatal:true}).decode(await new Blob(chunks).arrayBuffer());
      if (/^(PK\x03\x04|MZ|\x7fELF)|\x00/.test(text)) fail('Бинарный ответ');
      return text;
    } finally { clearTimeout(timer); controller.abort(); }
  };
  function bridge(op,key,value) {
    if (++calls>96 || !m.permissions.includes('storage')) fail('Нет доступа к хранилищу или исчерпан лимит');
    if (!key || key.length>128) fail('Некорректный ключ');
    if (op==='get') return Object.hasOwn(data,key) ? JSON.stringify(data[key]) : '';
    if (op==='remove') delete data[key];
    else if (op==='set') {
      const parsed = JSON.parse(value);
      const next = {...data,[key]:parsed};
      if (encoder.encode(JSON.stringify(next)).length>5242880) fail('Лимит данных плагина 5 МБ');
      data = next;
    } else fail('Неизвестный метод');
    changed = true;
    return '';
  }
  async function evaluate(code) {
    const result = await vm.evalCodeAsync(code,'addon.js',{type:'global',strict:true});
    const handle = result.error || result.value;
    try {
      if (result.error) {
        const message = vm.typeof(handle)==='object' ? vm.getProp(handle,'message') : null;
        try { fail(vm.typeof(message || handle)==='string' ? vm.getString(message || handle).slice(0,240) : 'Ошибка плагина'); }
        finally { message?.dispose(); }
      }
      if (vm.typeof(handle)==='string') return vm.getString(handle);
    } finally { handle.dispose(); }
  }
  try {
    vm.runtime.setMemoryLimit(48*1024*1024);
    vm.runtime.setMaxStackSize(256*1024);
    vm.runtime.setInterruptHandler(()=>performance.now()>deadline);
    const store = vm.newFunction('store',(op,key,value)=>{
      if (!op || !key || vm.typeof(op)!=='string' || vm.typeof(key)!=='string' || (value && vm.typeof(value)!=='string')) fail('Ошибка данных');
      return vm.newString(bridge(vm.getString(op),vm.getString(key),value && vm.getString(value)));
    });
    vm.setProp(vm.global,'__store',store);
    store.dispose();
    const http = vm.newAsyncifiedFunction('http',async url=>{
      if (++calls>96 || !url || vm.typeof(url)!=='string') fail('Проверьте URL');
      const start = performance.now();
      try { return vm.newString(await fetchText(vm.getString(url))); }
      finally { deadline += performance.now()-start; }
    });
    vm.setProp(vm.global,'__http',http);
    http.dispose();
    await evaluate(libraries + '\n;void 0');
    await evaluate([
      'for(const f of [function(){},async function(){},function*(){},async function*(){}])Object.defineProperty(Object.getPrototypeOf(f),"constructor",{value:undefined,writable:false,configurable:false});',
      'globalThis.eval=globalThis.Function=undefined;',
      'const __ye = ((store,get,parse,stringify)=>Object.freeze({libs:YeLibraries,settings:Object.freeze('+JSON.stringify(settings)+'),',
      'storage:Object.freeze({get(k){const s=store("get",k);return s?parse(s):undefined},set(k,v){const s=stringify(v);if(s===undefined)throw Error("JSON required");store("set",k,s)},remove(k){store("remove",k)}}),',
      'http:Object.freeze({get})}))(__store,__http,JSON.parse,JSON.stringify);',
      'delete globalThis.__store;delete globalThis.__http;'
    ].join('\n'));
    await evaluate('"use strict";\n'+source+'\n;void 0');
    const text = await evaluate('run('+JSON.stringify(command)+','+JSON.stringify(args)+',__ye)');
    if (!text?.trim() || text.length>4096) fail('Команда должна вернуть от 1 до 4096 символов');
    return {text,changed,data};
  } finally { vm.dispose(); }
};
