// El stock cuenta todas las unidades, tanto las guardadas como las colocadas.
(()=>{
'use strict';
if(typeof window==='undefined') require('./layout.js');
const L=MigaLayout, items=new Map(MigaContent.items.map(i=>[i.id,i]));
const finishes=['theme','floor','lamps','cloth'];
function placed(draft){
  const counts=Object.create(null);
  for(const p of draft.layout)counts[p.k]=(counts[p.k]||0)+1;
  for(const k of finishes)counts[k+draft[k]]=1;
  return counts;
}
// La fama toma los mejores modelos distintos de cada grupo. Las copias no suman.
function fame(draft){
  const groups=new Map();
  let points=0;
  for(const id of Object.keys(placed(draft))){
    const item=items.get(id);
    if(!item||item.kind==='furniture')continue;
    if(item.kind==='finish')points+=item.points;
    else groups.set(item.group,[...(groups.get(item.group)||[]),item.points]);
  }
  for(const list of groups.values()){
    points+=list.sort((a,b)=>b-a).slice(0,MigaBalance.famePicks).reduce((sum,n)=>sum+n,0);
  }
  return points;
}
function fameLevel(points){return MigaBalance.fame.filter(n=>points>=n).length;}
// En la barra hay un solo gatito de la suerte: el mejor comprado reemplaza al anterior.
const cats=Object.keys(MigaBalance.luck);
function lucky(stock){return cats.findLast(id=>stock[id]>0)||'';}
function luck(stock){return MigaBalance.luck[lucky(stock)]||1;}
// Se compran en orden. Devuelve el que falta antes de este.
function previous(stock,id){
  const last=cats[cats.indexOf(id)-1];
  return last&&!stock[last]?last:'';
}
// Las partidas anteriores pueden tener uno mejor sin los de abajo.
function surpassed(stock,id){return cats.includes(id)&&cats.indexOf(id)<cats.indexOf(lucky(stock));}
function arrivals(draft,stock=draft.stock){
  return (1+(fameLevel(fame(draft))-1)*MigaBalance.fameBonus)*luck(stock);
}
// Las partidas de las versiones 1 y 2 subían de nivel con puntos de decoración.
// Conservan el nivel y la parte recorrida hacia el siguiente.
const oldLevels=[0,25,70,145,250,380,535,720];
function convert(best){
  const {levels}=MigaBalance,n=oldLevels.filter(x=>best>=x).length;
  if(n===levels.length)return levels[n-1];
  const part=(best-oldLevels[n-1])/(oldLevels[n]-oldLevels[n-1]);
  return levels[n-1]+Math.floor(part*(levels[n]-levels[n-1]));
}
function oldPoints(counts){
  // La antigua isla de despacho sumaba un punto.
  let value=counts.hob||0;
  for(const [id,n] of Object.entries(counts)){
    value+=(items.get(id)?.points||0)*(1+.5*Math.min(n-1,3)+.15*Math.max(0,n-4));
  }
  return Math.floor(value+1e-6);
}
function cap(id){
  if(MigaBalance.luck[id]||items.get(id)?.kind==='finish')return 1;
  return id==='table'?16:148;
}
function validStock(stock){
  return !!stock&&typeof stock==='object'&&!Array.isArray(stock)&&
    Object.entries(stock).every(([id,n])=>items.has(id)&&Number.isInteger(n)&&n>=1&&
      // Antes se podía comprar más de un gato de la suerte.
      n<=(id==='suerte'?148:cap(id)))&&
    finishes.every(k=>stock[k+0]===1);
}
function canPlace(draft,stock,land){
  if(!draft||typeof draft.name!=='string'||!draft.name.trim()||draft.name.length>10||
    !finishes.every(k=>Number.isInteger(draft[k])&&items.get(k+draft[k])?.kind==='finish'&&stock[k+draft[k]]===1)||
    !L.validate(draft.layout,stock.table||0,Object.keys(stock),land))return false;
  return Object.entries(placed(draft)).every(([id,n])=>stock[id]>=n);
}
function migrate(s,data){
  const extra=data.tables??0;
  if(!Number.isInteger(extra)||extra<0||extra>6)return false;
  const prev=data.unlocked??[];
  if(!Array.isArray(prev)||prev.some(id=>!L.catalog.has(id)))return false;
  if(data.owned!==undefined&&(!Array.isArray(data.owned)||!data.owned[s.theme]||data.owned.length!==4||data.owned.some(n=>typeof n!=='boolean')))return false;
  const layout=data.layout?L.clearIsland(L.clearLucky(data.layout)):L.legacy(4+extra);
  if(!L.validate(layout,4+extra,[...L.catalog.keys()]))return false;
  const stock=placed({...s,layout});
  for(const k of finishes)stock[k+0]=1;
  for(const id of prev)stock[id]??=1;
  for(const p of L.initial())stock[p.k]??=1;
  stock.table=4+extra;stock.chair=Math.max(stock.chair||0,4+extra);
  data.owned?.forEach((owned,i)=>{if(owned)stock['theme'+i]=1});
  // El diseño de la versión anterior traía estos módulos, aun si se guardaron.
  const bar={counter:10,pastry:2,till:1,coffee:1};
  const original=placed({...s,layout:data.layout||layout});
  if(!data.layout)Object.assign(original,bar,{hob:1});
  for(const source of [placed({...s,layout:L.legacy(4+extra)}),original,bar]){
    for(const [id,n] of Object.entries(source))stock[id]=Math.max(n,stock[id]||0);
  }
  delete stock.hob;
  s.layout=layout;s.stock=stock;s.plots=0;s.land='';
  const previous=[0,14,100,425,1475,3350,6350,10600].filter(x=>s.served*(1+.25*Math.min(s.stars,8))>=x).length;
  s.xp=convert(Math.max(oldPoints(original),oldLevels[previous-1]));
  return true;
}
globalThis.MigaInventory={items,placed,fame,fameLevel,lucky,luck,previous,surpassed,arrivals,convert,cap,validStock,canPlace,migrate};
})();
