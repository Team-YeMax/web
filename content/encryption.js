(() => {
  const createYeMaxCipher = globalThis.createYeMaxCipher;
  delete globalThis.createYeMaxCipher;
  const storageKey = 'yeMaxEncryptionV1';
  const fallback = '@YeMaxMod';
  const parse = (text) => [...new Set(text.split(/\r?\n/).filter(Boolean))];
  const readable = (keys) =>
    keys.length > 0 && keys.every((key) => typeof key === 'string' && /^[\x20-\x7e]+$/.test(key));
  const compatible = (keys) => keys.length <= 32 && keys.every((key) => /^[!-~]{1,256}$/.test(key));
  const fields = new WeakMap();
  const locked = new Set();
  let config,
    cipher,
    editor,
    bar,
    busy = false;
  const route = () => location.pathname;
  function configure(value) {
    const keys = Array.isArray(value?.keys) ? value.keys : [fallback];
    const enabled = !!value?.enabled && readable(keys);
    if (config?.enabled === enabled && config.keys.length === keys.length &&
        keys.every((key, index) => key === config.keys[index])) return;
    config = { enabled, keys };
    cipher = config.enabled ? createYeMaxCipher(keys) : null;
    if (!cipher) locked.clear();
    syncVisibility();
  }
  const ready = chrome.storage.local.get(storageKey).then((data) => configure(data[storageKey]));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[storageKey]) configure(changes[storageKey].newValue);
  });
  globalThis.yeMaxEncryption = {
    async bind(panel) {
      const toggle = panel.querySelector('[data-encryption]');
      toggle.disabled = true;
      const field = panel.querySelector('[data-keys]').attachShadow({ mode: 'closed' });
      field.innerHTML = `
        <style>
          :host{display:block;padding:0 16px 16px;color:inherit}
          :host([hidden]){display:none}
          header{display:flex;align-items:center;justify-content:space-between;border-top:1px solid #8883;padding:10px 0 6px}
          label{font-size:15px;font-weight:500}
          button{display:grid;place-items:center;width:34px;height:32px;background:transparent;color:var(--text-secondary,#999);border:0;border-radius:50%;cursor:pointer}
          button:hover{background:#8882}
          textarea{display:block;box-sizing:border-box;resize:vertical;width:100%;min-height:66px;max-height:180px;border:none;border-radius:12px;padding:11px 12px;color:inherit;background:#8882;font:inherit;font-size:15px;line-height:22px;caret-color:var(--yemax-accent)}
          textarea.masked{-webkit-text-security:disc}
          textarea:focus,button:focus-visible{outline:2px solid var(--yemax-accent,#007aff)}
          small,p{display:block;font-size:13px;line-height:18px;color:var(--text-secondary,#aaa);margin:8px 0 0}
          p{color:color-mix(in srgb,#ee9944 55%,var(--text-primary,#fff))}p:empty{display:none}
        </style>
        <header><label for="ym-keys">Ключи шифрования</label>
          <button type="button" aria-label="Показать ключи" title="Показать ключи">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M3 3L21 21"/>
            </svg>
          </button>
        </header>
        <textarea id="ym-keys" class="masked" rows="2" disabled spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off" placeholder="По одному ключу на строку"></textarea>
        <small>Первый ключ используется для отправки, все ключи — для чтения. Каждый ключ вводите с новой строки.</small>
        <p role="status"></p>`;
      const input = field.querySelector('textarea');
      const reveal = field.querySelector('button');
      reveal.onclick = () => {
        const hidden = input.classList.toggle('masked');
        reveal.title = hidden ? 'Показать ключи' : 'Скрыть ключи';
        reveal.setAttribute('aria-label', reveal.title);
        field.querySelector('.slash').style.display = hidden ? '' : 'none';
      };
      await ready;
      toggle.disabled = false;
      toggle.checked = config.enabled;
      input.value = config.keys.join('\n');
      function update() {
        field.host.hidden = !toggle.checked;
        input.disabled = !toggle.checked;
        const keys = parse(input.value);
        field.querySelector('p').textContent = !toggle.checked
          ? ''
          : !keys.length
            ? 'Без ключа шифрование отключится при закрытии настроек.'
            : !compatible(keys)
              ? 'Для отправки укажите до 32 ключей по 1–256 печатных ASCII-символов без пробелов. Неверный список не сохранится.'
              : keys.includes(fallback)
                ? 'Ключ @YeMaxMod общедоступен. Замените его своим секретным ключом.'
                : '';
      }
      input.oninput = toggle.onchange = update;
      fields.set(panel, { toggle, input, initial: input.value, enabled: toggle.checked });
      update();
    },
    async save(panel) {
      const f = fields.get(panel);
      if (!f || (f.initial === f.input.value && f.enabled === f.toggle.checked)) return;
      const keys = parse(f.input.value);
      if (!compatible(keys) && f.initial !== f.input.value) {
        throw new Error('Invalid encryption key format');
      }
      const next = { enabled: f.toggle.checked && readable(keys), keys };
      configure(next);
      await chrome.storage.local.set({ [storageKey]: next });
    },
  };

  const editable =
    'textarea,[contenteditable="true"],[contenteditable="plaintext-only"],[contenteditable=""]';
  const container = '.input.svelte-nwz8cp';
  function findEditor() {
    if (!/^\/-?\d+\/?$/.test(route())) return null;
    const input = document.querySelector(container);
    return (
      (input?.matches(editable) ? input : input?.querySelector(editable)) ||
      document.querySelector(
        'main .input [contenteditable="true"], main [contenteditable="true"][role="textbox"], main textarea[placeholder="Сообщение"]'
      )
    );
  }
  function findAttachment(button) {
    const selector = 'button:is([aria-label*="рикреп"],[title*="рикреп"],[aria-label*="attach" i],.attach,.attachment),[data-icon="attachment"],[data-testid="attach-button"]';
    for (let root = button.parentElement; root && !root.matches('main,body'); root = root.parentElement) {
      const attach = root.querySelector(selector);
      if (!attach) continue;
      return attach;
    }
  }
  let releaseLayout;
  function mount(el) {
    releaseLayout?.();
    releaseLayout = null;
    bar?.remove();
    bar = null;
    editor = el;
    if (!el) return;
    const box = el.closest(container + ',.input');
    const host = box && !box.matches(editable) ? box : el.parentElement;
    bar = document.createElement('button');
    bar.type = 'button';
    bar.className = 'ym-lock';
    bar.dataset.chat = route();
    bar.innerHTML = '<span data-lock-icon="privacy_unlock"></span><span data-lock-icon="privacy"></span>' +
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="4" y="10" width="16" height="12" rx="3"/><path/><path d="M12 15v2"/></svg>';
    globalThis.yeIcons?.paintLock(bar);
    function refresh() {
      const active = locked.has(route());
      bar.title = active ? 'Отключить шифрование' : 'Включить шифрование';
      bar.setAttribute('aria-label', bar.title);
      bar.setAttribute('aria-pressed', String(active));
      bar
        .querySelector('path')
        .setAttribute('d', active ? 'M7 10V7a5 5 0 0 1 10 0v3' : 'M7 10V7a5 5 0 0 1 10 0');
    }
    bar.onmousedown = (e) => e.preventDefault();
    bar.onclick = (e) => {
      e.stopPropagation();
      if (busy || bar.dataset.chat !== route()) return;
      if (locked.has(route())) locked.delete(route());
      else locked.add(route());
      refresh();
      el.focus();
    };
    refresh();
    const button = bar;
    const anchor = getComputedStyle(host).position === 'static';
    if (anchor) host.classList.add('ym-lock-anchor');
    let slot = el;
    while (slot.parentElement !== host) slot = slot.parentElement;
    const start = parseFloat(getComputedStyle(slot).paddingInlineStart) || 0;
    slot.style.setProperty('--ym-start', start + 'px');
    slot.setAttribute('data-ym-inset', '');
    host.append(button);
    let attach = findAttachment(button);
    function syncColor() {
      if (!attach?.isConnected) attach = findAttachment(button);
      const icon = attach?.querySelector('[data-ym-picture],svg,.icon') || attach;
      const color = icon ? getComputedStyle(icon).color : '';
      if (button.style.color !== color) button.style.color = color;
    }
    const theme = new MutationObserver(syncColor);
    for (const root of [document.documentElement, document.body]) {
      theme.observe(root, {attributes:true, attributeFilter:['class','style','data-theme']});
    }
    function align() {
      syncColor();
      const base = host.getBoundingClientRect();
      const area = slot.getBoundingClientRect();
      const input = el.getBoundingClientRect();
      const x = area.left - base.left + host.scrollLeft - host.clientLeft + start;
      const y = input.bottom - Math.min(input.height / 2, 20) - base.top + host.scrollTop - host.clientTop;
      button.style.setProperty('--ym-left', x + 'px');
      button.style.setProperty('--ym-top', y + 'px');
    }
    align();
    const observer = new ResizeObserver(align);
    for (const node of [host, slot, el]) observer.observe(node);
    releaseLayout = () => {
      observer.disconnect();
      theme.disconnect();
      attach = null;
      if (anchor) host.classList.remove('ym-lock-anchor');
      slot.removeAttribute('data-ym-inset');
      slot.style.removeProperty('--ym-start');
    };
  }

  function read(el) {
    if (el.tagName === 'TEXTAREA') return el.value;
    const copy = el.cloneNode(true);
    for (const img of copy.querySelectorAll('img[alt]')) img.replaceWith(img.alt);
    for (const line of copy.querySelectorAll('div,p')) {
      if (line.previousSibling) line.before('\n');
    }
    for (const br of copy.querySelectorAll('br')) br.replaceWith(br.nextSibling ? '\n' : '');
    return copy.textContent.replace(/[\u200b\ufeff]/g, '');
  }
  function replaceText(el, text) {
    el.focus();
    if (el.tagName === 'TEXTAREA') el.select();
    else getSelection().selectAllChildren(el);
    if (!document.execCommand('insertText', false, text) && read(el) !== text) {
      if (el.tagName === 'TEXTAREA') el.value = text;
      else el.textContent = text;
      el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
    }
  }
  const sendSelector = 'button,[role="button"],input[type="submit"]';
  function isSend(btn) {
    if (!btn || btn === bar || btn.closest('.history,nav,aside')) return false;
    return (
      /^(отправить|send)(?:\s+(?:сообщение|message))?(?:\s*\(.*\))?$/i.test(
        (btn.getAttribute('aria-label') || btn.title || btn.textContent).trim()
      ) ||
      btn.matches('.send,.sendButton,.send-button,[data-testid="send-button"],[type="submit"]') ||
      !!btn.querySelector('use[href$="#send"],use[href$="#icon-send"]')
    );
  }
  let replay;
  function findSend(el) {
    for(let root=el.parentElement;root && !root.matches('main,body');root=root.parentElement){
      const send=[...root.querySelectorAll(sendSelector)].find(btn=>isSend(btn)&&!btn.disabled&&btn.getClientRects().length);
      if(send)return send;
    }
  }
  globalThis.yeComposer={findEditor,read,findSend,submit:(el,command)=>{
    if(el!==findEditor())return;
    return intercept(null,command);
  }};
  async function intercept(event,selection) {
    const encrypted=!!cipher && locked.has(route());
    if (replay || (!encrypted && !selection && !globalThis.yeAddons?.active())) return;
    if(event?.type==='keydown' && event.key!=='Enter')return;
    const el = findEditor();
    if (!el) return;
    let button;
    if(selection)button=findSend(el);
    else if (event.type === 'keydown') {
      if (
        !el.contains(event.target) ||
        event.key !== 'Enter' ||
        event.shiftKey ||
        event.isComposing ||
        event.altKey
      )
        return;
    } else if (event.type === 'click') {
      button = event.target.closest?.(sendSelector);
      const scope = el.closest('main') || el.closest('form') || el.closest(container)?.parentElement;
      if (!isSend(button) || !scope?.contains(button)) return;
    } else if (!event.target.contains(el)) return;
    const text = read(el);
    const command=selection||globalThis.yeAddons?.match(text);
    if(!encrypted&&!command&&!busy)return;
    if (!text.trim() && !busy) return;
    event?.preventDefault();
    event?.stopImmediatePropagation();
    if (busy || event?.repeat || (command && event && !event.isTrusted)) return;
    const chat = route(),
      current = cipher;
    const matches = () => current === cipher && chat === route() && encrypted === (!!cipher && locked.has(chat)) && el === findEditor();
    busy = true;
    bar?.setAttribute('aria-busy', 'true');
    try {
      if (encrypted && !compatible(config.keys)) {
        alert('Отправка остановлена. Проверьте формат ключей в настройках шифрования.');
        return;
      }
      let output=text;
      if(command){
        try{output=await globalThis.yeAddons.run(command)}
        catch(error){
          if(matches()&&read(el)===text)globalThis.yeAddons.error(el,error.message);
          return;
        }
        if(!matches()||read(el)!==text)return;
      }
      const packet = encrypted ? await current.seal(output) : output;
      if (!matches() || read(el) !== text) return;
      replaceText(el, packet);
      await new Promise((resolve) => setTimeout(resolve, 60));
      if (!matches() || read(el) !== packet) return;
      const options = { bubbles: true, cancelable: true, composed: true };
      if (command || (button && !button.isConnected)) button=findSend(el);
      replay = button
        ? new MouseEvent('click', options)
        : new KeyboardEvent('keydown', {
            ...options,
            key: 'Enter',
            code: 'Enter',
            keyCode: 13,
            which: 13,
            ctrlKey: event?.ctrlKey,
            metaKey: event?.metaKey,
          });
      (button || el).dispatchEvent(replay);
    } catch (error) {
      alert(
        !encrypted ? 'Не удалось отправить результат команды.' : error instanceof RangeError
          ? 'Слишком длинное сообщение. Разделите его на части.'
          : 'Не удалось зашифровать сообщение. Отправка остановлена.'
      );
    } finally {
      replay = null;
      busy = false;
      bar?.removeAttribute('aria-busy');
    }
  }
  for (const type of ['keydown', 'click', 'submit']) window.addEventListener(type, intercept, true);

  const rendered = new Map();
  let scanTimer = 0;
  const pending = new Set();
  let draining = false;
  function schedule() {
    if (scanTimer || (!cipher && !editor && !rendered.size)) return;
    scanTimer = setTimeout(scan, 100);
  }

  async function renderMessage(target, entry) {
    const { mark } = entry;
    const relevant = () =>
      target.isConnected &&
      target.data === entry.packet &&
      rendered.get(target) === entry &&
      entry.cipher === cipher;
    if (!relevant()) return;
    let plain;
    try {
      plain = await entry.cipher.open(entry.packet.trim());
    } catch {}
    if (!relevant()) return;
    if (plain !== undefined) {
      target.data = entry.display = plain;
      mark.innerHTML =
        '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="7" width="10" height="8" rx="2"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/></svg>';
      mark.title = 'Зашифровано';
    } else {
      mark.dataset.error = 'ошибка';
      mark.style.color = '#ff5757';
      mark.title = 'Не удалось расшифровать сообщение';
    }
    entry.done = true;
    attachMark(entry);
  }

  async function drainMessages() {
    if (draining) return;
    draining = true;
    try {
      for (const target of pending) {
        pending.delete(target);
        const entry = rendered.get(target);
        if (!entry) continue;
        try {
          await renderMessage(target, entry);
        } catch (error) {
          globalThis.yeLog?.('Ошибка отображения сообщения');
          console.error('[YeMax] Failed to render message', error);
        }
      }
    } finally {
      draining = false;
    }
  }

  function scan() {
    scanTimer = 0;
    if (document.hidden) return;
    const el = cipher ? findEditor() : null;
    if (el !== editor || (el && (bar.dataset.chat !== route() || !bar.isConnected))) mount(el);
    for (const [node, entry] of rendered) {
      if (
        node.isConnected &&
        entry.cipher === cipher &&
        node.data === entry.display &&
        entry.meta.isConnected
      ) {
        if (entry.done && !entry.mark.isConnected) attachMark(entry);
        continue;
      }
      if (node.data === entry.display) node.data = entry.packet;
      entry.mark.remove();
      pending.delete(node);
      rendered.delete(node);
    }
    if (!cipher) return;
    for (const meta of document.querySelectorAll('.history .meta')) {
      const bubble = meta.closest('.bubbleContent, .bubble, .item');
      if (!bubble || !bubble.textContent.includes('YM1.')) continue;
      const walker = document.createTreeWalker(bubble, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (
          rendered.has(node) ||
          !node.data.trim().startsWith('YM1.') ||
          node.parentElement.closest('.meta, .author, button')
        )
          continue;
        const target = node;
        const mark = document.createElement('span');
        mark.className = 'ym-crypto-mark';
        const entry = { cipher, meta, mark, packet: node.data, display: node.data };
        rendered.set(node, entry);
        pending.add(target);
        break;
      }
    }
    if (pending.size) void drainMessages();
  }

  function attachMark({ meta, mark }) {
    const clock = [...meta.querySelectorAll('time, .text, [datetime]')].find((node) =>
      /\b\d{1,2}:\d{2}\b/.test(node.textContent)
    );
    if (!clock) return;
    mark.setAttribute('aria-label', mark.title);
    clock.prepend(mark);
  }
  const observer = new MutationObserver(schedule);
  function syncVisibility() {
    observer.disconnect();
    if (document.hidden || !cipher) {
      clearTimeout(scanTimer);
      scanTimer = 0;
      mount(null);
      pending.clear();
      for (const [node, entry] of rendered) {
        if (node.data === entry.display) node.data = entry.packet;
        entry.mark.remove();
      }
      rendered.clear();
      return;
    }
    observer.observe(document, { subtree: true, childList: true, characterData: true });
    schedule();
  }
  document.addEventListener('visibilitychange', syncVisibility);
  window.addEventListener('popstate', schedule);
})();
