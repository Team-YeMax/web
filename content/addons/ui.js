(()=>{
  let panel, status, popup, observer, state={items:[],enabled:false};
  async function rpc(op,params={}){
    let result;
    for(let i=0;i<3;i++){
      try{
        result=await chrome.runtime.sendMessage({type:'yemax:addon',op,...params});
        break;
      }catch(error){
        if(!error.message.includes('Receiving end does not exist')||i===2)break;
        await new Promise(resolve=>setTimeout(resolve,300*(i+1)));
      }
    }
    if(!result||result.error)globalThis.yeLog?.('Ошибка плагинов: '+op);
    else if(op!=='list'&&op!=='images')globalThis.yeLog?.('Плагины: '+op);
    if(!result)throw Error('Нет связи с YeMax. Обновите страницу MAX.');
    if(result.error)throw Error(result.error);
    return result.value;
  }
  function el(parent,tag,text){
    const node=document.createElement(tag);
    if(text!=null)node.textContent=text;
    parent.append(node);
    return node;
  }
  function report(e){if(status){status.textContent=e.message; if(!state.items.length&&!state.enabled)panel.querySelector('input').disabled=true}}
  function button(parent,text,action){
    const b=el(parent,'button',text);
    b.type='button';
    b.onclick=async e=>{
      if(!e.isTrusted||b.disabled)return;
      b.disabled=true;
      try{await action()}catch(error){report(error)}finally{b.disabled=false}
    };
    return b;
  }
  function toggle(parent,title,value,save){
    const line=el(parent,'label');line.className='row';
    el(line,'span',title).className='row-title';
    const toggle=el(line,'span');toggle.className='toggle';
    const input=el(toggle,'input');input.setAttribute('role','switch');
    el(toggle,'span').className='handle';
    input.type='checkbox';input.checked=value;
    input.onchange=()=>save(input.checked).catch(e=>{input.checked=value;report(e)});
  }
  const styles=':host{display:block;color:inherit;font:inherit;overflow-wrap:anywhere}button{font:inherit;border:none;border-radius:12px;cursor:pointer}button:hover{background:#478ff526}small{display:block;opacity:.76;margin:6px 0}';
  function info(parent,m){
    el(parent,'small',m.id+' · '+m.version);
    el(parent,'div',m.description);
    for(const c of m.commands)el(parent,'small','/'+c.name+' — '+c.description);
    el(parent,'small','Разрешения • '+(m.permissions.join(', ')||'нет'));
    if(m.permissions.includes('internet'))el(parent,'strong','Плагин может отправлять аргументы команд, настройки и свои данные в интернет.');
  }
  function gallery(parent,urls){
    for(const url of urls){
      const img=el(parent,'img');
      img.src=url;img.alt='Изображение плагина';
      img.onclick=()=>img.style.width=img.style.width?'':'100%';
    }
  }
  function itemUI(root,{manifest:m,settings,enabled}){
    const id=m.id,d=el(root,'details');
    d.dataset.id=id;
    el(d,'summary',m.name+(enabled?' • включён':''));
    toggle(d,'Включить',enabled,value=>rpc('toggle',{id,value}));
    info(d,m);
    if(m.avatar||m.screenshots.length)button(d,'Изображения',async()=>{
      const urls=await rpc('images',{id});
      const box=d.querySelector('aside')||el(d,'aside');
      box.replaceChildren();gallery(box,urls);
    });
    for(const s of m.settings){
      const save=value=>rpc('setting',{id,key:s.key,value});
      if(s.type==='switch'){toggle(d,s.title,settings[s.key],save);continue}
      const label=el(d,'label',s.title);
      const input=el(label,s.type==='select'?'select':'input');
      if(s.type==='select'){
        s.items.forEach((v,i)=>el(input,'option',v).value=i);
      }else input.maxLength=512;
      input.value=settings[s.key];
      input.onchange=()=>save(s.type==='select'?input.selectedIndex:input.value).catch(report);
    }
    if(enabled&&state.enabled){
      const test=el(d,'details');
      el(test,'summary','Проверить команду');
      const select=el(test,'select');
      for(const c of m.commands)el(select,'option','/'+c.name).value=c.name;
      const args=el(test,'input');args.placeholder='Аргументы';args.maxLength=4096;
      const out=el(test,'pre');
      button(test,'Выполнить',async()=>{
        out.textContent='…';
        try{out.textContent=await rpc('run',{id,command:select.value,args:args.value})}
        catch(e){out.textContent=e.message}
      });
    }
    button(d,'Удалить',()=>confirm('Удалить «'+m.name+'» и его данные?')&&rpc('remove',{id})).style.color='#ed5252';
  }
  function draw(){
    if(!panel)return;
    const opened=new Set([...panel.querySelectorAll('details[open]')].map(d=>d.dataset.id));
    panel.replaceChildren();

    const root=el(panel,'div');root.className='ym-addons';
    toggle(root,'Включить плагины',state.enabled,value=>rpc('master',{value}));

    const input=el(root,'input');input.type='file';input.accept='.yeaddon';input.hidden=true;
    const add=button(root,'',()=>input.click());
    add.className='row link-row';
    el(add,'span','Добавить плагин').className='row-title';
    el(add,'small','.yeaddon');
    status=el(root,'div');status.className='ym-addon-error';
    const preview=el(root,'div');
    input.onchange=async()=>{
      const f=input.files[0];input.value='';
      if(!f)return;
      preview.replaceChildren();status.textContent='';
      try{
        if(!/\.yeaddon$/i.test(f.name)||f.size>8388608)throw Error('Выберите .yeaddon до 8 МБ');
        const file=await new Promise((ok,no)=>{
          const reader=new FileReader();
          reader.onerror=()=>no(reader.error);reader.onload=()=>ok(reader.result.split(',')[1]);reader.readAsDataURL(f);
        });
        const {manifest,images}=await rpc('preview',{file});
        preview.replaceChildren();
        el(preview,'h3',manifest.name);info(preview,manifest);gallery(preview,images);
        button(preview,'Установить',()=>rpc('install',{file}));
        button(preview,'Отмена',()=>preview.replaceChildren());
      }catch(e){report(e)}
    };
    for(const item of state.items)itemUI(root,item);
    for(const d of root.querySelectorAll('details[data-id]'))d.open=opened.has(d.dataset.id);
  }
  const composer=globalThis.yeComposer;
  const active=()=>state.enabled&&state.items.some(p=>p.enabled);
  function commands(text,exact=false){
    const match=/^\/(\w*)(?:\s([\s\S]*))?$/.exec(text);
    if(!match||!active())return [];
    const [,prefix,args]=match,rows=[];
    for(const p of state.items)if(p.enabled)for(const c of p.manifest.commands){
      if(exact||args!==undefined?c.name===prefix:c.name.startsWith(prefix)){
        rows.push({id:p.manifest.id,command:c.name,args:args||'',name:p.manifest.name,description:c.description});
      }
    }
    return rows;
  }
  let menu,anchor,resize;
  function hide(){
    popup?.remove();popup=menu=anchor=null;
    observer?.disconnect();resize?.disconnect();
    observer=resize=null;
  }
  async function refresh(){state=await rpc('list');hide();draw()}
  globalThis.yeAddons={
    active,match:text=>commands(text,true)[0],
    run:({id,command,args})=>{hide();return rpc('run',{id,command,args})},
    error:(node,message)=>show(node,message),
    bind(host){panel=host;draw();refresh().catch(report)},
    close(){panel=status=null;hide()}
  };
  chrome.storage.onChanged.addListener((changes,area)=>{
    if(area==='local'&&(changes.pluginsEnabled||changes.addonRevision))refresh().catch(report);
  });
  refresh().catch(report);
  function composerBar(node){
    const send=composer.findSend(node);
    const input=node.closest('.input')||node.parentElement;
    if(send)for(let p=input;p&&!p.matches('main,body');p=p.parentElement){
      if(p.contains(send)&&p.getBoundingClientRect().height<240)return p;
    }
    return input;
  }
  function show(node,error){
    const draft=composer.read(node),route=location.href;
    if(!active()||!/^\/\w*(?:\s[\s\S]*)?$/.test(draft))return hide();
    const rows=commands(draft);
    const bar=composerBar(node);
    if(!popup||anchor!==bar){
      hide();anchor=bar;
      const box=popup=document.createElement('div');
      box.style.cssText='position:fixed;z-index:2147483646;overflow:hidden;border-radius:18px 18px 12px 12px;box-shadow:0 -3px 14px #0001';
      const root=box.attachShadow({mode:'closed'});
      const dark=parseInt(getComputedStyle(node).color.split('(')[1])>145;
      el(root,'style',styles+'section{background:'+(dark?'#20232a;color:#fff':'#fff;color:#161719')+';padding:10px 0 6px;animation:open .18s ease-out}section:before{content:"";display:block;width:32px;height:4px;border-radius:4px;background:#8888;margin:0 auto 8px}article{overflow:auto;max-height:min(36vh,320px);overscroll-behavior:contain}button{display:flex;align-items:center;gap:12px;width:100%;padding:11px 16px;text-align:left;background:none;color:inherit;margin:0;border-radius:0;font-size:15px}strong{font-weight:500;color:#1683fa}span{flex:1;min-width:0;font-size:14px}small{font-size:12px;color:inherit;opacity:.55;margin:0}p{margin:0;padding:19px 16px;font-size:14px}@keyframes open{from{transform:translateY(100%)}}@media(prefers-reduced-motion:reduce){section{animation:none}}');
      menu=el(el(root,'section'),'article');
      menu.onmousedown=e=>e.preventDefault();
      function align(){
        const r=bar.getBoundingClientRect();
        box.style.left=r.left+'px';box.style.width=r.width+'px';
        box.style.bottom=(innerHeight-r.top+2)+'px';
      }
      align();document.body.append(box);
      resize=new ResizeObserver(align);resize.observe(bar);
      observer=new MutationObserver(()=>{if(!node.isConnected||!bar.isConnected||!box.isConnected||location.href!==route)hide()});
      observer.observe(document.body,{childList:true,subtree:true});
    }
    menu.replaceChildren();
    if(error||!rows.length)el(menu,'p',error||'Команды не найдены');
    for(const row of rows.slice(0,32)){
      const b=button(menu,'',()=>{
        if(node.isConnected&&location.href===route&&composer.read(node)===draft)return composer.submit(node,row);
      });
      el(b,'strong','/'+row.command);
      el(b,'span',row.description);
      el(b,'small',row.name);
    }
  }
  for(const name of ['focusin','input'])document.addEventListener(name,e=>{
    if(!active()||popup===e.target)return;
    const node=composer.findEditor();
    if(node?.contains(e.target))show(node);else hide();
  },true);
  document.addEventListener('pointerdown',e=>{if(popup&&popup!==e.target)hide()},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()},true);
  window.addEventListener('resize',hide);
  window.addEventListener('pagehide',hide);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
})();