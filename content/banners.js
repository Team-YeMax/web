globalThis.syncYeMaxBanners = (() => {
  const views = new Map();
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
  function mount(header,avatar,id) {
    const image = new Image();
    image.className = 'ym-banner';
    image.alt = '';
    image.setAttribute('aria-hidden','true');
    image.decoding = 'async';
    let visible = false, disposed = false, loading = false, next = 0, timer, url;
    let frame = 0;
    function scheduleLayout() {
      if (!frame && image.isConnected) frame = requestAnimationFrame(() => {
        frame = 0;
        if (!disposed && image.isConnected) layout();
      });
    }
    function layout() {
      const area = header.getBoundingClientRect();
      const face = avatar.getBoundingClientRect();
      const bottom = face.bottom - area.top - header.clientTop + header.scrollTop;
      image.hidden = !face.height || bottom <= 0;
      image.style.height = Math.max(0,bottom) + 'px';
      image.style.setProperty('--fade', Math.max(0,bottom-face.height/2) + 'px');
    }
    function hide() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      image.remove();
      image.removeAttribute('src');
      header.classList.remove('ym-banner-static','ym-banner-host');
    }
    function refresh() {
      clearTimeout(timer);
      if (disposed) return;
      if (!header.isConnected || !visible || document.hidden) return hide();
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
    image.onerror = () => { if (!disposed && image.hasAttribute('src')) { url = null; hide(); } };
    const identity = () => [header.querySelector('.titleWrapper .name')?.textContent,
      avatar.getAttribute('src'), avatar.querySelector('img')?.getAttribute('src')].join('|');
    const initial = identity();
    const changes = new MutationObserver(() => {
      if (!disposed && (!header.contains(avatar) || identity() !== initial)) {
        release(header);
      }
    });
    changes.observe(header,{subtree:true,characterData:true,childList:true,attributes:true,attributeFilter:['src']});
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(header);
    const resize = new ResizeObserver(scheduleLayout);
    resize.observe(header);
    resize.observe(avatar);
    document.addEventListener('visibilitychange',refresh);
    header.addEventListener('scroll',scheduleLayout);
    return {avatar,id,dispose() {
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
  return profiles => {
    for (const header of views.keys()) {
      if (!profiles.has(header)) release(header);
    }
    for (const [header,id] of profiles) {
      const avatar = header?.querySelector('.avatarImage,.avatar,.avatarWrapper,img[src*="i.oneme.ru/i?"]');
      if (!avatar || !header.isConnected || !/^[1-9]\d{0,19}$/.test(id)) {
        release(header);
        continue;
      }
      const old = views.get(header);
      if (old?.id === id && old.avatar === avatar) continue;
      release(header);
      if (!views.size) detached.observe(document,{subtree:true,childList:true});
      views.set(header,mount(header,avatar,id));
    }
  };
})();
