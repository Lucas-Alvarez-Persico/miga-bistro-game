const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {buildWeb,out}=require('../tools/web.cjs');
const built=buildWeb();
const worker=fs.readFileSync(path.join(out,'sw.js'),'utf8');

function start(){
  const on={},saved=[];
  const context=vm.createContext({
    self:{addEventListener:(k,f)=>on[k]=f},location:{origin:'https://miga.test'},URL,Response,Request:class{constructor(url){this.url=url}},
    caches:{open:async()=>({addAll:async l=>saved.push(...l.map(r=>r.url)),match:async()=>new Response('0123456789',{headers:{'Content-Type':'audio/mpeg'}})})}
  });
  vm.runInContext(worker,context);return {on,saved};
}
test('la versión web guarda cada archivo que usa la página',async()=>{
  const {on,saved}=start();let done;on.install({waitUntil:p=>done=p});await done;
  for(const f of saved)assert.ok(fs.existsSync(path.join(out,f)),f);
  const index=fs.readFileSync(path.join(out,'index.html'),'utf8');
  for(const [,f] of index.matchAll(/(?:src|href)="((?!data:|https?:)[^"]+)"/g))assert.ok(saved.includes(f),f);
  assert.ok(saved.includes('./')&&saved.includes('audio/miga.mp3'));
  assert.equal(saved.length,new Set(saved).size);
  assert.match(built.version,/^[0-9a-f]{12}$/);
});
test('la música se entrega por partes, como la pide Safari',async()=>{
  const {on}=start();
  for(const [range,text,header] of [['bytes=0-1','01','bytes 0-1/10'],['bytes=4-','456789','bytes 4-9/10'],['bytes=-3','789','bytes 7-9/10']]){
    let reply;on.fetch({request:{method:'GET',url:'https://miga.test/audio/miga.mp3',headers:new Headers({range})},respondWith:p=>reply=p});
    const r=await reply;assert.equal(r.status,206);assert.equal(r.headers.get('Content-Range'),header);assert.equal(await r.text(),text);
  }
});
