globalThis.readYeZip = async (file,icons=false)=>{
  const check=ok=>{if(!ok)throw Error('Повреждённый или слишком большой ZIP')};
  const max=icons?25165824:8388608;
  check(file.size<=max);
  const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer);
  const u=i=>view.getUint16(i,true),v=i=>view.getUint32(i,true);
  const decode=(i,n)=>new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(i,i+n));
  let end=bytes.length-22;
  while(end>=0 && end>=bytes.length-65557 && v(end)!==0x06054b50)end--;
  check(end>=0 && v(end)===0x06054b50 && !v(end+4) && end+22+u(end+20)===bytes.length);
  const count=u(end+10),entries=new Map();
  let pos=v(end+16),total=0;
  check(count>=2 && count<=(icons?1024:24) && pos+v(end+12)===end);
  const crc=Uint32Array.from({length:256},(_,n)=>{
    for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;
    return n;
  });
  for(let i=0;i<count;i++){
    const name=decode(pos+46,u(pos+28)),method=u(pos+10),off=v(pos+42),size=v(pos+24),len=v(pos+20);
    const start=off+30+u(off+26)+u(off+28);
    check(name && name.length<=100 && /^(?:[\w-]+\/)*(?:[\w-]+\.[a-z]+)?$/.test(name) && !entries.has(name));
    check(v(pos)===0x02014b50 && v(off)===0x04034b50 && !((u(pos+8)|u(off+6))&1) &&
      [0,8].includes(method) && u(off+8)===method && name===decode(off+30,u(off+26)) && start+len<=v(end+16));
    total+=size;
    check(total<=max && size<=(name==='manifest.json'?(icons?65536:32768):name.endsWith('.js')?262144:2097152));
    let stream=new Blob([bytes.subarray(start,start+len)]).stream();
    if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));
    const reader=stream.getReader(),out=new Uint8Array(size);
    let at=0,hash=-1;
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      if(at+value.length>size){await reader.cancel();check(false)}
      out.set(value,at);at+=value.length;
      for(const b of value)hash=crc[(hash^b)&255]^(hash>>>8);
    }
    check(at===size && (~hash>>>0)===v(pos+16));
    entries.set(name,out);
    pos+=46+u(pos+28)+u(pos+30)+u(pos+32);
  }
  check(pos===end);
  return entries;
};
globalThis.readYeAddon=async file=>{
  const files=await readYeZip(file);
  const check=ok=>{if(!ok)throw Error('Проверьте manifest.json и файлы плагина')};
  const take=name=>{const b=files.get(name);check(b?.length);files.delete(name);return b};
  const decode=name=>new TextDecoder('utf-8',{fatal:true}).decode(take(name));
  const raw=decode('manifest.json'),m=JSON.parse(raw),stack=[];
  for(const [t] of raw.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/g)){
    if(t==='{')stack.push(new Set());
    else if(t==='}')stack.pop();
    else if(t.endsWith(':')){
      const k=JSON.parse(t.slice(0,-1));check(!stack.at(-1).has(k));stack.at(-1).add(k);
    }
  }
  const label=(v,n)=>typeof v==='string' && v.trim() && v.length<=n && !/[\x00-\x1f]/.test(v);
  check(m?.api===1 && label(m.id,64) && /^[a-z][a-z0-9_-]{2,63}$/.test(m.id) && label(m.name,64) &&
    label(m.description,600) && label(m.version,32) && label(m.main,100) && m.main.endsWith('.js'));
  const source=decode(m.main);
  check(Array.isArray(m.permissions));
  m.permissions=m.permissions.map(p=>p.toLowerCase().replaceAll(' ','_')).map(p=>p==='data'?'storage':p==='web'?'internet':p);
  check(new Set(m.permissions).size===m.permissions.length && m.permissions.every(p=>
    ['storage','internet','settings','arithmetic','text_and_serialization','dates','collections','binary_values_in_memory'].includes(p)));
  check(Array.isArray(m.commands) && m.commands.length && m.commands.length<=24 &&
    m.commands.every(c=>label(c.name,32)&&/^[a-z][a-z0-9_]*$/.test(c.name)&&label(c.description,120)) &&
    new Set(m.commands.map(c=>c.name)).size===m.commands.length);
  m.settings??=[];m.screenshots??=[];
  check(Array.isArray(m.settings)&&m.settings.length<=24&&Array.isArray(m.screenshots)&&m.screenshots.length<=6);
  const settings={},images={};
  for(const s of m.settings){
    check(label(s.key,40)&&/^[a-zA-Z][a-zA-Z0-9_]*$/.test(s.key)&&!Object.hasOwn(settings,s.key)&&label(s.title,80));
    check(s.type==='switch'&&typeof s.default==='boolean'||s.type==='input'&&typeof s.default==='string'&&s.default.length<=512||
      s.type==='select'&&Array.isArray(s.items)&&s.items.length<=32&&s.items.every(v=>label(v,64))&&Number.isInteger(s.default)&&s.default>=0&&s.default<s.items.length);
    settings[s.key]=s.default;
  }
  for(const path of [...(m.avatar?[m.avatar]:[]),...m.screenshots]){
    check(typeof path==='string'&&/\.(png|jpe?g|webp)$/.test(path));
    const blob=new Blob([take(path)],{type:'image/'+path.split('.').pop().replace(/^jpg$/,'jpeg')});
    const bitmap=await createImageBitmap(blob),valid=Math.max(bitmap.width,bitmap.height)<=4096;
    bitmap.close();check(valid);images[path]=blob;
  }
  for(const [name,b] of files)check(name.endsWith('/')&&!b.length);
  return {manifest:m,images,settings,source,enabled:false};
};