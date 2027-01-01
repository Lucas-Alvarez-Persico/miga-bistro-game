// Coordenadas de baldosa. Las rutas devuelven puntos centrados para la simulación.
(()=>{
'use strict';
if(typeof window==='undefined'&&!globalThis.MigaContent) require('../../generated/content.js');
const catalog=new Map(MigaContent.items.filter(i=>i.kind==='decor').map(item=>[item.id,item]));
const names=Object.fromEntries(MigaContent.items.filter(i=>i.kind==='furniture').map(i=>[i.id,i.name]));
const directions=[[0,1],[1,0],[0,-1],[-1,0]];
const door={u:9,v:4};
const center=p=>[p.u+.5,p.v+.5];
// Terrenos que se pueden comprar: s es el sureste, n el noreste y o el noroeste, detrás de la cocina.
// land guarda los comprados, en orden. Cada uno suma una franja de todo el ancho del local.
// El origen sigue en la esquina del fondo, así que la entrada se corre con la pared de la calle.
const sides=['s','n','o'],deep=4;
const has=(land,side)=>(land||'').includes(side);
const size=land=>({U:10+deep*has(land,'n'),V:10+deep*(has(land,'s')+has(land,'o'))});
const validLand=land=>typeof land==='string'&&new Set(land).size===land.length&&[...land].every(k=>sides.includes(k));
const entry=land=>({u:size(land).U-1,v:door.v});
function inside({u,v},land=''){
  const {U,V}=size(land);
  return Number.isInteger(u)&&Number.isInteger(v)&&u>=0&&v>=0&&u<U&&v<V;
}
// Al sumar el noreste, los muebles quedan a la misma distancia de la entrada.
const extend=(pieces,side)=>side==='n'?pieces.map(p=>({...p,u:p.u+deep})):pieces;
// Antes las ampliaciones eran patios de 4 × 4. Los terrenos nuevos los contienen a los tres.
function settle(pieces,plots){
  const land=sides.slice(0,plots).join('');
  if(!has(land,'n')||!Array.isArray(pieces))return {land,layout:pieces};
  const moved=extend(pieces,'n');
  return {land,layout:moved.every(p=>inside(p,land))?moved:pieces};
}
const key=p=>p.u*32+p.v;
const rug=p=>!!catalog.get(p.k)?.rug;
// Los gatitos de la suerte viven en la barra de la cocina y no ocupan baldosas.
// Las partidas y las invitaciones anteriores los traen en el plano.
const lucky=id=>typeof id==='string'&&Object.hasOwn(MigaBalance.luck,id);
const clearLucky=pieces=>Array.isArray(pieces)?pieces.filter(p=>!p||!lucky(p.k)):pieces;
const step=(p,r=p.r)=>({u:p.u+directions[r][0],v:p.v+directions[r][1]});
const make=(k,u,v,r=0,s=0)=>({k,u,v,r,s});
const table=(u,v,n)=>({...make('table',u,v),n});
const rotation=(p,q)=>directions.findIndex(([a,b])=>p.u+a===q.u&&p.v+b===q.v);
// El mozo retira contra la pared de la cocina, en el lugar libre más cercano a este.
const pass=5;
const defaults=[
  [2,5,0],[5,5,0],[5,8,1],[8,5,0],[2,8,1],[8,8,1],
  [2,2,0],[8,1,2],[0,4,0],[6,1,0]
];
function base(){
  const pieces=[make('flores',0,5),make('helecho',0,9),make('pie',9,0),make('helecho',0,0)];
  // Queda libre el lugar donde el mozo retira los platos.
  for(let i=1;i<=8;i++)if(i!==pass)pieces.push(make(i===7?'coffee':'counter',i,0,0,[0,0,2,0,1,0,1,0,2][i]));
  for(let n=0;n<4;n++){
    const [u,v,r]=defaults[n],q=step({u,v},r+2);
    pieces.push(table(u,v,n),make('chair',q.u,q.v,r));
    if(n!==2){const other=step({u,v},r);pieces.push(make('chair',other.u,other.v,r+2));}
  }
  return pieces;
}
function search(start,blocked,land){
  const prev=new Map();
  if(!inside(start,land)||blocked.has(key(start)))return ()=>null;
  const q=[start];prev.set(key(start),null);
  for(let head=0;head<q.length;head++){
    const cell=q[head];
    for(let r=0;r<4;r++){
      const p=step(cell,r),i=key(p);
      if(inside(p,land)&&!blocked.has(i)&&!prev.has(i)){q.push(p);prev.set(i,cell)}
    }
  }
  // Busca la casilla alcanzable más cercana al mueble sin cruzar esquinas.
  return p=>{
    let best=null;
    for(let r=0;r<4;r++){
      let z=step(p,r);
      if(!inside(z,land)||!prev.has(key(z)))continue;
      const path=[];
      while(z){path.push(center(z));z=prev.get(key(z))}
      if(!best||path.length<best.length)best=path.reverse();
    }
    return best;
  };
}
function plan(pieces,land=''){
  const {U}=size(land),door=entry(land),handoff=pass+U-10,street=[U+.86,door.v+.5];
  const solids=new Map(),mats=new Map(),problems=[];
  let error='';
  for(const p of pieces){
    const layer=rug(p)?mats:solids;
    if(!inside(p,land))error='Mantené los muebles dentro del salón.';
    else if(layer.has(key(p)))error='Esa baldosa ya está ocupada.';
    layer.set(key(p),p);
  }
  const placed=pieces.filter(p=>p.k==='table').sort((a,b)=>a.n-b.n);
  const blocked=new Set(solids.keys());
  let pickup=null,waiter=()=>null,reached=-1;
  // Si un mueble encierra ese lugar, sirve el siguiente que llegue a más mesas.
  for(const u of Array.from({length:U},(_,i)=>i).sort((a,b)=>Math.abs(a-handoff)-Math.abs(b-handoff))){
    const spot={u,v:0};
    if(blocked.has(key(spot)))continue;
    const route=search(spot,blocked,land),n=placed.filter(route).length;
    if(n>reached){pickup=spot;waiter=route;reached=n}
    if(n===placed.length)break;
  }
  if(solids.has(key(door)))error='Dejá la entrada libre.';
  else if(!pickup)error='Dejá un lugar libre contra la barra de la cocina.';
  const guests=search(door,blocked,land);
  const tables=placed.map(t=>{
    const chairs=pieces.filter(p=>p.k==='chair'&&rotation(p,t)===p.r);
    const arrive=chairs.map(p=>({chair:p,steps:guests(p)})).filter(c=>c.steps).sort((a,b)=>a.steps.length-b.steps.length);
    const service=waiter(t),first=arrive[0];
    const issue=!chairs.length?'Falta una silla orientada a la mesa.':!first?'La entrada no conecta con la silla.':!service?'El mozo no puede llegar desde la barra.':'';
    if(issue)problems.push({p:t,issue});
    const chair=first?.chair||chairs[0];
    return {n:t.n,p:t,chair,issue,guestPath:first?[street,...first.steps,center(chair)]:[],path:service||[],distance:service?Math.max(0,service.length-1):0};
  });
  const live=tables.filter(a=>!a.issue);
  const average=f=>live.length?live.reduce((s,a)=>s+f(a),0)/live.length:0;
  const distance=average(a=>a.distance),walk=average(a=>a.guestPath.length-1);
  if(!error&&!live.length)error=tables.length?'Necesitás al menos una mesa con silla y acceso.':'Colocá una mesa y una silla.';
  return {pickup,solids,mats,tables,live,problems,distance,walk,error};
}
function addTable(pieces,n){
  const old=plan(pieces),used=new Set([...old.solids.keys(),key(door),key(old.pickup)]);
  let best=null;
  function tryAt(u,v,r,preferred){
    const p=table(u,v,n),z=step(p,(r+2)%4);
    if(!inside(z)||used.has(key(p))||used.has(key(z)))return;
    const c=make('chair',z.u,z.v,r),next=[...pieces,p,c],test=plan(next);
    const added=test.live.find(a=>a.n===n);
    if(test.error||!added||test.live.length!==old.live.length+1)return;
    const near=Math.min(3,...old.tables.map(t=>Math.abs(t.p.u-u)+Math.abs(t.p.v-v)));
    const score=(preferred?100:0)+near*3-test.distance-test.walk*.55+(r<2?1:0);
    if(!best||score>best.score)best={score,next};
  }
  tryAt(...defaults[n],true);
  if(!best)for(let u=0;u<10;u++)for(let v=0;v<10;v++)for(let r=0;r<4;r++)tryAt(u,v,r,false);
  return best?.next||pieces;
}
function initial(){
  return [
    make('helecho',0,9),make('flores',0,5),
    table(3,5,0),make('chair',3,4,0),
    table(6,6,1),make('chair',5,6,1)
  ];
}
// Reconstruye locales anteriores al inventario por unidad.
function legacy(count=4){
  let pieces=base();
  for(let n=4;n<count;n++)pieces=addTable(pieces,n);
  return pieces;
}
// Los planos anteriores tenían una isla de despacho en el salón. Sus módulos
// vuelven al inventario y se libera un lugar contra la cocina.
const modules=['hob','counter','till','pastry','coffee'];
function clearIsland(pieces,land=''){
  if(!Array.isArray(pieces)||pieces.some(p=>!p||!inside(p,land))||pieces.filter(p=>p.k==='hob').length!==1)return pieces;
  const cells=pieces.map(p=>key(p)+(rug(p)?'r':''));
  if(new Set(cells).size!==cells.length)return pieces;
  const island=new Set([pieces.find(p=>p.k==='hob')]);
  for(const a of island)for(const b of pieces){
    if(modules.includes(b.k)&&Math.abs(a.u-b.u)+Math.abs(a.v-b.v)===1)island.add(b);
  }
  const rest=pieces.filter(p=>!island.has(p));
  const wall=rest.filter(p=>p.v===0&&!rug(p)&&!['table','chair'].includes(p.k)).sort((a,b)=>Math.abs(a.u-pass)-Math.abs(b.u-pass));
  let best=null,most=-1;
  for(const next of [rest,...wall.map(q=>rest.filter(p=>p!==q))]){
    const test=plan(next,land);
    if(!test.error&&test.live.length>most){best=next;most=test.live.length}
  }
  if(best)return best;
  const basic=rest.filter(p=>['table','chair'].includes(p.k));
  return plan(basic,land).error?initial():basic;
}
function validate(pieces,capacity,unlocked,land=''){
  const {U,V}=size(land);
  if(!Array.isArray(pieces)||pieces.length>2*U*V)return false;
  const ids=new Set();
  for(const p of pieces){
    if(!p||!inside(p,land)||!Number.isInteger(p.r)||p.r<0||p.r>3||!Number.isInteger(p.s)||p.s<0||p.s>2)return false;
    if(!Object.hasOwn(names,p.k)){
      const item=catalog.get(p.k);
      if(!item||lucky(p.k)||item.price&&!unlocked.includes(p.k))return false;
    }
    if(p.k==='table'){
      if(!Number.isInteger(p.n)||p.n<0||p.n>=capacity||ids.has(p.n))return false;
      ids.add(p.n);
    }
  }
  return !plan(pieces,land).error;
}
function metrics(p,speed,duration,help,wait=MigaBalance.arrivalWait){
  // Un mozo carga el plato, recorre el camino de ida y vuelve por el mismo pasillo.
  const roundTrip=2*p.distance/speed+1.2;
  const cycle=duration+5.25+wait+1.2+p.walk*(1/2.8+1/3.2)+p.distance/speed;
  const demand=p.live.length*60/cycle,delivery=(1+help)*60/roundTrip;
  return {roundTrip,plates:Math.min(demand,delivery),bottleneck:demand>delivery?'Mozos':'Mesas'};
}
globalThis.MigaLayout={initial,legacy,sides,size,validLand,entry,extend,settle,pass,plan,validate,clearIsland,lucky,clearLucky,addTable,catalog,names,door,center,key,rug,step,make,inside,rotation,metrics};
})();

