// YM1: PBKDF2 salt, GCM nonce, ciphertext with 128-bit tag (base64url).
function createYeMaxCipher(keys) {
  const utf8 = new TextEncoder();
  const encode = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '');
  const decode = value => Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')), c => c.charCodeAt(0));
  const random = size => crypto.getRandomValues(new Uint8Array(size));
  const salt = encode(random(16));
  const derived = new Map();
  async function derive(index, seed) {
    const name = index + '.' + seed;
    if (!derived.has(name)) {
      if (derived.size >= 64) derived.delete(derived.keys().next().value);
      const material = crypto.subtle.importKey('raw', utf8.encode(keys[index]), 'PBKDF2', false, ['deriveKey']);
      derived.set(name, material.then(key => crypto.subtle.deriveKey({
        name:'PBKDF2', hash:'SHA-256', iterations:600000, salt:decode(seed)
      }, key, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt'])));
    }
    return derived.get(name);
  }
  function params(iv) {
    return {name:'AES-GCM', iv, additionalData:utf8.encode('YeMax/YM1'), tagLength:128};
  }
  return {
    async seal(text) {
      const iv = random(12);
      const bytes = utf8.encode(text);
      if (!bytes.length || bytes.length > 3024) throw new RangeError();
      const sealed = await crypto.subtle.encrypt(params(iv), await derive(0,salt), bytes);
      return ['YM1',salt,encode(iv),encode(new Uint8Array(sealed))].join('.');
    },
    async open(packet) {
      if (packet.length > 4096 || !/^YM1\.[\w-]{22}\.[\w-]{16}\.[\w-]{23,}$/.test(packet)) throw new Error('Invalid message');
      const [,seed,nonce,body] = packet.split('.');
      const data = decode(body);
      if (encode(data) !== body || encode(decode(seed)) !== seed) throw new Error('Invalid encoding');
      for (let i=0; i<keys.length; i++) {
        const key = await derive(i,seed);
        try {
          const plain = await crypto.subtle.decrypt(params(decode(nonce)), key, data);
          return new TextDecoder('utf-8',{fatal:true}).decode(plain);
        } catch (error) {
          if (error.name !== 'OperationError') throw error;
        }
      }
      throw new Error('Authentication failed');
    }
  };
}
