globalThis.syncYeMaxBanners = (() => {
  const views = new Map();
  const recent = new Map();
  function remember(id,entry){
    recent.delete(id);
    recent.set(id,entry);
    let bytes=0,images=0;
    for(const [key,value] of [...recent].reverse()){
      bytes+=value.url?.length||0;
      if(value.image&&++images>3)delete value.image;
      if(bytes>16*1024*1024||value.expires<=Date.now())recent.delete(key);
    }
    while(recent.size>24)recent.delete(recent.keys().next().value);
  }
  window.addEventListener('pagehide',()=>recent.clear());
  let stopped = false;
  function stop(){
    stopped = true;
    recent.clear();
    for(const header of views.keys())release(header);
  }
  const pending=new Map();
  function requestBanner(id,refresh){
    const key=(refresh?'refresh:':'')+id;
    if(!pending.has(key)){
      pending.set(key,fetchBanner(id,refresh).then(result=>{
        if(!stopped&&(result?.url||[404,422].includes(result?.status))){
          const next=result.stale?0:Date.now()+Math.max(1000,result.refreshAfter||60000);
          const entry={url:result.url,expires:result.expires||next,next};
          if(result.url){
            const preload=new Image();
            preload.decoding='sync';
            preload.src=result.url;
            preload.decode?.().catch(()=>{});
            entry.image=preload;
          }
          remember(id,entry);
        }
        return result;
      }).finally(()=>pending.delete(key)));
    }
    return pending.get(key);
  }
  globalThis.prepareYeMaxBanner=value=>{
    const id=String(value);
    if(stopped||document.hidden||!/^[1-9]\d{0,19}$/.test(id))return;
    if(recent.get(id)?.expires>Date.now())return;
    requestBanner(id,false);
  };
  async function fetchBanner(id,refresh){
    try{
      if(!globalThis.chrome?.runtime?.id)return stop();
      return await chrome.runtime.sendMessage({type:'yemax:banner',id,refresh});
    }catch(error){
      if(/extension context invalidated/i.test(error.message))return stop();
      return {error:error.message};
    }
  }
  function release(header) {
    const view = views.get(header);
    if (!view) return;
    views.delete(header);
    view.dispose();
    if (!views.size) detached.disconnect();
  }
  const detached = new MutationObserver(() => {
    for (const header of views.keys()) {
      if (!header.isConnected) release(header);
    }
  });
  function mount(header,avatar,id,rescan) {
    const cached=recent.get(id);
    const image=cached?.image&&cached.expires>Date.now()?cached.image:new Image();
    if(cached)delete cached.image;
    image.className = 'ym-banner';
    image.alt = '';
    image.setAttribute('aria-hidden','true');
    image.decoding = 'sync';
    let visible = false, disposed = false, loading = false, next = 0, timer, url, expires = 0;
    if(cached&&cached.expires>Date.now()){
      ({url,expires,next}=cached);
      remember(id,cached);
    }
    let stale = false, frame = 0, failures = 0;
    function scheduleLayout() {
      if (!disposed && !frame && image.isConnected) frame = requestAnimationFrame(() => {
        frame = 0;
        if (!disposed && image.isConnected) layout();
      });
    }
    let bar,strip,scroller;
    function clearBar(){
      if(!bar)return;
      strip.remove();
      strip.removeAttribute('src');
      bar.classList.remove('ym-banner-static','ym-banner-bar');
      resize.unobserve(bar);
      scroller.removeEventListener('scroll',scheduleLayout);
      bar=strip=scroller=null;
    }
    function bounds(area){
      let panel=area;
      for(let child=header;child.parentElement&&child!==document.body;child=child.parentElement){
        const parent=child.parentElement;
        const rect=parent.getBoundingClientRect();
        if(rect.width<area.width-1||rect.width>area.width+72)break;
        panel=rect;
        if(!bar){
          let prev=child.previousElementSibling;
          if(!prev && rect.top<area.top-36 && area.top-rect.top<=128){
            const x=rect.left+rect.width/2;
            const y=rect.top+24;
            for(let el=document.elementFromPoint?.(x,y);el&&el!==parent&&parent.contains(el);el=el.parentElement){
              if(el.contains(header))break;
              const r=el.getBoundingClientRect();
              if(Math.abs(r.width-rect.width)<12&&r.height>=36&&r.height<=96&&el.querySelector('button,[role="button"],svg')){
                prev=el;
                break;
              }
            }
          }
          const box=prev?.getBoundingClientRect();
          if(box && box.height>=36 && box.height<=96 && Math.abs(box.width-rect.width)<12 &&
            box.bottom<=area.top+2 && area.top-box.bottom<64 && prev.querySelector('button,[role="button"],svg')){
            bar=prev;
            scroller=child;
            for(let n=header.parentElement;n&&n!==parent;n=n.parentElement){
              if(/auto|scroll/.test(getComputedStyle(n).overflowY)){scroller=n;break}
            }
            scroller.addEventListener('scroll',scheduleLayout,{passive:true});
            resize.observe(bar);
            strip=image.cloneNode(false);
            strip.className='ym-banner-strip';
            if(getComputedStyle(bar).position==='static')bar.classList.add('ym-banner-static');
            bar.classList.add('ym-banner-bar');
            bar.append(strip);
          }
        }
        if(bar&&parent.contains(bar))break;
      }
      return panel;
    }
    function layout() {
      const area = header.getBoundingClientRect();
      const face = avatar.getBoundingClientRect();
      if(bar&&!bar.isConnected)clearBar();
      const panel=bounds(area);
      const box=bar?.getBoundingClientRect();
      const origin=area.top+header.clientTop-header.scrollTop;
      const top=box ? Math.min(origin,box.top-scroller.scrollTop) : Math.min(origin,Math.max(panel.top,origin-32));
      const bottom=face.bottom-top;
      image.style.top=(top-origin)+'px';
      image.style.left=(panel.left-area.left-header.clientLeft)+'px';
      image.style.width=panel.width+'px';
      if(strip){
        if(!strip.hasAttribute('src'))strip.src=url;
        strip.style.height=Math.max(0,bottom)+'px';
        strip.style.width=image.style.width;
        strip.style.left=(panel.left-box.left-bar.clientLeft)+'px';
        strip.style.top=(top-box.top-bar.clientTop)+'px';
        const edge=Math.max(box.bottom,scroller.getBoundingClientRect().top);
        strip.style.clipPath='inset('+Math.max(0,box.top-top)+'px 0 '+Math.max(0,face.bottom-edge)+'px)';
        strip.hidden=!face.height || face.bottom<box.bottom;
        bar.classList.toggle('ym-banner-bar',!strip.hidden);
        image.style.clipPath=strip.hidden?'':'inset('+Math.max(0,edge-top)+'px 0 0)';
      } else image.style.removeProperty('clip-path');
      image.hidden = !face.height || bottom <= 0;
      image.style.height = Math.max(0,bottom) + 'px';
    }
    function hide() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      clearBar();
      image.remove();
      const entry=recent.get(id);
      if(disposed&&entry?.url&&entry.url===image.getAttribute('src')&&entry.expires>Date.now()){
        image.removeAttribute('style');
        image.hidden=false;
        entry.image=image;
        remember(id,entry);
      }else image.removeAttribute('src');
      header.classList.remove('ym-banner-static','ym-banner-host');
    }
    function refresh() {
      clearTimeout(timer);
      if (disposed) return;
      if (!header.isConnected) return release(header);
      if (document.hidden) {
        stale = false;
        if (url) next = 0;
        url = null;
        return hide();
      }
      if (!visible) return hide();
      if (url && Date.now() >= expires) { url = null; hide(); }
      if (url && !image.isConnected) {
        if (getComputedStyle(header).position === 'static') header.classList.add('ym-banner-static');
        header.classList.add('ym-banner-host');
        layout();
        if(!image.hasAttribute('src'))image.src = url;
        header.append(image);
      }
      if (loading || next === Infinity) return;
      if (Date.now() < next) {
        timer = setTimeout(refresh,next-Date.now());
        return;
      }
      loading = true;
      requestBanner(id,stale).then(result => {
        if (disposed) return;
        loading = false;
        stale = !!result?.stale;
        if (document.hidden) { next = 0; stale = false; return; }
        if (!result?.url && ![404,422].includes(result?.status)) {
          if (!failures) globalThis.yeLog?.('Ошибка загрузки баннера');
          if (!failures) console.warn('[YeMax] Banner unavailable:',result?.error || result?.status || 'worker unavailable');
          next = Date.now()+Math.min(60000,3000*2**failures++);
          return refresh();
        }
        failures = 0;
        next = stale ? 0 : Date.now()+Math.max(1000,result.refreshAfter||60000);
        expires = result.expires || next;
        if (url !== result?.url) hide();
        url = result?.url;
        refresh();
      });
    }
    image.onerror = () => { if (!disposed && image.hasAttribute('src')) { recent.delete(id); url = null; hide(); } };
    const identity = () => [header.querySelector('.titleWrapper .name')?.textContent,
      avatar.getAttribute('src'), avatar.querySelector('img')?.getAttribute('src')].join('|');
    let initial = identity();
    const changes = new MutationObserver(() => {
      if (!disposed && (!header.contains(avatar) || identity() !== initial)) {
        initial=identity();
        rescan();
      } else if (!disposed && url && visible && !document.hidden && !image.isConnected) {
        refresh();
      }
    });
    changes.observe(header,{subtree:true,characterData:true,childList:true,attributes:true,attributeFilter:['src']});
    const observer = new IntersectionObserver(([entry]) => {
      if(disposed)return;
      visible = entry.isIntersecting||!!url;
      refresh();
    });
    observer.observe(header);
    const resize = new ResizeObserver(scheduleLayout);
    resize.observe(header);
    if(header.parentElement)resize.observe(header.parentElement);
    resize.observe(avatar);
    document.addEventListener('visibilitychange',refresh);
    header.addEventListener('scroll',scheduleLayout);
    if(!document.hidden&&(url||header.getClientRects().length)){
      visible=true;
      refresh();
    }
    return {avatar,id,scheduleLayout,dispose() {
      disposed = true;
      url = null;
      image.onerror = null;
      clearTimeout(timer);
      observer.disconnect();
      changes.disconnect();
      resize.disconnect();
      document.removeEventListener('visibilitychange',refresh);
      header.removeEventListener('scroll',scheduleLayout);
      hide();
    }};
  }
  return (profiles,rescan = () => {}) => {
    if(stopped)return;
    for (const header of views.keys()) {
      if (!profiles.has(header)) release(header);
    }
    for (const [header,value] of profiles) {
      const id = String(value);
      const avatar = header?.querySelector('.avatarImage,.avatar,.avatarWrapper,.avatarContainer,[data-testid="avatar"],img[src*="i.oneme.ru/i?"]');
      if (!avatar || !header.isConnected || !/^[1-9]\d{0,19}$/.test(id)) {
        release(header);
        continue;
      }
      const old = views.get(header);
      if (old?.id === id && old.avatar === avatar) { old.scheduleLayout(); continue; }
      release(header);
      if (!views.size) detached.observe(document,{subtree:true,childList:true});
      views.set(header,mount(header,avatar,id,rescan));
    }
  };
})();
