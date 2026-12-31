(()=>{
  const defaults={limit:10000,form:'default',size:100,heading:'default',theme:'default'};
  let config={...defaults},api,version=0,current='',wall,layer,reloadEditor;
  const times=new Map();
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
  async function save(key,value){
    await chrome.storage.local.set({ymDesktop:{...config,[key]:value}});
  }
  function picture(chat,value,owner=api.owner()){
    if(!owner)throw Error('Войдите в MAX');
    return send({type:'ym-wall',owner,chat,value});
  }
  async function image(file,icon=false){
    if(!file?.type.startsWith('image/')||file.size>32*1024*1024)throw Error('Выберите изображение до 32 МБ');
    const bitmap=await createImageBitmap(file);
    try{
      const canvas=document.createElement('canvas'),side=icon?96:4096;
      const scale=side/Math.max(bitmap.width,bitmap.height);
      canvas.width=icon?side:Math.max(1,Math.round(bitmap.width*Math.min(1,scale)));
      canvas.height=icon?side:Math.max(1,Math.round(bitmap.height*Math.min(1,scale)));
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
      return canvas.toDataURL(icon?'image/png':'image/webp',.94);
    }finally{bitmap.close()}
  }
  function paint(el,settings){
    const blur=settings.blur*.32;
    el.style.backgroundImage='url("'+settings.url+'")';
    el.style.filter='blur('+blur+'px) brightness('+(100-settings.dim)+'%)';
    el.style.inset=-Math.ceil(blur*2)+'px';
  }
  function mountWall(){
    const history=validChat()&&q('.history');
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
  async function loadWall(force=false){
    const chat=api.chat(),owner=validChat()?api.owner():'',key=owner+'/'+chat;
    if(!force&&current===key){mountWall();return}
    const token=++version;
    if(current&&owner!==current.split('/')[0])times.clear();
    current=key;wall=null;mountWall();
    if(!owner||!validChat())return;
    const value=await picture(chat,undefined,owner)||await picture('all',undefined,owner);
    if(token===version&&owner===api.owner()&&chat===api.chat()){wall=value;mountWall()}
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
      const inherited=!saved&&key!=='all'?await picture('all',undefined,owner):null;
      if(token!==revision||!page.isConnected)return;
      const draft={blur:0,dim:0,...(saved||inherited)};
      const sample=node(body,'div','ym-preview');
      const bg=node(sample,'div','ym-paper');
      node(sample,'span','','Привет!');
      node(sample,'span','','Как дела?');
      const draw=()=>{if(draft.url)paint(bg,draft)};
      picker(body,'Выбрать изображение',async f=>{draft.url=await image(f);draw()});
      slider(body,'Размытие',draft.blur,0,100,1,v=>{draft.blur=v;draw()});
      slider(body,'Затемнение',draft.dim,0,100,1,v=>{draft.dim=v;draw()});
      async function commit(value){
        if(owner!==api.owner()||(key!=='all'&&chat!==api.chat()))throw Error('Чат изменился. Откройте настройки снова');
        await picture(key,value,owner);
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
    options(nav,{center:'Заголовок по центру',hideAll:'Скрыть папку «Всё»',stories:'Скрыть истории',recommend:'Скрыть рекомендации каналов',counts:'Скрыть счётчики панели',digital:'Перенести цифровой ID в настройки',sferum:'Скрыть «Войти в Сферум»',invite:'Скрыть «Пригласить друзей»'});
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
    if(text)labels.set(t,{original,shown});else labels.delete(t);
  }
  function navigation(){
    const items=document.querySelectorAll('.folders .item:not([data-yemenyu-hidden-folder])');
    for(const item of items)attr(item,'hide-all',config.hideAll&&items.length>1&&/^(все|всё|all)$/i.test(api.folder(item).trim()));
    for(const title of document.querySelectorAll('.chatsHeader .title,.chatListHeader .title,.chatsTab header .title,aside header h1,aside header .title,.chatsTab h1,.chatsTab .header .title,.chats header h1,.chatList header .title,[data-testid="chats-title"],[data-ym-heading]')){
      const native=/^(чаты|chats)$/i.test(title.textContent.trim());
      if(!native&&![...title.childNodes].some(n=>labels.get(n)?.shown&&labels.get(n).shown===n.data)){
        title.removeAttribute('data-ym-heading');continue;
      }
      attr(title,'heading',config.center?'center':'start');
      replace(title,config.heading==='name'?api.name():config.heading==='brand'?'YeMax':null);
    }
    const profile='.settingsTab :is(.cell,.profileHeader,[data-testid="profile"]):has(.avatar,.avatarWrapper,.avatarImage)';
    for(const cell of document.querySelectorAll('.settingsTab .cell,.settingsTab [role="button"],.settingsTab a')){
      const text=cell.textContent.trim();
      attr(cell,'hide-setting',config.sferum&&/^Войти в Сферум/i.test(text)||config.invite&&/^Пригласить друзей/i.test(text));
    }
    for(const el of document.querySelectorAll('.settingsTab .cell .content *, .settingsTab .profileHeader *, [data-ym-phone-hidden]')){
      if(!el.children.length)attr(el,'phone-hidden',config.phone&&/^\+?[\d ()-]{10,25}$/.test(el.textContent.trim()));
    }
    const own=/^\/:settings\/profile/.test(location.pathname);
    for(const cell of document.querySelectorAll('main .cell,.settingsTab .cell,aside .cell,[role="dialog"] .cell')){
      const user=cell.closest('[data-user-id]')?.dataset.userId;
      const isMine=user?user===api.owner():own;
      if(!cell.querySelector('input[type=tel]')&&/^(номер телефона|phone number)/i.test(cell.textContent.trim()))
        attr(cell,'phone-hidden',!!(config.phone&&isMine));
    }
    for(const field of document.querySelectorAll('main input[type=tel]'))attr(field,'phone-hidden',config.phone&&own);
    const source=config.digital&&[...document.querySelectorAll('nav button,.folders .item,[role=navigation] button,.chatsTab .cell')].find(el=>/^(цифровой id|digital id|цид)$/i.test((q('.title',el)||el).textContent.trim()));
    const slot=source&&q(profile),old=q('.ym-digital-link');
    if(old&&(!source||!config.digital||!slot||old.previousElementSibling!==slot))old.remove();
    for(const item of document.querySelectorAll('[data-ym-digital]'))if(item!==source)item.removeAttribute('data-ym-digital');
    if(source){
      attr(source,'digital',config.digital);
      if(slot&&config.digital){
        const link=q('.ym-digital-link')||document.createElement('button');
        if(!link.isConnected){link.className='ym-digital-link';link.textContent='Цифровой ID';slot.after(link)}
        link.onclick=()=>{const target=document.querySelector('[data-ym-digital]');target?.click()};
      }
    }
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
  function messages(){
    if(config.seconds||q('[data-ym-clock]')){
      for(const clock of document.querySelectorAll('.history .meta :is(time,.text,[datetime]),.history [data-ym-clock]')){
        if(!/^\d{1,2}:\d\d(:\d\d)?$/.test(clock.textContent.trim()))continue;
        const parent=clock.closest('[data-message-id],[data-mid]')||clock.closest('.item')?.querySelector('[data-message-id],[data-mid]');
        const mid=parent?.dataset.messageId||parent?.dataset.mid;
        const stamp=clock.getAttribute('datetime')||clock.closest('[data-timestamp]')?.dataset.timestamp||times.get(api.chat()+'/'+mid);
        const date=new Date(/^\d+$/.test(stamp)?Number(stamp)*(stamp<1e12?1000:1):stamp);
        const precise=clock.closest('[title]')?.title.match(/\b(\d{1,2}:\d{2}:\d{2})\b/)?.[1];
        const label=config.seconds&&(precise||(Number.isFinite(date.getTime())?date.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',second:'2-digit'}):null));
        attr(clock,'clock',label||null);replace(clock,label);
      }
    }
    if(config.numbers||q('[data-ym-number]')){
      for(const el of document.querySelectorAll('.counter,.views,.subscribers,[data-count],[data-ym-number]')){
        const raw=el.dataset.count||el.getAttribute('title')||el.getAttribute('aria-label')||el.textContent;
        const n=raw.replace(/\s/g,'');
        const text=config.numbers&&/^\d{4,20}$/.test(n)&&/^[\d\s.,+кКkKмМmM]+$/.test(el.textContent)?BigInt(n).toLocaleString('ru-RU'):null;
        replace(el,text);attr(el,'number',text);
      }
    }
    if(config.pencil||q('[data-ym-edited]')){
      for(const el of document.querySelectorAll('.history .meta,.history .meta span,.history .meta div')){
        if(!el.hasAttribute('data-ym-edited')&&!/^(ред\.?|изменено|edited)$/i.test(el.textContent.trim()))continue;
        attr(el,'edited',config.pencil);replace(el,config.pencil?'✎':null);
      }
    }
    if(config.online||q('[data-ym-online]')){
      for(const el of document.querySelectorAll('.avatarWrapper,.avatar,[data-ym-online]')){
        const row=el.closest('.cell,.chatItem,header,.profileHeader,[data-online]');
        const online=row&&(row.dataset.online==='true'||row.querySelector('.online,[data-online="true"],[aria-label="В сети"]')||/^(в сети|онлайн|online)$/i.test(row.querySelector('.status,.subtitle')?.textContent.trim()));
        attr(el,'online',!!(config.online&&online&&!el.closest('.avatarWrapper .avatar')));
      }
    }
  }
  function sync(){
    if(!api||document.hidden)return;
    const html=document.documentElement;
    if(!html)return;
    if(html.hasAttribute('data-ym-seconds')!==!!config.seconds)html.toggleAttribute('data-ym-seconds',!!config.seconds);
    const theme=config.theme;
    const rgb=config.theme==='amoled'&&getComputedStyle(document.body||html).color.match(/\d+/g);
    const black=theme==='amoled'&&Number(rgb?.[1])>145;
    attr(html,'theme',black?'amoled':theme==='material'?'material':null);
    const flags=['stories','recommend','counts','voice','digital','phone'].filter(k=>config[k]).join(' ');
    attr(html,'desktop',flags);
    const style=html.style;
    const set=(key,v)=>{if(style.getPropertyValue(key)!==v)style.setProperty(key,v)};
    set('--ym-sticker-radius',radius(config.form));
    set('--ym-sticker-scale',String(config.size/100));
    attr(html,'stickers',config.form!=='default'||config.size!==100);
    navigation();messages();
    loadWall().catch(report);
  }
  function start(bridge){
    api=bridge;
    const configure=value=>{
      config={...defaults,...value};
      if(!config.seconds)times.clear();
      sync();
    };
    chrome.storage.local.get('ymDesktop').then(r=>configure(r.ymDesktop));
    chrome.storage.onChanged.addListener((changes,area)=>{
      if(area!=='local')return;
      if(changes.ymDesktop)configure(changes.ymDesktop.newValue);
      if(changes.wallRevision)loadWall(true).catch(report);
    });
    document.addEventListener('ym-message-time',event=>{
      try{
        const [key,time]=JSON.parse(event.detail);
        if(!/^-?\d+\/\d+$/.test(key)||!Number.isSafeInteger(time))return;
        if(times.size>=5000)times.delete(times.keys().next().value);
        times.set(key,time);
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
    window.addEventListener('popstate',sync);
    document.addEventListener('visibilitychange',()=>{cancel();sync()});
  }
  globalThis.ymDesktop={start,bind,sync,limit:()=>config.limit,close(){reloadEditor=null}};
})();
