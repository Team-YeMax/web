(() => {
  let connection;
  function database() {
    if (!connection) {
      connection = new Promise((resolve, reject) => {
        const request = indexedDB.open('yemax-archive', 1);
        request.onupgradeneeded = () => {
          const store = request.result.createObjectStore('messages', { keyPath: ['owner', 'chat', 'mid'] });
          store.createIndex('byChat', ['owner', 'chat', 'time']);
          store.createIndex('byOwner', ['owner', 'deletedAt']);
        };
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          db.onversionchange = () => {
            db.close();
            connection = null;
          };
          db.onclose = () => {
            connection = null;
          };
          resolve(db);
        };
      }).catch((error) => {
        connection = null;
        throw error;
      });
    }
    return connection;
  }

  async function run({ action, owner, chat, record, offset, limit }) {
    if (!/^\d{1,20}$/.test(owner)) throw new Error('Missing account');
    if (['put', 'chat'].includes(action) && !/^-?\d{1,20}$/.test(chat)) throw new Error('Invalid chat');
    const write = action === 'put' || action === 'clear' || action === 'trim';
    const db = await database();
    let trimmed = false;
    const result = await new Promise((resolve, reject) => {
      const tx = db.transaction('messages', write ? 'readwrite' : 'readonly');
      const store = tx.objectStore('messages');
      const index = store.index('byOwner');
      const range = IDBKeyRange.bound([owner, 0], [owner, Number.MAX_SAFE_INTEGER]);
      let value;
      tx.oncomplete = () => resolve(value);
      tx.onabort = () => reject(tx.error);
      if (action === 'put' || action === 'trim') {
        if (action === 'put') {
          const entry = { ...record, owner, chat };
          if (entry.edited) {
            entry.sentAt = entry.time;
            delete entry.time;
          }
          store.put(entry);
        }
        const cap = Math.max(3000, Math.min(10000, Math.round(Number(limit)) || 10000));
        index.count(range).onsuccess = event => {
          let excess = event.target.result - cap;
          if (excess <= 0) return;
          trimmed = true;
          index.openCursor(range).onsuccess = e => {
            const cursor = e.target.result;
            if (!cursor) return;
            cursor.delete();
            if (--excess > 0) cursor.continue();
          };
        };
      } else if (action === 'count') {
        index.count(range).onsuccess = (event) => {
          value = event.target.result;
        };
      } else if (action === 'clear') {
        store.delete(IDBKeyRange.bound([owner], [owner, []]));
      } else if (action === 'chat') {
        const query = IDBKeyRange.bound([owner, chat, 0], [owner, chat, Number.MAX_SAFE_INTEGER]);
        store.index('byChat').getAll(query).onsuccess = (event) => {
          value = event.target.result.filter(row=>!row.edited);
        };
      } else if (action === 'page') {
        value = [];
        index.openCursor(range, 'prev').onsuccess = (event) => {
          const cursor = event.target.result;
          if (!cursor) return;
          if (offset > 0) {
            cursor.advance(offset);
            offset = 0;
            return;
          }
          value.push(cursor.value);
          if (value.length < 50) cursor.continue();
        };
      }
    });
    if (write) {
      const archiveRevision = { owner, id: crypto.randomUUID() };
      if (action === 'put' && !trimmed) {
        archiveRevision.chat = chat;
        archiveRevision.edited = !!record.edited;
      }
      await chrome.storage.local.set({ archiveRevision });
    }
    return result;
  }

  chrome.runtime.onMessage.addListener((message, sender, reply) => {
    if (message?.type !== 'yemax:archive' || !sender.url?.startsWith('https://web.max.ru/')) return false;
    run(message).then(
      (value) => reply({ ok: true, value }),
      () => reply({ ok: false })
    );
    return true;
  });
})();
