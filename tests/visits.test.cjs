'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../src/core/model.js');
require('../src/ui/visits.js');
const L=MigaLayout;
const read=data=>MigaVisits.readPlan(JSON.stringify(data));

function fullRoom(){
  const layout=[];
  let n=0;
  for(const u of [0,3,6,9])for(const v of [1,3,6,8]){
    layout.push({...L.make('table',u,v),n:n++},L.make('chair',u===9?8:u+1,v,u===9?1:3));
  }
  return layout;
}

test('La invitación solo muestra el salón y se abre sin alterar la partida de quien visita',t=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  let writes=0;
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{setItem(){writes++}}});
  t.after(()=>{if(previous)Object.defineProperty(globalThis,'localStorage',previous);else delete globalThis.localStorage});
  const s={...Miga.fresh(),name:'Merengue',cash:22222,theme:2,lamps:1,floor:2,cloth:1,plots:3,land:'sno'};
  s.layout.push(L.make('jacaranda',4,12),L.make('pie',7,10),L.make('flores',13,9));
  s.stock={...s.stock,...MigaInventory.placed(s),cactus:5};
  const game=new Miga.Game(s);
  const data=MigaVisits.publicPlan(game);
  assert.deepEqual(Object.keys(data).sort(),['type','name','stars','theme','cloth','floor','lamps','plots','land','layout','cat'].sort());
  const visit=read(data);
  assert.equal(visit.s.name,game.s.name);
  assert.notEqual(visit.s.cash,game.s.cash);
  assert.equal(visit.s.stock.cactus,undefined);
  for(const k of ['plots','land','theme','cloth','lamps','floor'])assert.equal(visit.s[k],game.s[k]);
  assert.deepEqual(visit.s.layout,game.s.layout);
  assert.equal(visit.plan.distance,game.plan.distance);
  for(let i=0;i<1000;i++)visit.tick(.05);
  assert.equal(visit.save(),false);
  assert.equal(writes,0);
  assert.equal(game.s.cash,22222);
  assert.equal(game.s.served,0);
  assert.equal(read({...data,plots:2}),null);
});

test('Una copia de seguridad y una invitación no son intercambiables',()=>{
  const game=new Miga.Game(Miga.fresh());
  const data=MigaVisits.publicPlan(game);
  assert.equal(Miga.parseSave(JSON.stringify(data)),null);
  assert.equal(MigaVisits.readPlan(JSON.stringify(game.s)),null);
  assert.equal(MigaVisits.readPlan(JSON.stringify({...data,layout:[]})),null);
  assert.equal(MigaVisits.readPlan(JSON.stringify({...data,theme:-1})),null);
  for(const plots of [4,-1,1.5,'3'])assert.equal(read({...data,plots}),null);
  for(const land of ['x','s','ss',1,null])assert.equal(read({...data,land}),null);
  assert.equal(read({...data,layout:[...data.layout,L.make('inventado',0,0)]}),null);
});

test('Una visita muestra el gatito de la suerte, también si la invitación lo trae en el plano',()=>{
  const s=Miga.fresh();s.stock.suerte=1;
  const data=MigaVisits.publicPlan(new Miga.Game(s));
  assert.equal(data.cat,'suerte');
  assert.equal(read(data).arrivals,MigaBalance.luck.suerte);
  const {cat,...old}=data;
  const visit=read({...old,layout:[...old.layout,L.make('gato-oro',0,1)]});
  assert.equal(MigaInventory.lucky(visit.s.stock),'gato-oro');
  assert.deepEqual(visit.s.layout,data.layout);
  for(const cat of ['cactus',['suerte'],null,1])assert.equal(read({...data,cat}),null);
});

test('Se abren invitaciones antiguas de diez mesas sin conceder terrenos',()=>{
  const old=MigaVisits.publicPlan(new Miga.Game(Miga.fresh()));
  delete old.plots;delete old.land;
  old.tables=6;
  old.layout=L.legacy(10);
  const visit=read(old);
  assert.equal(visit.plan.live.length,10);
  assert.equal(visit.s.plots,0);
  assert.equal(read({...old,tables:5}),null);
  assert.equal(read({...old,tables:7}),null);
  assert.equal(read({...old,layout:[...old.layout,L.make('cactus',3,11)]}),null);
});

test('Una visita y una mudanza conservan 16 mesas y todos los gatos tienen una variante válida',()=>{
  const s={...Miga.fresh(),waiter:1,chef:1,cashier:1,served:10600,xp: Miga.levels.at(-1),cash:10000000,plots:3,land:'nos',layout:fullRoom()};
  s.recipes.fill(1);
  s.stock={...MigaInventory.placed(s),cactus:3};
  const game=new Miga.Game(s);
  const before=structuredClone(game.s.layout);
  const data=MigaVisits.publicPlan(game);
  const visit=read(data);
  assert.equal(visit.seats.length,16);
  assert.equal(read({...data,layout:[...before,{...L.make('table',10,7),n:16}]}),null);
  assert.ok(game.move());
  assert.deepEqual(game.s.layout,before);
  assert.equal(game.seats.length,16);
  assert.equal(game.s.stock.cactus,3);
  assert.equal(game.s.stock.table,16);
  assert.equal(game.s.plots,3);
  for(const local of [game,visit])for(let i=0;i<500;i++){
    local.tick(.05);
    for(const seat of local.seats)if(seat.cat)assert.ok(Miga.guests[seat.cat.variant]);
  }
});

test('Con cuatro mesas, acercarlas a la cocina aumenta las ventas en diez minutos',t=>{
  t.mock.method(Math,'random',()=>.5);
  function serve(v){
    const layout=[1,3,5,7].flatMap((u,n)=>[{...L.make('table',u,v),n},L.make('chair',u,v+1,2)]);
    const s={...Miga.fresh(),waiter:1,chef:1,cashier:1,layout};
    const game=new Miga.Game({...s,stock:MigaInventory.placed(s)});
    assert.ok(!game.plan.error);
    assert.equal(game.plan.live.length,4);
    for(let i=0;i<12000;i++)game.tick(.05);
    return game.s.served;
  }
  assert.ok(serve(2)>serve(8));
});

test('Una invitación con la isla de despacho se abre con el salón actual',()=>{
  const data=MigaVisits.publicPlan(new Miga.Game(Miga.fresh()));
  const visit=read({...data,layout:[L.make('hob',5,2),L.make('counter',4,2),...data.layout]});
  assert.deepEqual(visit.s.layout,data.layout);
  assert.equal(visit.plan.live.length,2);
});
