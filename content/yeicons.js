(() => {
  const {icons,data} = globalThis.ymSolar;
  delete globalThis.ymSolar;
  const norm = s=>s.replace(/([a-z])([A-Z])/g,'$1_$2').toLowerCase().replaceAll('-','_');
  const simple = s=>norm(s).replace(/^(?:max_|svg_|icon_|ic_|media3_icon_)+/,'').replace(/(_\d+(?:x\d+)?|_avd|_animated|_filled|_fill|_outline|_mini|_linear|_bold|_regular|_line)+$/g,'');
  const groups = [
    'paint palette brush theme','app_squircle apps plugins puzzle','settings gear cog settings_2','message chats chat messages chat_round_dots message_circle message_square comments',
    'users contacts people users_group_rounded','call calls phone phone_rounded','privacy lock lock_closed closed_lock','privacy_unlock unlock lock_open open_lock','microphone mic voice',
    'cross x close cancel','delete trash trash_2','attachment attach paperclip clip','search magnifier magnifying_glass',
    'dots_vertical more menu kebab more_vertical','dots_horizontal ellipsis more_horizontal','arrow_left back chevron_left',
    'arrow_right next','smile_happy smile emoji emoticons','notifications bell','user person profile','ic_add_button_28 add plus create',
    'send plane send_message','edit pencil compose pen','geolocation location','image photo gallery','video_call videocam',
    'status_read read double_check done_all','check done tick','max_id id_card qr_code','folder folders','heart like'
  ].map(g=>g.split(' '));
  const candidates = name=>{
    const base=simple(name);
    return [norm(name),base,...(groups.find(g=>g.includes(base)||g.includes(name))||[])];
  };
  const labels = {'настройки':'settings','чаты':'message','контакты':'users','звонки':'call','найти':'search',
    'открыть поиск сообщений':'search','начать звонок':'call','начать видеозвонок':'video_call','перейти назад':'arrow_left',
    'назад':'arrow_left','отправить':'send','отправить сообщение':'send','прикрепить':'attachment','ещё':'dots_vertical',
    'еще':'dots_vertical','закрыть':'cross','начать общение':'edit','все':'message','удалить':'delete','копировать':'copy',
    'ответить':'reply','переслать':'forward','поиск':'search','профиль':'user','архив':'archive','стикеры':'smile_happy','звонок':'call','видео':'video_call','звук':'notifications','копировать номер телефона':'copy','редактировать':'edit','прикрепить файл':'attachment','голосовое сообщение':'microphone','эмодзи':'smile_happy'};
  const key='yeIconPacks';
  let prefs={active:'solar',fallback:'solar',packs:[]};
  const applied = new WeakMap();
  const dock='.folders .item,nav button,[role="navigation"] button';
  const selector='.folders .item .icon, .folders .item [class*="folderIcon"], svg, button .icon, [role="button"] .icon, [data-icon], [data-ym-picture]';
  function dockTarget(item){
    const wrapper=item.querySelector('.icon,[class*="folderIcon"],[data-icon]') || item;
    if(wrapper!==item&&!wrapper.matches('button')&&!wrapper.textContent.trim()&&!wrapper.querySelector('.counter,.badge'))return wrapper;
    const glyph=wrapper.querySelector('svg,canvas,img,div[style*="width"],[style*="mask"]');
    if(glyph && !glyph.closest('.counter,.badge') && !glyph.querySelector('.counter,.badge'))return glyph;
    return [...wrapper.children].find(n=>!n.textContent.trim() && !n.matches('.counter,.badge,.title,[id$="-folder-title"]') && !n.querySelector('.counter,.badge'));
  }
  function dockName(item){
    const title=item.querySelector('[id$="-folder-title"],.title')?.textContent||item.getAttribute('aria-label')||'';
    if(item.closest('.folders .item'))return 'folder';
    if(/^(настройки|settings)/i.test(title.trim()))return 'settings';
    if(/^(звонки|calls)/i.test(title.trim()))return 'call';
    if(/^(контакты|contacts)/i.test(title.trim()))return 'users';
    if(/^(чаты|chats)/i.test(title.trim())||item.id.endsWith('-chats'))return 'message';
    return '';
  }
  let observedDock=new WeakSet();
  function paintDock(item){
    if(item.closest('.folders .item')!==null&&!item.matches('.folders .item'))return;
    const name=dockName(item);
    const pack=prefs.packs.find(p=>p.id===prefs.active);
    const custom=pack?.images[pack.map[name]];
    const src=name&&prefs.active!=='max'&&(custom||((!pack||prefs.fallback==='solar')&&'data:image/png;base64,'+data[icons[name]]));
    const glyph=src&&dockTarget(item);
    const prev=item.querySelector('[data-ym-original]');
    if(prev&&prev!==glyph)prev.removeAttribute('data-ym-original');
    if(!glyph){
      if(item.hasAttribute('data-ym-dock')){
        item.removeAttribute('data-ym-dock');
        item.style.removeProperty('--ym-dock-image');
        item.style.removeProperty('--ym-dock-y');
        item.classList.remove('ym-dock-relative');
        dockResize.unobserve(item);
        observedDock.delete(item);
        applied.delete(item);
      }
      return;
    }
    if(!glyph.hasAttribute('data-ym-original'))glyph.setAttribute('data-ym-original','');
    if(!item.hasAttribute('data-ym-dock')){
      if(getComputedStyle(item).position==='static')item.classList.add('ym-dock-relative');
    }
    if(!observedDock.has(item)){
      observedDock.add(item);
      dockResize.observe(item);
    }
    if(applied.get(item)!==src||!item.style.getPropertyValue('--ym-dock-image')){
      item.style.setProperty('--ym-dock-image','url("'+src+'")');
      applied.set(item,src);
    }
    const mode=custom&&pack.tint===false?'color':'mask';
    if(item.dataset.ymDock!==mode)item.dataset.ymDock=mode;
    const box=item.getBoundingClientRect(),rect=glyph.getBoundingClientRect();
    const y=rect.height?Math.round(rect.top-box.top+rect.height/2-item.clientTop):20;
    if(item.style.getPropertyValue('--ym-dock-y')!==y+'px')item.style.setProperty('--ym-dock-y',y+'px');
  }
  const dockResize=new ResizeObserver(entries=>{
    for(const {target} of entries){
      if(target.isConnected)paintDock(target);
      else {
        dockResize.unobserve(target);
        observedDock.delete(target);
      }
    }
  });
  function paint(node) {
    if(node.closest('.ym-lock,defs,symbol,svg svg,.yemax-user-badge,[data-yemenyu="1"]:not([id$="-chats"])')) return;
    const use=node.querySelector('use');
    const btn=node.closest('button,[role="button"]');
    const label=(btn?.getAttribute('aria-label')||btn?.title||btn?.querySelector('.title')?.textContent||btn?.textContent||'').trim().toLowerCase();
    const ref=use?.getAttribute('href')||use?.getAttribute('xlink:href')||'';
    const item=node.closest(dock);
    if(item?.closest('[data-ym-dock]')||node.closest('[data-ym-copy],[data-ym-phone-copy]'))return;
    const kind=item&&dockName(item);
    const names=[kind,labels[label],ref.split('#')[1],labels[(node.getAttribute('aria-label')||'').toLowerCase()],node.dataset.icon,node.getAttribute('aria-label'),
      ...node.classList,labels[label.split(',')[0]]].filter(Boolean);
    let src, tint=true;
    const pack=prefs.packs.find(p=>p.id===prefs.active);
    const skip = node.matches(':not(svg)') && (node.querySelector('svg,img,.icon,[data-icon]')||node.textContent.trim());
    if(!skip && prefs.active!=='max') {
      for(const name of names) {
        const match=candidates(name).find(n=>Object.hasOwn(icons,n));
        if(!match) continue;
        if(pack && Object.hasOwn(pack.map,match)) {
          src=pack.images[pack.map[match]];
          tint=pack.tint;
        } else if(!pack || prefs.fallback==='solar') src='data:image/png;base64,'+data[icons[match]];
        break;
      }
    }
    if(applied.get(node)===src && (!src || node.style.getPropertyValue('--ym-picture')) && (src ? node.dataset.ymPicture===(tint?'mask':'color') : !node.hasAttribute('data-ym-picture'))) return;
    if(src) {
      node.style.setProperty('--ym-picture','url("'+src+'")');
      node.setAttribute('data-ym-picture',tint?'mask':'color');
      applied.set(node,src);
    } else {
      node.style.removeProperty('--ym-picture');
      node.removeAttribute('data-ym-picture');
      applied.delete(node);
    }
  }
  function scan(root) {
    const item=root.closest?.('.folders .item')||root.closest?.(dock);
    if(item)root=item;
    if(root.matches?.(dock))paintDock(root);
    root.querySelectorAll(dock).forEach(paintDock);
    if(root.matches?.(selector)) paint(root);
    root.querySelectorAll(selector).forEach(paint);
  }
  const nodes=new Set();
  let frame=0;
  function flush(){
    frame=0;
    for(const node of nodes){
      if(!node.isConnected)continue;
      let parent=node.parentElement;
      while(parent&&!nodes.has(parent))parent=parent.parentElement;
      if(!parent)scan(node);
    }
    nodes.clear();
  }
  const observer=new MutationObserver(records=>{
    for(const entry of records) {
      const element=entry.target.nodeType===1?entry.target:entry.target.parentElement;
      if(entry.attributeName==='style'&&!element?.matches('[data-ym-picture],.icon,.icon > *'))continue;
      const button=element?.closest(dock);
      if(button){nodes.add(button);continue}
      if(entry.type==='characterData'||entry.attributeName==='class'||entry.attributeName==='style')continue;
      const parent=element?.closest('svg,.icon,[data-icon]');
      if(parent) nodes.add(parent);
      else if(entry.target.matches?.('.title'))nodes.add(entry.target.closest('button,[role=button]')||entry.target);
      if(entry.type==='attributes' && !parent) nodes.add(entry.target);
      for(const node of entry.addedNodes) if(node.nodeType===1) nodes.add(node);
    }
    if(nodes.size&&!frame)frame=requestAnimationFrame(flush);
  });
  let menuHost;
  function paintCategories(){
    const host=menuHost?.deref();
    if(host?.isConnected)paintSlots(host.getRootNode().querySelectorAll('[data-category-icon]'));
  }
  function paintLock(button){
    paintSlots(button.querySelectorAll('[data-lock-icon]'));
  }
  function paintSlots(slots){
    const pack=prefs.packs.find(p=>p.id===prefs.active);
    const aliases={paint:['palette','brush','theme'],app_squircle:['apps','plugins','puzzle','grid_fill']};
    for(const slot of slots){
      const name=slot.dataset.categoryIcon||slot.dataset.lockIcon;
      const names=[name,...(aliases[name]||[]),...candidates(name)];
      const mapped=names.find(key=>pack&&Object.hasOwn(pack.map,key));
      const custom=mapped&&pack.images[pack.map[mapped]];
      let src=custom;
      if(!src&&(prefs.active==='max'||(pack&&prefs.fallback==='max'))){
        const symbol=[...document.querySelectorAll('svg symbol[id]')].find(el=>names.includes(simple(el.id)));
        if(symbol){
          const paths=[...symbol.querySelectorAll('path')];
          if(paths.length&&paths.every(path=>path.getAttribute('fill')!=='none'&&!path.hasAttribute('transform'))){
            const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
            svg.setAttribute('viewBox',symbol.getAttribute('viewBox')||'0 0 24 24');
            for(const path of paths){
              const copy=document.createElementNS(svg.namespaceURI,'path');
              copy.setAttribute('d',path.getAttribute('d')||'');
              copy.setAttribute('fill-rule',path.getAttribute('fill-rule')||'nonzero');
              svg.append(copy);
            }
            src='data:image/svg+xml,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
          }
        }
      }
      if(!src && slot.dataset.lockIcon && (prefs.active==='max'||(pack&&prefs.fallback==='max'))){
        slot.removeAttribute('style');
        continue;
      }
      src||='data:image/png;base64,'+data[icons[name]];
      const image='url("'+src+'") center / contain no-repeat';
      const colored=custom&&pack.tint===false;
      slot.style.background=colored?image:'currentColor';
      slot.style.webkitMask=colored?'none':image;
    }
  }
  function apply(value) {
    if(value) prefs=value;
    if(!document.documentElement){document.addEventListener('DOMContentLoaded',()=>apply(),{once:true});return}
    observer.disconnect();
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    nodes.clear();
    dockResize.disconnect();
    observedDock=new WeakSet();
    paintCategories();
    if(document.hidden)return;
    document.querySelectorAll('button.ym-lock').forEach(paintLock);
    const pack=prefs.packs.find(p=>p.id===prefs.active);
    const copy=pack?.images[pack.map.copy]||'data:image/png;base64,'+data[icons.copy];
    document.documentElement.style.setProperty('--ym-copy','url("'+copy+'")');
    scan(document);
    if(prefs.active!=='max') observer.observe(document,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','href','xlink:href','aria-label','data-icon']});
  }
  document.addEventListener('visibilitychange',()=>apply());
  chrome.storage.local.get(key).then(r=>apply(r[key]));
  chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local' && changes[key]) apply(changes[key].newValue)});
  function check(ok){if(!ok) throw Error('Некорректный набор значков')}
  async function raster(bytes,ext) {
    let blob;
    if(ext==='svg') {
      const xml=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
      check(xml.length<=131072 && !/<!|&|url\s*\(|<\?[^x]/i.test(xml));
      const doc=new DOMParser().parseFromString(xml,'image/svg+xml');
      const root=doc.documentElement;
      check(root.tagName==='svg' && doc.querySelectorAll('*').length<=512);
      for(const el of doc.querySelectorAll('*')){
        check(/^(svg|g|path|circle|rect|line|polyline|polygon|ellipse|title|desc)$/.test(el.tagName));
        let depth=0;
        for(let n=el;n;n=n.parentElement) check(++depth<=24);
        for(const a of el.attributes) check(!/^on|href|style|base/i.test(a.name));
      }
      root.setAttribute('width','96');root.setAttribute('height','96');
      root.setAttribute('xmlns','http://www.w3.org/2000/svg');
      blob=new Blob([root.outerHTML.replaceAll('currentColor','#000')],{type:'image/svg+xml'});
    } else {
      check(ext==='png'?bytes[0]===137 && bytes[1]===80:String.fromCharCode(...bytes.slice(8,12))==='WEBP');
      blob=new Blob([bytes],{type:'image/'+ext});
    }
    const img=new Image(),url=URL.createObjectURL(blob);
    try {
      img.src=url;
      await img.decode();
      const w=img.naturalWidth,h=img.naturalHeight;
      check(w && h && Math.max(w,h)<=2048);
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=96;
      const scale=96/Math.max(w,h);
      canvas.getContext('2d').drawImage(img,(96-w*scale)/2,(96-h*scale)/2,w*scale,h*scale);
      return canvas.toDataURL();
    } finally { URL.revokeObjectURL(url); }
  }
  async function iconify(file){
    check(file.size<=24*1024*1024);
    const collection=JSON.parse(await file.text());
    check(typeof collection.prefix==='string'&&collection.icons&&typeof collection.icons==='object');
    const name=collection.info?.name||collection.prefix;
    check(typeof name==='string'&&name.trim()&&name.length<=64);
    const files=new Map(),encoder=new TextEncoder();
    const allowed=new Set();
    for(const key of Object.keys(icons))for(const base of candidates(key)){
      for(const suffix of ['','_linear','_outline','_regular','_line','_bold','_fill'])allowed.add(base+suffix);
    }
    const aliases=collection.aliases||{};
    for(const original of [...Object.keys(collection.icons),...Object.keys(aliases)]){
      const key=norm(original);
      if(!allowed.has(key))continue;
      let id=original;
      const chain=[];
      while(Object.hasOwn(aliases,id)){
        check(chain.length<12);
        chain.unshift(aliases[id]);
        id=aliases[id].parent;
      }
      check(Object.hasOwn(collection.icons,id));
      const glyph=collection.icons[id];
      let body=glyph.body;
      check(typeof body==='string'&&body.length<=120000);
      const box={left:0,top:0,width:16,height:16};
      for(const part of [collection,glyph,...chain]){
        for(const k of Object.keys(box))if(part[k]!==undefined){
          check(Number.isFinite(part[k])&&Math.abs(part[k])<=65536);
          box[k]=part[k];
        }
        const {left,top,width,height}=box;
        const turns=part.rotate??0;
        check(width>0&&height>0&&Number.isInteger(turns));
        if(part.hFlip||part.vFlip||turns){
          const x=left+width/2,y=top+height/2;
          body='<g transform="translate('+x+' '+y+') rotate('+(turns%4)*90+') scale('+(part.hFlip?-1:1)+' '+(part.vFlip?-1:1)+') translate('+(-x)+' '+(-y)+')">'+body+'</g>';
          if(turns%2)Object.assign(box,{left:x-height/2,top:y-width/2,width:height,height:width});
        }
      }
      const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+Object.values(box).join(' ')+'">'+body+'</svg>';
      files.set(key,[encoder.encode(svg),'svg']);
    }
    return makePack({name,tintable:!collection.info?.palette},files,new Map());
  }
  async function unpack(file) {
    const entries=await readYeZip(file,true);
    const m=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(entries.get('manifest.json')));
    check((m.format??1)===1 && typeof m.name==='string' && m.name.trim() && m.name.length<=64 && !/[\x00-\x1f]/.test(m.name));
    const files=new Map(), mapping=new Map();
    for(const [path,bytes] of entries) {
      if(path==='manifest.json'||path==='icons/')continue;
      const match=/^icons\/([\w-]+)\.(png|webp|svg)$/.exec(path);
      check(match && !files.has(norm(match[1])));
      files.set(norm(match[1]),[bytes,match[2]]);
    }
    for(const [name,target] of Object.entries(m.mapping||{})) {
      check(typeof target==='string' && files.has(norm(target)));
      mapping.set(norm(name),norm(target));
    }
    return makePack(m,files,mapping);
  }
  async function makePack(m,files,mapping){
    const map={},images=[],index=new Map();
    for(const name of Object.keys(icons)) {
      const match=mapping.get(name)||candidates(name).flatMap(n=>['','_linear','_outline','_regular','_line','_bold','_fill'].map(s=>n+s)).find(n=>files.has(n));
      if(!match)continue;
      if(!index.has(match)) index.set(match,images.push(await raster(...files.get(match)))-1);
      map[name]=index.get(match);
    }
    if(!images.length) throw Error('Нет совместимых значков');
    return {id:crypto.randomUUID(),name:m.name,tint:m.tintable!==false,map,images};
  }
  globalThis.yeIcons={paintLock,bind(host,radio){
    menuHost=new WeakRef(host);
    paintCategories();
    const panel=host;
    const draw=()=>{
      panel.innerHTML='<details><summary class="row"><span class="row-title">Наборы значков</span><small></small></summary><div></div><input hidden type="file" accept=".yeicons,.json"><button class="row link-row add"><span class="row-title">Добавить набор</span><small>.yeicons · Iconify JSON</small></button><p class="ym-addon-error" role="status"></p></details>';
      const list=panel.querySelector('div'),input=panel.querySelector('input'),status=panel.querySelector('p');
      const save=async next=>{
        try{
          await chrome.storage.local.set({[key]:next});
          prefs=next;
          if(host.isConnected){draw();panel.querySelector('details').open=true}
        }catch{status.textContent='Не удалось сохранить набор. Проверьте свободное место.'}
      };
      for(const pack of [{id:'max',name:'MAX'},{id:'solar',name:'Solar'},...prefs.packs]) {
        const row=document.createElement('section');
        row.className='row';
        row.innerHTML='<label><span class="row-title"></span><span class="radio-wrap"><input type="radio" name="ym-icons">'+radio()+'</span></label>';
        list.append(row);
        const button=row.querySelector('.row-title'),choice=row.querySelector('input');
        button.textContent=pack.name;
        choice.checked=pack.id===prefs.active;
        if(choice.checked)panel.querySelector('summary small').textContent=pack.name;
        choice.onchange=()=>save({...prefs,active:pack.id});
        if(pack.id==='max')continue;
        const preview=document.createElement('small');
        button.append(preview);
        const samples=pack.images || ['settings','message','call','users'].map(n=>'data:image/png;base64,'+data[icons[n]]);
        for(const src of samples.slice(0,4)){
          const icon=document.createElement('i');
          if(pack.tint===false)icon.style.background='center/contain no-repeat url('+src+')';
          else {icon.style.background='currentColor';icon.style.webkitMask='center/contain no-repeat url('+src+')'}
          preview.append(icon);
        }

        if(!pack.map)continue;
        const remove=document.createElement('button');
        remove.textContent='Удалить';remove.className='remove';row.append(remove);
        remove.onclick=()=>{if(confirm('Удалить набор «'+pack.name+'»?'))save({...prefs,active:prefs.active===pack.id?'max':prefs.active,packs:prefs.packs.filter(p=>p.id!==pack.id)})};
        if(pack.id===prefs.active){
          const label=document.createElement('label');
          label.innerHTML='Если значок отсутствует <select><option value="solar">Solar</option><option value="max">MAX</option></select>';
          list.append(label);
          const select=label.querySelector('select');
          select.value=prefs.fallback;
          select.onchange=()=>save({...prefs,fallback:select.value});
        }
      }
      panel.querySelector('.add').onclick=()=>input.click();
      input.onchange=async()=>{
        const file=input.files[0];if(!file)return;
        status.textContent='Проверка…';
        try{
          check(/\.(yeicons|json)$/i.test(file.name));
          const pack=await (/\.json$/i.test(file.name)?iconify(file):unpack(file));
          await save({...prefs,packs:[...prefs.packs,pack]});
        }catch(error){status.textContent=error.message}
        input.value='';
      };
    };
    draw();
  }};
})();
