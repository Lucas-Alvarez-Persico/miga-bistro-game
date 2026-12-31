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
function points(draft){
  let value=0;
  for(const [id,n] of Object.entries(placed(draft))){
    // Una colección variada rinde más que amontonar un solo modelo.
    value+=(items.get(id)?.points||0)*(1+.5*Math.min(n-1,3)+.15*Math.max(0,n-4));
  }
  return Math.floor(value+1e-6);
}
function cap(id){
  if(id==='hob'||items.get(id)?.kind==='finish')return 1;
  return id==='table'?16:148;
}
function validStock(stock){
  return !!stock&&typeof stock==='object'&&!Array.isArray(stock)&&
    Object.entries(stock).every(([id,n])=>items.has(id)&&Number.isInteger(n)&&n>=1&&n<=cap(id))&&
    finishes.every(k=>stock[k+0]===1);
}
function canPlace(draft,stock,plots){
  if(!draft||typeof draft.name!=='string'||!draft.name.trim()||draft.name.length>10||
    !finishes.every(k=>Number.isInteger(draft[k])&&items.get(k+draft[k])?.kind==='finish'&&stock[k+draft[k]]===1)||
    !L.validate(draft.layout,stock.table||0,Object.keys(stock),plots))return false;
  return Object.entries(placed(draft)).every(([id,n])=>stock[id]>=n);
}
function migrate(s,data){
  const extra=data.tables??0;
  if(!Number.isInteger(extra)||extra<0||extra>6)return false;
  const prev=data.unlocked??[];
  if(!Array.isArray(prev)||prev.some(id=>!L.catalog.has(id)))return false;
  if(data.owned!==undefined&&(!Array.isArray(data.owned)||!data.owned[s.theme]||data.owned.length!==4||data.owned.some(n=>typeof n!=='boolean')))return false;
  const layout=data.layout??L.legacy(4+extra);
  if(!L.validate(layout,4+extra,[...L.catalog.keys()]))return false;
  const stock=placed({...s,layout});
  for(const k of finishes)stock[k+0]=1;
  for(const id of prev)stock[id]??=1;
  for(const p of L.initial())stock[p.k]??=1;
  stock.table=4+extra;stock.chair=Math.max(stock.chair||0,4+extra);
  stock.counter=Math.max(stock.counter||0,2);
  data.owned?.forEach((owned,i)=>{if(owned)stock['theme'+i]=1});
  // El diseño de la versión anterior traía estos módulos, aun si se guardaron.
  for(const [id,n] of Object.entries(placed({...s,layout:L.legacy(4+extra)})))stock[id]=Math.max(n,stock[id]||0);
  s.layout=layout;s.stock=stock;s.plots=0;
  const previous=[0,14,100,425,1475,3350,6350,10600].filter(x=>s.served*(1+.25*Math.min(s.stars,8))>=x).length;
  s.best=Math.max(points(s),MigaBalance.levels[previous-1]);
  return true;
}
globalThis.MigaInventory={items,placed,points,cap,validStock,canPlace,migrate};
})();
