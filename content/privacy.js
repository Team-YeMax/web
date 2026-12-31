(() => {
  const sockets = new WeakSet();
  const nativeSend = WebSocket.prototype.send;
  const activity = new Map([
    ['TEXT', 'ghostTyping'],
    ['TYPING', 'ghostTyping'],
    ['STICKER', 'ghostSticker'],
    ['STICKERS', 'ghostSticker'],
    ['CHOOSING_STICKER', 'ghostSticker'],
    ['STICKER_CHOOSE', 'ghostSticker'],
    ['STICKER_CHOICE', 'ghostSticker'],
    ['AUDIO', 'ghostAudio'],
    ['VOICE', 'ghostAudio'],
    ['RECORD_AUDIO', 'ghostAudio'],
    ['AUDIO_RECORDING', 'ghostAudio'],
    ['AUDIO_MESSAGE', 'ghostAudio'],
    ['VOICE_MESSAGE', 'ghostAudio'],
    ['RECORDING_AUDIO', 'ghostAudio'],
    ['AUDIO_MSG', 'ghostAudio'],
    ['VIDEO_NOTE', 'ghostCircle'],
    ['VIDEO_MESSAGE', 'ghostCircle'],
    ['VIDEO_RECORDING', 'ghostCircle'],
    ['RECORDING_VIDEO', 'ghostCircle'],
    ['VIDEO_MSG', 'ghostCircle'],
    ['VIDEO', 'ghostCircle'],
    ['RECORD_VIDEO', 'ghostCircle'],
    ['ROUND_VIDEO', 'ghostCircle'],
    ['VIDEO_CIRCLE', 'ghostCircle'],
  ]);
  let enabled = new Set();
  const cache = new Map();
  let retained = 0;
  function forget(key) {
    const record = cache.get(key);
    if (!record) return;
    retained -= record.text.length + record.attachments.length * 40;
    cache.delete(key);
  }
  function clearCache() {
    cache.clear();
    retained = 0;
  }
  const historyRequests = new WeakMap();
  const id = (value) => (/^-?\d{1,20}$/.test(String(value)) ? String(value) : '');

  const tracking = () => enabled.has('antiDelete') || enabled.has('editHistory');
  function configure() {
    enabled = new Set((document.documentElement?.getAttribute('data-yemax-privacy') || '').split(' '));
    if (!tracking()) clearCache();
  }
  document.addEventListener('yemax:privacy', configure);
  document.addEventListener('yemax:clear-cache', clearCache);
  configure();

  function removed(chat, mid, fallback) {
    if (!chat || !mid) return;
    const key = chat + '/' + mid;
    const record = cache.get(key) || fallback;
    forget(key);
    document.dispatchEvent(
      new CustomEvent('yemax:removed', {
        detail: JSON.stringify({ chat, mid, record }),
      })
    );
  }

  const seconds=()=>document.documentElement?.hasAttribute('data-ym-seconds');
  function remember(chat, msg, live=false) {
    const mid = id(msg?.id);
    if (!chat || !mid) return;
    const key = chat + '/' + mid;
    if(seconds()&&Number.isSafeInteger(Number(msg.time))){
      document.dispatchEvent(new CustomEvent('ym-message-time',{detail:JSON.stringify([key,Number(msg.time)])}));
    }
    if(!tracking())return;
    const text = typeof msg.text === 'string' ? msg.text : '';
    const attachments = Array.isArray(msg.attaches)
      ? msg.attaches.map((a) => a?._type).filter((t) => /^[A-Z_]{1,40}$/.test(t))
      : [];
    const record = { text, attachments, sender: id(msg.sender), time: Number(msg.time) };
    if (['REMOVED', 'DELETED'].includes(msg.status) || msg.deleted === true) {
      removed(chat, mid, text ? record : null);
      return;
    }
    if (!text && !attachments.length && msg.link?.type === 'FORWARD') attachments.push('FORWARD');
    if (!text && !attachments.length) return;
    const previous = cache.get(key);
    if (live && enabled.has('editHistory') && previous && previous.text !== text &&
        (!previous.sender || !record.sender || previous.sender === record.sender)) {
      document.dispatchEvent(new CustomEvent('yemax:removed', {
        detail: JSON.stringify({chat,mid,record:previous,edited:true})
      }));
    }
    forget(key);
    cache.set(key, record);
    retained += text.length + attachments.length * 40;
    while (cache.size > 10000 || retained > 8 * 1024 * 1024) forget(cache.keys().next().value);
  }

  function receive(event) {
    if ((!tracking() && !seconds()) || typeof event.data !== 'string') return;
    if (!/"opcode"\s*:\s*(49|64|66|67|128|140|142)\b/.test(event.data)) return;
    try {
      const frame = JSON.parse(
        event.data.replace(/"(?:\\.|[^"\\])*"|(-?\d{16,})(?=\s*[,}\]])/g, (token, integer) =>
          integer ? '"' + integer + '"' : token
        )
      );
      const { opcode, payload: p, cmd, seq } = frame;
      if (!p || (cmd !== 0 && cmd !== 1)) return;
      const requests = historyRequests.get(this);
      const chat = id(p.chatId ?? p.message?.chatId ?? (opcode === 49 ? requests?.get(seq) : null));
      if (opcode === 49) requests?.delete(seq);
      if (!chat) return;
      if ([66, 140, 142].includes(opcode)) {
        if(!enabled.has('antiDelete'))return;
        const ids = Array.isArray(p.messageIds) ? p.messageIds : [p.messageId ?? p.message?.id];
        for (const mid of ids) removed(chat, id(mid));
        if (opcode === 140 && id(p.fromMessageId) && id(p.toMessageId)) {
          const start = BigInt(p.fromMessageId);
          const end = BigInt(p.toMessageId);
          for (const key of cache.keys()) {
            if (!key.startsWith(chat + '/')) continue;
            const mid = key.split('/')[1];
            if (BigInt(mid) >= start && BigInt(mid) <= end) removed(chat, mid);
          }
        }
      } else if (opcode === 49 && Array.isArray(p.messages)) {
        for (const msg of p.messages) remember(chat, msg);
      } else if ([64, 67, 128].includes(opcode)) {
        remember(chat, p.message || p, true);
      }
    } catch {}
  }

  WebSocket.prototype.send = function (data) {
    if (!sockets.has(this)) {
      if (!/^wss:\/\/(?:api|ws-api)\.(?:oneme|max)\.ru\/websocket(?:[/?]|$)/i.test(this.url)) {
        return nativeSend.apply(this, arguments);
      }
      sockets.add(this);
      historyRequests.set(this, new Map());
      this.addEventListener('message', receive, true);
    }
    if ((!enabled.size || enabled.has('')) && !seconds()) return nativeSend.apply(this, arguments);
    if (typeof data === 'string' && /"opcode"\s*:\s*(1|49|50|65)\b/.test(data)) {
      try {
        const { opcode, cmd, payload, seq } = JSON.parse(data);
        if (cmd === 0 && payload) {
          if (opcode === 50 && payload.type === 'READ_MESSAGE' && enabled.has('ghostRead')) return;
          if (opcode === 65 && enabled.has(activity.get(payload.type))) return;
          if (opcode === 1 && enabled.has('ghostOnline') && payload.interactive === true) {
            data = data.replace(/"interactive"\s*:\s*true/, '"interactive":false');
          }
          if (opcode === 49 && (tracking()||seconds())) {
            const pending = historyRequests.get(this);
            if (pending.size >= 128) pending.delete(pending.keys().next().value);
            pending.set(seq, id(payload.chatId));
          }
        }
      } catch {}
    }
    return nativeSend.call(this, data);
  };
})();
