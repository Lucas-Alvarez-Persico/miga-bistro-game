// Guarda el juego completo en el teléfono para jugar sin conexión.
// tools/web.cjs reemplaza la versión y la lista de archivos.
'use strict';
const version='@version',files=['@files'];
const prefix='miga-web-',name=prefix+version;
// Se instala todo o nada, así nunca se mezclan archivos de dos versiones.
self.addEventListener('install',e=>e.waitUntil(
  caches.open(name).then(c=>c.addAll(files.map(f=>new Request(f,{cache:'no-cache'}))))
));
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(all=>Promise.all(all.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
));
// Safari pide la música por partes y no acepta la respuesta entera.
async function part(response,range){
  const all=await response.arrayBuffer(),[,a,b]=/^bytes=(\d*)-(\d*)$/.exec(range)||[];
  const start=a?Number(a):b?Math.max(0,all.byteLength-b):0;
  const end=a&&b?Math.min(Number(b),all.byteLength-1):all.byteLength-1;
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+all.byteLength}});
  return new Response(all.slice(start,end+1),{status:206,headers:{
    'Content-Type':response.headers.get('Content-Type')||'audio/mpeg','Accept-Ranges':'bytes',
    'Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+all.byteLength
  }});
}
self.addEventListener('fetch',e=>{
  const {request}=e;
  if(request.method!=='GET'||new URL(request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const saved=await (await caches.open(name)).match(request.mode==='navigate'?'./':request,{ignoreSearch:true,ignoreVary:true});
    const range=request.headers.get('range');
    return saved?range?part(saved,range):saved:fetch(request);
  })());
});
