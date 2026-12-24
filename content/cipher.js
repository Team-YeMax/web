globalThis.createYeMaxCipher = function createYeMaxCipher(keys) {
  const utf8 = new TextEncoder();
  const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  const domain = utf8.encode('YeMax/shared-text/PBKDF2-SHA256/v1');
  const prefix = 'YM1.';
  const aad = utf8.encode(prefix);
  const roots = new Map();
  const legacyKeys = new Map();
  const passwords = [...keys];

  function encode(bytes) {
    return btoa(String.fromCharCode(...bytes))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/, '');
  }

  function decode(value) {
    const bytes = Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), (c) =>
      c.charCodeAt(0)
    );
    if (encode(bytes) !== value) throw new Error('Invalid encoding');
    return bytes;
  }

  async function stretch(index, salt, algorithm, usage) {
    const material = await crypto.subtle.importKey('raw', utf8.encode(passwords[index]), 'PBKDF2', false, [
      'deriveKey',
    ]);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt },
      material,
      algorithm,
      false,
      [usage]
    );
  }

  async function messageKey(index, salt, usage) {
    if (!roots.has(index)) {
      const algorithm = { name: 'HMAC', hash: 'SHA-256', length: 256 };
      roots.set(index, stretch(index, domain, algorithm, 'sign'));
    }
    const input = new Uint8Array(domain.length + salt.length);
    input.set(domain);
    input.set(salt, domain.length);
    const raw = await crypto.subtle.sign('HMAC', await roots.get(index), input);
    try {
      return await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, [usage]);
    } finally {
      new Uint8Array(raw).fill(0);
    }
  }

  function legacyKey(index, seed) {
    const id = index + '.' + seed;
    if (!legacyKeys.has(id)) {
      if (legacyKeys.size >= 64) legacyKeys.delete(legacyKeys.keys().next().value);
      legacyKeys.set(id, stretch(index, decode(seed), { name: 'AES-GCM', length: 256 }, 'decrypt'));
    }
    return legacyKeys.get(id);
  }

  function params(iv, additionalData = aad) {
    return { name: 'AES-GCM', iv, additionalData, tagLength: 128 };
  }

  function unpack(packet) {
    if (typeof packet !== 'string' || packet.length > 16384) throw new Error('Invalid message');
    if (/^YM1\.[\w-]+$/.test(packet)) {
      const bytes = decode(packet.slice(prefix.length));
      if (bytes.length < 44) throw new Error('Invalid message');
      return {
        data: bytes.subarray(28),
        algorithm: params(bytes.subarray(16, 28)),
        key: (index) => messageKey(index, bytes.subarray(0, 16), 'decrypt'),
      };
    }
    if (packet.length <= 4096 && /^YM1\.[\w-]{22}\.[\w-]{16}\.[\w-]{23,}$/.test(packet)) {
      const [, seed, nonce, body] = packet.split('.');
      return {
        data: decode(body),
        algorithm: params(decode(nonce), utf8.encode('YeMax/YM1')),
        key: (index) => legacyKey(index, seed),
      };
    }
    throw new Error('Invalid message');
  }

  return {
    async seal(value) {
      const bytes = utf8.encode(value);
      if (!bytes.length || bytes.length > 2953) throw new RangeError();
      const header = crypto.getRandomValues(new Uint8Array(28));
      const key = await messageKey(0, header.subarray(0, 16), 'encrypt');
      const body = await crypto.subtle.encrypt(params(header.subarray(16)), key, bytes);
      const packet = new Uint8Array(header.length + body.byteLength);
      packet.set(header);
      packet.set(new Uint8Array(body), header.length);
      return prefix + encode(packet);
    },

    async open(packet) {
      const { data, algorithm, key } = unpack(packet);
      for (let i = 0; i < passwords.length; i++) {
        const candidate = await key(i);
        try {
          const plain = await crypto.subtle.decrypt(algorithm, candidate, data);
          return text.decode(plain);
        } catch (error) {
          if (error.name !== 'OperationError') throw error;
        }
      }
      throw new Error('Authentication failed');
    },
  };
};
