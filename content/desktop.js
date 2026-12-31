(()=>{
  const defaults={limit:10000,form:'default',size:100,heading:'default',theme:'default'};
  let config={...defaults},api,version=0,current='',wall,layer,reloadEditor;
  const recentWalls=new Map();
  let sharedWall,wallRevision=0;
  function cacheWall(key,value){
    recentWalls.delete(key);
    recentWalls.set(key,value);
    let bytes=0;
    for(const [id,picture] of [...recentWalls].reverse()){
      bytes+=picture?.url?.length||0;
      if(bytes>24*1024*1024)recentWalls.delete(id);
    }
    while(recentWalls.size>12)recentWalls.delete(recentWalls.keys().next().value);
  }
  const times=new Map();
  let clockFrame=0;
  const clockFormat=new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const numberFormat=new Intl.NumberFormat('ru-RU');
  let retryTimer=0, retryDelay=1000;
  let saveQueue=Promise.resolve();
  const validChat=()=>/^-?\d{1,20}$/.test(api.chat());
  const q=(sel,root=document)=>root.querySelector(sel);
  function node(parent,tag,cls,text){
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(text!==undefined)n.textContent=text;
    parent.append(n);
    return n;
  }
  function report(e){api.toast(e.message||'Не удалось сохранить изменения',2500)}
  async function send(message){
    const reply=await chrome.runtime.sendMessage(message);
    if(!reply?.ok)throw Error('Не удалось получить или сохранить данные');
    return reply.value;
  }
  function save(key,value){
    const task=saveQueue.then(async()=>{
      const {ymDesktop}=await chrome.storage.local.get('ymDesktop');
      await chrome.storage.local.set({ymDesktop:{...ymDesktop,[key]:value}});
    });
    saveQueue=task.catch(()=>{});
    return task;
  }
  function picture(chat,value,owner=api.owner(),inherit=false){
    if(!owner)throw Error('Войдите в MAX');
    return send({type:'ym-wall',owner,chat,value,inherit,includeScope:inherit});
  }
  async function image(file,icon=false){
    if(!file?.type.startsWith('image/')||file.size>32*1024*1024)throw Error('Выберите изображение до 32 МБ');
    const bitmap=await createImageBitmap(file);
    const canvas=document.createElement('canvas');
    try{
      const side=icon?96:4096;
      const scale=side/Math.max(bitmap.width,bitmap.height);
      canvas.width=icon?side:Math.max(1,Math.round(bitmap.width*Math.min(1,scale)));
      canvas.height=icon?side:Math.max(1,Math.round(bitmap.height*Math.min(1,scale)));
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
      return canvas.toDataURL(icon?'image/png':'image/webp',.94);
    }finally{bitmap.close();canvas.width=canvas.height=0}
  }
  function paint(el,settings){
    const blur=settings.blur*.32;
    if(!el.style.backgroundImage)el.style.backgroundImage='url("'+settings.url+'")';
    el.style.filter='blur('+blur+'px) brightness('+(100-settings.dim)+'%)';
    el.style.inset=-Math.ceil(blur*2)+'px';
  }
  function mountWall(){
    const history=validChat()&&(q('.history[data-scale]')||q('.history'));
    if(layer&&(!wall||layer.parentElement!==history)){
      layer.parentElement?.classList.remove('ym-wall-host','ym-wall-static');
      layer.remove();layer=null;
    }
    if(!history||!wall||layer)return;
    layer=document.createElement('div');
    layer.className='ym-wall';
    if(getComputedStyle(history).position==='static')history.classList.add('ym-wall-static');
    history.classList.add('ym-wall-host');
    paint(node(layer,'div','ym-paper'),wall);
    history.prepend(layer);
  }
  function releaseWall(){
    clearTimeout(retryTimer);
    retryTimer=0;
    version++;
    current='';
    wall=null;
    mountWall();
  }
  async function loadWall(force=false){
    if(document.hidden)return;
    const chat=api.chat(),owner=validChat()?api.owner():'',key=owner+'/'+chat;
    if(!force&&current===key){mountWall();return}
    if(current&&owner&&current.split('/')[0]&&owner!==current.split('/')[0])times.clear();
    releaseWall();
    const token=version,revision=wallRevision;
    current=key;
    if(!owner)return;
    if(!force&&sharedWall?.owner===owner&&!sharedWall.overrides.has(chat)){
      wall=sharedWall.picture;
      mountWall();
      return;
    }
    if(!force&&recentWalls.has(key)){
      wall=recentWalls.get(key);
      cacheWall(key,wall);
      mountWall();
      return;
    }
    try{
      const value=await picture(chat,undefined,owner,true);
      if(token!==version)return;
      if(document.hidden||owner!==api.owner()||chat!==api.chat()){
        releaseWall();
        return;
      }
      retryDelay=1000;
      if(value?.shared){
        if(revision===wallRevision)sharedWall={owner,picture:value.picture,overrides:new Set(value.overrides)};
        wall=value.picture;
      }else{
        cacheWall(key,value);
        wall=value;
      }
      mountWall();
    }catch(error){
      if(token!==version||!chrome.runtime.id)return;
      retryTimer=setTimeout(()=>loadWall(true),retryDelay);
      retryDelay=Math.min(retryDelay*2,60000);
      if(retryDelay===2000)report(error);
    }
  }
  function group(parent,title){
    const head=node(parent,'div','section-header');
    node(head,'h2','section-title',title);
    return node(parent,'section','card ym-options');
  }
  function row(parent,text,tag='label'){
    const line=node(parent,tag,'row');
    node(line,'span','row-title',text);
    return line;
  }
  function button(parent,text,action){
    const b=node(parent,'button','row link-row');
    b.type='button';
    node(b,'span','row-title',text);
    b.onclick=async()=>{b.disabled=true;try{await action()}catch(e){report(e)}finally{b.disabled=false}};
    return b;
  }
  function choose(parent,text,items,value,change){
    const select=node(row(parent,text),'select');
    for(const [key,name] of Object.entries(items))node(select,'option','',name).value=key;
    select.value=value;
    select.onchange=()=>change(select.value);
    return select;
  }
  function slider(parent,label,value,min,max,step,update,commit,unit='%'){
    const line=row(parent,label);
    const output=node(line,'output');
    const input=node(line,'input');
    Object.assign(input,{type:'range',min,max,step,value});
    input.oninput=()=>{output.textContent=input.value+unit;update(input.valueAsNumber)};
    input.oninput();
    input.onchange=()=>commit?.(input.valueAsNumber);
    return input;
  }
  function picker(parent,title,action){
    const file=node(parent,'input');file.type='file';file.accept='image/*';file.hidden=true;
    button(parent,title,()=>file.click());
    file.onchange=async()=>{
      const f=file.files[0];file.value='';
      if(f)try{await action(f)}catch(e){report(e)}
    };
  }
  function wallEditor(page){
    const card=group(page,'Фон чатов');
    const first=page.firstElementChild;
    first.before(card.previousElementSibling,card);
    const owner=api.owner(),chat=api.chat();
    node(card,'p','dock-help','Изображение до 32 МБ. Для быстрого доступа удерживайте заголовок чата.');
    const scope=choose(card,'Применить',validChat()?{all:'Все чаты',local:'Этот чат'}:{all:'Все чаты'},'all',()=>load().catch(report));
    const body=node(card,'div');
    let revision=0;
    async function load(){
      const token=++revision,key=scope.value==='local'?chat:'all';
      body.replaceChildren();
      const saved=await picture(key,undefined,owner);
      if(token!==revision||!page.isConnected)return;
      const inherited=!saved&&key!=='all'?await picture('all',undefined,owner):null;
      if(token!==revision||!page.isConnected)return;
      const draft={blur:0,dim:0,...(saved||inherited)};
      const sample=node(body,'div','ym-preview');
      const bg=node(sample,'div','ym-paper');
      node(sample,'span','','Привет!');
      node(sample,'span','','Как дела?');
      const draw=()=>{if(draft.url)paint(bg,draft)};
      draw();
      picker(body,'Выбрать изображение',async f=>{const url=await image(f);if(!bg.isConnected)return;draft.url=url;bg.style.removeProperty('background-image');draw()});
      slider(body,'Размытие',draft.blur,0,100,1,v=>{draft.blur=v;draw()});
      slider(body,'Затемнение',draft.dim,0,100,1,v=>{draft.dim=v;draw()});
      async function commit(value){
        if(owner!==api.owner()||(key!=='all'&&chat!==api.chat()))throw Error('Чат изменился. Откройте настройки снова');
        await picture(key,value,owner);
        if(token!==revision||!page.isConnected)return;
        api.toast('Фон сохранён',1500);
        await load();
      }
      button(body,'Сохранить фон',()=>{if(!draft.url)throw Error('Выберите изображение');return commit(draft)});
      if(saved)button(body,key==='all'?'Вернуть фон MAX':'Вернуть общий фон',()=>commit(null));
    }
    reloadEditor=()=>{scope.value='local';load().catch(report);card.scrollIntoView({block:'start'})};
    load().catch(report);
  }
  function bind(root){
    const appearance=q('[data-page="appearance"]',root),chats=q('[data-page="chats"]',root);
    const apply=(k,v)=>save(k,v).catch(report);
    function options(card,entries){
      for(const [key,text] of Object.entries(entries)){
        const line=row(card,text);
        const toggle=node(line,'span','toggle'),input=node(toggle,'input');
        input.type='checkbox';input.setAttribute('role','switch');input.checked=!!config[key];
        node(toggle,'span','handle');
        input.onchange=()=>apply(key,input.checked);
      }
    }
    const display=group(appearance,'Тема и значок');
    choose(display,'Тема',{default:'MAX',amoled:'AMOLED в тёмной теме',material:'Material You'},config.theme,v=>apply('theme',v));
    picker(display,'Значок расширения в Chrome',async f=>{
      await send({type:'ym-toolbar',url:await image(f,true)});api.toast('Значок изменён',1500);
    });
    button(display,'Вернуть значок YeMax',()=>send({type:'ym-toolbar',url:null}));
    const nav=group(appearance,'Навигация');
    choose(nav,'Заголовок',{default:'Чаты',name:'Имя и фамилия',brand:'YeMax'},config.heading,v=>apply('heading',v));
    options(nav,{center:'Заголовок по центру',hideAll:'Скрыть папку «Всё»',stories:'Скрыть истории',recommend:'Скрыть рекомендации каналов',counts:'Скрыть счётчики панели',sferum:'Скрыть «Войти в Сферум»',invite:'Скрыть «Пригласить друзей»'});
    options(group(appearance,'Профиль'),{phone:'Скрыть свой номер на экране',channel:'Показывать ID канала',online:'Статус онлайн на аватарке'});
    options(group(chats,'Сообщения'),{seconds:'Время с секундами',numbers:'Полные числа с разделителями',pencil:'Карандаш вместо «ред.»',voice:'Метка непрослушанных голосовых'});
    const stickers=group(chats,'Стикеры');
    const preview=node(stickers,'div','ym-sticker-preview','🦊');
    function shape(v){preview.style.borderRadius=radius(v)}
    shape(config.form);
    choose(stickers,'Форма',{default:'Обычная',round:'Скруглённая',bubble:'Как у сообщения'},config.form,v=>{shape(v);apply('form',v)});
    slider(stickers,'Размер',config.size,50,150,5,v=>preview.style.fontSize=v*.72+'px',v=>apply('size',v));
    const limit=q('[data-archive-limit]',root);
    slider(limit,'Лимит записей',config.limit,3000,10000,500,()=>{},async v=>{
      if(v<config.limit&&!confirm('Удалить самые старые записи сверх нового лимита?')){
        q('input',limit).value=config.limit;q('input',limit).oninput();return;
      }
      try{await api.archive('trim',{limit:v});await save('limit',v)}catch(e){report(e)}
    },'');
    q('[data-category="chats"]',root).addEventListener('click',()=>{
      if(!reloadEditor)wallEditor(chats);
    });
  }
  const radius=v=>v==='round'?'24%':v==='bubble'?'18px 18px 5px 18px':'0px';
  const attr=(el,name,value)=>{
    const key='data-ym-'+name;
    if(value==null||value===false)el.removeAttribute(key);
    else if(el.getAttribute(key)!==String(value))el.setAttribute(key,String(value));
  };
  const labels=new WeakMap();
  function replace(el,text){
    const t=[...el.childNodes].find(n=>n.nodeType===3&&n.data.trim());
    if(!t)return;
    const old=labels.get(t);
    const original=old?.shown===t.data?old.original:t.data;
    const shown=text||original;
    if(t.data!==shown)t.data=shown;
    if(!text)labels.delete(t);
    else if(!old||old.shown!==shown||old.original!==original)labels.set(t,{original,shown});
  }
  function folders(){
    const items=document.querySelectorAll('.folders .item:not([data-yemenyu-hidden-folder])');
    for(const item of items)attr(item,'hide-all',config.hideAll&&items.length>1&&/^(все|всё|all)$/i.test(api.folder(item).trim()));
  }
  function centerTitle(title){
    const panel=title.closest('aside,[role="complementary"],[aria-labelledby="aside-header-title"],.chatsTab');
    if(!panel||!config.center||!title.hasAttribute('data-ym-heading')){
      title.style.removeProperty('--ym-title-offset');
      return;
    }
    const box=panel.getBoundingClientRect(),rect=title.getBoundingClientRect();
    const stories=panel.querySelector('.header .stories');
    if(stories){
      const offset=parseFloat(stories.style.getPropertyValue('--ym-story-offset'))||0;
      const next=Math.round(offset+box.left+16-stories.getBoundingClientRect().left);
      if(next!==offset)stories.style.setProperty('--ym-story-offset',next+'px');
    }
    const previous=parseFloat(title.style.getPropertyValue('--ym-title-offset'))||0;
    const offset=Math.round(previous+box.left+box.width/2-rect.left-rect.width/2);
    if(offset!==previous)title.style.setProperty('--ym-title-offset',offset+'px');
  }
  function headings(){
    for(const title of document.querySelectorAll('#aside-header-title,.chatsHeader .title,.chatListHeader .title,.chatsTab header .title,aside header h1,aside header .title,.chatsTab h1,.chatsTab .header .title,.chats header h1,.chatList header .title,[data-testid="chats-title"],[data-ym-heading]')){
      const native=/^(чаты|chats)$/i.test(title.textContent.trim());
      if(!native&&![...title.childNodes].some(n=>labels.get(n)?.shown&&labels.get(n).shown===n.data)){
        title.removeAttribute('data-ym-heading');title.style.removeProperty('--ym-title-offset');continue;
      }
      attr(title,'heading',config.center?'center':config.heading!=='default'?'start':null);
      replace(title,config.heading==='name'?api.name():config.heading==='brand'?'YeMax':null);
      if(title.id==='aside-header-title')centerTitle(title);
    }
  }
  function settingsLinks(){
    for(const cell of document.querySelectorAll('.settingsTab :is(.cell,button,[role="button"],a),aside :is(.cell,button,[role="button"],a),[aria-labelledby="aside-header-title"] button,[data-ym-hide-setting]')){
      const text=(cell.getAttribute('aria-label')||cell.textContent).replace(/[\s\u200b]+/g,' ').trim();
      attr(cell,'hide-setting',config.sferum&&/^(?:Войти в |Вход в )?[СC]ферум$/i.test(text)||config.invite&&/^Пригласить друзей/i.test(text));
    }
  }
  function phones(){
    for(const el of document.querySelectorAll('.settingsTab .cell .content *, .settingsTab .profileHeader *, [data-ym-phone-hidden]')){
      if(!el.children.length)attr(el,'phone-hidden',config.phone&&/^\+?[\d ()-]{10,25}$/.test(el.textContent.trim()));
    }
    const owner=api.owner();
    const own=/^\/:settings\/profile/.test(location.pathname);
    for(const cell of document.querySelectorAll('main .cell,.settingsTab .cell,aside .cell,[role="dialog"] .cell')){
      const user=cell.closest('[data-user-id]')?.dataset.userId;
      const isMine=user?user===owner:own;
      if(!cell.querySelector('input[type=tel]')&&/^(номер телефона|phone number)/i.test(cell.textContent.trim()))
        attr(cell,'phone-hidden',!!(config.phone&&isMine));
    }
    for(const field of document.querySelectorAll('main input[type=tel]'))attr(field,'phone-hidden',config.phone&&own);
  }
  function channelIds(){
    for(const head of document.querySelectorAll('header .titleWrapper,.profileHeader .titleWrapper')){
      const existing=q('.ym-channel-id',head);
      const id=head.closest('[data-channel-id]')?.dataset.channelId||head.closest('[data-chat-id]')?.dataset.chatId||api.chat();
      const channel=/подписчик|subscribers?/i.test(head.textContent)||head.closest('[data-channel-id]');
      if(config.channel&&channel&&/^-?\d+$/.test(id)){
        const line=existing||node(head,'small','ym-channel-id');
        if(line.textContent!=='ID '+id)line.textContent='ID '+id;
      }else existing?.remove();
    }
  }
  function navigation(reset){
    if(config.hideAll||reset)folders();
    if(config.center||config.heading!=='default'||reset)headings();
    if(config.sferum||config.invite||reset)settingsLinks();
    if(config.phone||reset)phones();
    if(config.channel||reset)channelIds();
  }
  const missingTimes=new Map();
  let readingTimes=false;
  async function loadTimes(chat,ids){
    if(readingTimes||!api.openDatabase||!validChat()||!ids.size)return;
    const owner=api.owner();
    if(!owner)return;
    readingTimes=true;
    let db;
    try{
      db=await api.openDatabase();
      if(!db?.objectStoreNames.contains('messages')||api.chat()!==chat||api.owner()!==owner)return;
      const records=await new Promise((resolve,reject)=>{
        const tx=db.transaction('messages');
        const store=tx.objectStore('messages');
        const first=store.openKeyCursor(null,'prev');
        const found=new Map();
        first.onsuccess=()=>{
          const revision=first.result?.key?.[0];
          if(!revision)return;
          for(const mid of ids){
            const request=store.get([revision,chat+'_'+mid]);
            request.onsuccess=()=>{
              const stamp=request.result?.model?.time;
              if(Number.isSafeInteger(stamp)&&stamp>0)found.set(chat+'/'+mid,stamp);
            };
          }
        };
        tx.oncomplete=()=>resolve(found);
        tx.onabort=()=>reject(tx.error);
      });
      if(!config.seconds||api.owner()!==owner||api.chat()!==chat)return;
      for(const mid of ids){
        const key=chat+'/'+mid;
        if(records.has(key))rememberTime(key,records.get(key));
        else{
          if(missingTimes.size>=500)missingTimes.delete(missingTimes.keys().next().value);
          missingTimes.set(key,Date.now()+15000);
        }
      }
    }catch{}finally{
      db?.close();
      readingTimes=false;
      if(config.seconds&&api.chat()!==chat)scheduleClocks();
    }
  }
  function scheduleClocks(){
    if(!clockFrame&&!document.hidden)clockFrame=requestAnimationFrame(()=>{clockFrame=0;messages(false)});
  }
  function rememberTime(key,time){
    if(times.size>=5000)times.delete(times.keys().next().value);
    times.set(key,time);
    missingTimes.delete(key);
    scheduleClocks();
  }
  function messages(reset){
    if(config.seconds||reset){
      const ids=new Set(),chat=api.chat();
      for(const clock of document.querySelectorAll('.history .meta :is(time,.text,[datetime]),.history [data-ym-clock]')){
        if(!/^\d{1,2}:\d\d(:\d\d)?$/.test(clock.textContent.trim()))continue;
        const item=clock.closest('.item');
        const parent=clock.closest('[data-message-id],[data-mid]')||item?.querySelector('[data-message-id],[data-mid]');
        const mid=parent?.dataset.messageId||parent?.dataset.mid||item?.dataset.windowChatKey?.match(/\d{10,20}/)?.[0]||item?.dataset.id||item?.dataset.key||item?.id.match(/\d{10,20}/)?.[0];
        const stamp=clock.getAttribute('datetime')||clock.closest('[data-timestamp]')?.dataset.timestamp||times.get(chat+'/'+mid);
        if(!stamp&&config.seconds&&/^\d{1,20}$/.test(mid)&&!(missingTimes.get(chat+'/'+mid)>Date.now()))ids.add(mid);
        const date=new Date(/^\d+$/.test(stamp)?Number(stamp)*(stamp<1e12?1000:1):stamp);
        const precise=clock.closest('[title]')?.title.match(/\b(\d{1,2}:\d{2}:\d{2})\b/)?.[1];
        const label=config.seconds&&(precise||(Number.isFinite(date.getTime())?clockFormat.format(date):null));
        attr(clock,'clock',label||null);replace(clock,label);
      }
      if(ids.size)loadTimes(chat,ids);
    }
    if(config.numbers||reset){
      for(const el of document.querySelectorAll('.counter,.views,.subscribers,[data-count],[data-ym-number]')){
        const raw=el.dataset.count||el.getAttribute('title')||el.getAttribute('aria-label')||el.textContent;
        const n=raw.replace(/\s/g,'');
        const text=config.numbers&&/^\d{4,20}$/.test(n)&&/^[\d\s.,+кКkKмМmM]+$/.test(el.textContent)?numberFormat.format(BigInt(n)):null;
        replace(el,text);attr(el,'number',text);
      }
    }
    if(config.pencil||reset){
      for(const el of document.querySelectorAll('.history .meta,.history .meta span,.history .meta div')){
        if(!el.hasAttribute('data-ym-edited')&&!/^(ред\.?|изменено|edited)$/i.test(el.textContent.trim()))continue;
        const editable=config.pencil&&/^(ред\.?|изменено|edited|✎)$/i.test(el.textContent.trim());
        attr(el,'edited',editable);replace(el,editable?'✎':null);
      }
    }
    if(config.online||reset){
      for(const el of document.querySelectorAll('.avatarWrapper,.avatar,[data-ym-online]')){
        const row=el.closest('.cell,.chatItem,header,.profileHeader,[data-online]');
        const online=row&&(row.dataset.online==='true'||row.querySelector('.online,[data-online="true"],[aria-label="В сети"]')||/^(в сети|онлайн|online)$/i.test(row.querySelector('.status,.subtitle')?.textContent.trim()));
        attr(el,'online',!!(config.online&&online&&!el.closest('.avatarWrapper .avatar')));
      }
    }
  }
  let reset=false;
  function sync(){
    if(!api||document.hidden)return;
    const html=document.documentElement;
    if(!html)return;
    if(html.hasAttribute('data-ym-seconds')!==!!config.seconds)html.toggleAttribute('data-ym-seconds',!!config.seconds);
    const theme=config.theme;
    const black=theme==='amoled'&&[q('#aside-header-title'),q('#main-header-title'),q('#app'),document.body||html].some(el=>{
      if(!el)return false;
      const style=getComputedStyle(el);
      const rgb=style.color.trim();
      return /^#(?:[a-f][0-9a-f]){3}/i.test(rgb)||/^rgb/.test(rgb)&&Number(rgb.match(/\d+/g)?.[1])>145;
    });
    attr(html,'theme',black?'amoled':theme==='material'?'material':null);
    const flags=['stories','recommend','counts','voice','phone'].filter(k=>config[k]).join(' ');
    attr(html,'desktop',flags);
    const style=html.style;
    const set=(key,v)=>{if(style.getPropertyValue(key)!==v)style.setProperty(key,v)};
    set('--ym-sticker-radius',radius(config.form));
    set('--ym-sticker-scale',String(config.size/100));
    attr(html,'stickers',config.form!=='default'||config.size!==100);
    navigation(reset);messages(reset);
    reset=false;
    loadWall().catch(report);
  }
  function start(bridge){
    api=bridge;
    const configure=value=>{
      reset=true;
      config={...defaults,...value};
      if(!config.seconds){times.clear();missingTimes.clear()}
      sync();
    };
    chrome.storage.local.get('ymDesktop').then(r=>configure(r.ymDesktop)).catch(report);
    chrome.storage.onChanged.addListener((changes,area)=>{
      if(area!=='local')return;
      if(changes.ymDesktop)configure(changes.ymDesktop.newValue);
      const revision=changes.wallRevision?.newValue;
      if(revision){
        wallRevision++;
        if(!revision.owner||sharedWall?.owner===revision.owner)sharedWall=null;
        if(!revision.owner||revision.chat==='all')recentWalls.clear();
        else recentWalls.delete(revision.owner+'/'+revision.chat);
        if(!revision.owner||(revision.owner===api.owner()&&(revision.chat==='all'||revision.chat===api.chat())))loadWall(true);
      }
    });
    document.addEventListener('ym-message-time',event=>{
      try{
        if(!config.seconds||typeof event.detail!=='string'||event.detail.length>96)return;
        const [key,time]=JSON.parse(event.detail);
        if(!/^-?\d+\/\d+$/.test(key)||!Number.isSafeInteger(time))return;
        rememberTime(key,time);
      }catch{}
    });
    let hold;
    const cancel=()=>clearTimeout(hold);
    document.addEventListener('pointerdown',e=>{
      cancel();
      if(!e.isTrusted||e.button!==0||!validChat()||!e.target.closest('#main-header-title,main header .titleWrapper'))return;
      const chat=api.chat(),target=e.target;
      hold=setTimeout(()=>{
        if(chat!==api.chat()||!target.isConnected)return;
        api.open();reloadEditor?.();
        const block=e=>{if(target.contains(e.target)){e.stopImmediatePropagation();e.preventDefault()}};
        window.addEventListener('click',block,true);
        setTimeout(()=>window.removeEventListener('click',block,true),1200);
      },550);
    },true);
    for(const ev of ['pointerup','pointercancel','scroll'])document.addEventListener(ev,cancel,true);
    const themeChanges=new MutationObserver(()=>{if(config.theme==='amoled')sync()});
    const observeTheme=()=>{
      for(const root of [document.documentElement,document.body,q('#app')])if(root)
        themeChanges.observe(root,{attributes:true,attributeFilter:['class','data-theme','data-mode']});
    };
    observeTheme();
    document.addEventListener('DOMContentLoaded',observeTheme,{once:true});
    window.addEventListener('resize',()=>{if(config.center)headings()});
    window.addEventListener('popstate',sync);
    function suspend(){cancel();sharedWall=null;recentWalls.clear();releaseWall();cancelAnimationFrame(clockFrame);clockFrame=0}
    window.addEventListener('pagehide',suspend);
    window.addEventListener('pageshow',sync);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else sync()});
  }
  globalThis.ymDesktop={start,bind,sync,syncSettingsLinks(){if(config.sferum||config.invite)settingsLinks()},syncWall:()=>loadWall().catch(report),limit:()=>config.limit,close(){reloadEditor=null}};
})();
