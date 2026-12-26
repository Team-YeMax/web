globalThis.syncYeMaxBanners = (() => {
  const views = new Map();
  function mount(header,avatar,id) {
    const image = new Image();
    image.className = 'ym-banner';
    image.alt = '';
    image.setAttribute('aria-hidden','true');
    image.decoding = 'async';
    let visible = false, disposed = false, loading = false, next = 0, timer, url;
    function layout() {
      const area = header.getBoundingClientRect();
      const face = avatar.getBoundingClientRect();
      const bottom = face.bottom - area.top - header.clientTop + header.scrollTop;
      image.hidden = !face.height || bottom <= 0;
      image.style.height = Math.max(0,bottom) + 'px';
      image.style.setProperty('--fade', Math.max(0,bottom-face.height/2) + 'px');
    }
    function hide() {
      image.remove();
      image.removeAttribute('src');
      header.classList.remove('ym-banner-static','ym-banner-host');
    }
    function refresh() {
      clearTimeout(timer);
      if (disposed || !header.isConnected || !visible || document.hidden) return hide();
      if (url && !image.isConnected) {
        if (getComputedStyle(header).position === 'static') header.classList.add('ym-banner-static');
        header.classList.add('ym-banner-host');
        layout();
        image.src = url;
        header.append(image);
      }
      if (loading || next === Infinity) return;
      if (Date.now() < next) {
        timer = setTimeout(refresh,next-Date.now());
        return;
      }
      loading = true;
      chrome.runtime.sendMessage({type:'yemax:banner',id}).catch(() => ({})).then(result => {
        if (disposed) return;
        loading = false;
        next = result?.status === 422 ? Infinity : Date.now()+60000;
        if (url !== result?.url) hide();
        url = result?.url;
        refresh();
      });
    }
    image.onerror = () => { url = null; hide(); };
    const identity = () => [header.querySelector('.titleWrapper .name')?.textContent,
      avatar.getAttribute('src'), avatar.querySelector('img')?.getAttribute('src')].join('|');
    const initial = identity();
    const changes = new MutationObserver(() => {
      if (!header.contains(avatar) || identity() !== initial) {
        views.get(header)?.dispose();
        views.delete(header);
      }
    });
    changes.observe(header,{subtree:true,characterData:true,childList:true,attributes:true,attributeFilter:['src']});
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(header);
    const resize = new ResizeObserver(layout);
    resize.observe(header);
    resize.observe(avatar);
    document.addEventListener('visibilitychange',refresh);
    document.addEventListener('scroll',layout,true);
    return {avatar,id,dispose() {
      disposed = true;
      clearTimeout(timer);
      observer.disconnect();
      changes.disconnect();
      resize.disconnect();
      document.removeEventListener('visibilitychange',refresh);
      document.removeEventListener('scroll',layout,true);
      hide();
    }};
  }
  return profiles => {
    const stale = new Set(views.keys());
    for (const [header,id] of profiles) {
      const avatar = header?.querySelector('.avatarImage,.avatar,.avatarWrapper,img[src*="i.oneme.ru/i?"]');
      if (!avatar || !/^[1-9]\d{0,19}$/.test(id)) continue;
      stale.delete(header);
      const old = views.get(header);
      if (old?.id === id && old.avatar === avatar) continue;
      old?.dispose();
      views.set(header,mount(header,avatar,id));
    }
    for (const header of stale) {
      views.get(header).dispose();
      views.delete(header);
    }
  };
})();
