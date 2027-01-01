// Modelo de la partida. Las distancias se expresan en baldosas y el tiempo en segundos.
(function(root){
'use strict';
if(typeof window==='undefined'){require('./balance.js');require('./inventory.js');}
const {menu,themes,hires,needs,stations,equipment,stationOf,upgrades,levels,errands,dishCap,dishCost,dishMultiplier,openingCost,bonusPerStar}=MigaBalance;
const L=MigaLayout,I=MigaInventory,D=MigaContent.dishes,G=MigaContent.guests;
const guests=G.map(g=>g.name);
const blocks = ['Almagro','Caballito','San Telmo','Chacarita','Palermo','La Boca','Recoleta','Belgrano'];
const dayLength=300;
function fresh(){
  const s={version:6, xp:0, layout:L.initial(), name:'Miga', floor:0, cloth:0, lamps:0, theme:0,
    dishIds:D.map(d=>d.id),guestIds:G.map(g=>g.id),mastery:D.map(()=>0),practice:D.map(()=>0),
    cash:125, earned:0, served:0, stars:0, recipes:D.map(d=>+(d.cost===0&&d.level===1)),
    waiter:0, chef:0, cashier:0, cook:0, run:0, help:0, jar:0, dough:0, oven:0, coffee:0, plots:0, land:'', touch:0, tips:0, rush:0, charge:24,
    fever:0, known:G.map(()=>0), sold:D.map(()=>0),
    job:0,clock:30,special:'',featured:0,music:true,sfx:true,less:false,savedAt:Date.now()};
  s.featured=s.recipes.findIndex(Boolean);
  s.special=D[s.recipes.findIndex((n,i)=>n&&i!==s.featured)]?.id||'';
  s.stock={...I.placed(s)};
  return s;
}
const key='miga-bistro-1';
const legacyDish=['medialunas','tostado','cafe','flan','empanadas','noquis','milanesa','torta'];
const legacyGuest=['coco','olivia','tito','frida','mochi','simon','mora','pepo','lola','pancho','nina','churro'];
function parseSave(raw){
  if(typeof raw!=='string'||raw.length>262144)return null;
  let data;
  try{data=JSON.parse(raw)}catch{return null}
  if(![1,2,3,4,5,6].includes(data?.version)||!Array.isArray(data.recipes)||!Number.isSafeInteger(data.cash))return null;
  const s=fresh(),old=data.version===1;
  for(const k of Object.keys(s)){
    if(!Object.hasOwn(data,k)||['version','layout','stock'].includes(k)||Array.isArray(s[k]))continue;
    const val=data[k],type=typeof s[k];
    if(typeof val!==type)return null;
    if(type==='number'&&(!Number.isFinite(val)||val<0||val>Number.MAX_SAFE_INTEGER||
      (!['clock','fever','charge'].includes(k)&&!Number.isInteger(val))))return null;
    s[k]=val;
  }
  const dishes=old?legacyDish:data.dishIds, clients=old?legacyGuest:data.guestIds;
  for(const [ids,all] of [[dishes,s.dishIds],[clients,s.guestIds]]){
    if(!Array.isArray(ids)||ids.length>all.length||new Set(ids).size!==ids.length||!ids.every(id=>all.includes(id)))return null;
  }
  if(data.version<4){
    // Antes el servicio era automático. Esas partidas conservan al equipo.
    for(const k of hires)s[k]=1;
    // Se sumaron las tres contrataciones a la lista de encargos.
    s.job=s.job>5?s.job+3:[0,1,2,4,5,7][s.job];
  }
  s.featured=s.dishIds.indexOf(dishes[s.featured]);
  for(const k of ['recipes','known','sold','mastery','practice']){
    const ids=k==='known'?clients:dishes, all=k==='known'?s.guestIds:s.dishIds;
    let list=data[k];
    if(old&&list===undefined)continue;
    if(old&&k==='practice')list=dishes.map(()=>data.practice);
    if(!Array.isArray(list)||list.length!==ids.length||!list.every(n=>n>=0&&(k==='practice'?Number.isFinite(n)&&n<=55:Number.isSafeInteger(n))))return null;
    ids.forEach((id,i)=>s[k][all.indexOf(id)]=list[i]);
  }
  if((1+Math.floor(s.clock/dayLength))%3===0||!s.recipes[s.dishIds.indexOf(s.special)])s.special='';
  for(const k in upgrades)if(s[k]>upgrades[k][1].length)return null;
  if(!s.recipes[s.featured]||s.recipes.some(n=>n>dishCap)||s.mastery.some(n=>n>5)||
    s.job>errands.length||s.charge>100||s.fever>20)return null;
  if(data.version<6)s.land=L.settle(null,s.plots).land;
  if(!L.validLand(s.land)||s.land.length!==s.plots)return null;
  if(old){
    if(!I.migrate(s,data))return null;
  }else{
    s.layout=L.clearLucky(data.layout);s.stock=data.stock;
    if(data.version<5){
      // La isla de despacho dejó de ser un mueble.
      s.layout=L.clearIsland(s.layout,s.land);
      if(s.stock&&typeof s.stock==='object'&&s.stock.hob===1){s.stock={...s.stock};delete s.stock.hob}
    }
  }
  if(data.version<6)s.layout=L.settle(s.layout,s.plots).layout;
  if(!I.validStock(s.stock)||!I.canPlace(s,s.stock,s.land))return null;
  s.layout=s.layout.map(({k,u,v,r,s,n})=>k==='table'?{k,u,v,r,s,n}:{k,u,v,r,s});
  if(data.version===2){
    if(!Number.isSafeInteger(data.best)||data.best<0)return null;
    s.xp=I.convert(data.best);
  }
  if(Array.isArray(data.pendingTips)&&data.pendingTips.every(n=>Number.isSafeInteger(n)&&n>=0)){
    s.pendingTips=data.pendingTips.slice(0,s.stock.table);
  }
  return s;
}
function read(){
  try{
    const raw=localStorage.getItem(key);
    if(raw){
      const state=parseSave(raw);
      if(!state||JSON.parse(raw).version<state.version)localStorage.setItem(key+'-respaldo',raw);
      if(state)return state;
    }
  }catch{}
  return fresh();
}
function travel(entity, dt, speed){
  let left=speed*dt;
  while (entity.route.length){
    let [u,v]=entity.route[0], a=u-entity.u,b=v-entity.v,d=Math.hypot(a,b);
    if(Math.abs(b-a)>.002) entity.facing=b>a?1:-1;
    entity.back=a+b<0;
    if(d>left){ entity.u+=left*a/d; entity.v+=left*b/d; return false; }
    left-=d; entity.u=u; entity.v=v; entity.route.shift();
  }
  return true;
}
class Game {
  constructor(state=read(),emit=()=>{}){
    this.s=state; this.emit=emit; this.seq=0; this.combo=0; this.streak=0;
    this.t=0; this.timeSaved=0;
    this.offline=0;
    const away=Math.max(0,(Date.now()-state.savedAt)/1000);
    this.setup();
    this.resume(away);
  }
  resume(away){
    const state=this.s;
    state.fever=Math.max(0,state.fever-away);
    state.practice=state.practice.map(n=>Math.max(0,n-away));
    if(away>=60 && state.served>0){
      this.offline=Math.floor(this.rate()*Math.min(14400,away)/60*.25);
      this.offlineTime=Math.min(14400,away);
      state.cash+=this.offline; state.earned+=this.offline;
      this.save();
    }
  }
  waiter(){
    const [u,v]=L.center(this.plan.pickup);
    return {u,v,facing:1,route:[],job:null,delay:0};
  }
  setup(keep=false){
    const s=this.s,old=keep?this.seats:[];
    this.plan=L.plan(s.layout,s.land);
    const occupied=new Set(this.plan.live.map(p=>p.n));
    for(const a of old)if(!occupied.has(a.i)){s.cash+=a.tip;s.earned+=a.tip;}
    this.staff=Array.from({length:s.waiter?1+s.help:0},()=>this.waiter());
    this.seats=this.plan.live.map(data=>{
      const prev=old.find(a=>a.i===data.n);
      const seat={u:data.p.u+.5,v:data.p.v+.5,i:data.n,side:[-1,1,1,-1][data.chair.r],data};
      if(prev){
        Object.assign(prev,seat);
        if(prev.phase==='carry')prev.phase='ready';
        if(prev.phase==='walk'||prev.phase==='leave'){prev.phase='free';prev.timer=.45;}
        else if(prev.phase!=='free')this.placeGuest(prev);
        return prev;
      }
      return {...seat,tip:keep?0:s.pendingTips?.[data.n]||0,bounce:0,phase:'free',timer:data.n*.73};
    });
    if(keep)return;
    const ids=this.available();
    this.seats.slice(0,4).forEach((a,i)=>{
      this.spawn(a,undefined,ids[i%ids.length]);
      this.sit(a);
      if(i===1||i===2){a.phase='eat';a.timer=i===1?2.7:4.7;}
      else a.timer*=i===0?.51:.91;
    });
  }
  purchase(id){
    const item=I.items.get(id),s=this.s;
    if(!item||item.level>this.level||item.price>s.cash||(s.stock[id]||0)>=I.cap(id)||
      I.previous(s.stock,id)||I.surpassed(s.stock,id))return false;
    s.cash-=item.price;s.stock[id]=(s.stock[id]||0)+1;
    this.save();return true;
  }
  remodel(draft){
    const s=this.s,before=this.fame;
    if(!I.canPlace(draft,s.stock,s.land))return false;
    const {name,layout,floor,cloth,lamps,theme}=draft;
    Object.assign(s,{name:name.trim(),layout:layout.map(p=>({...p})),floor,cloth,lamps,theme});
    this.setup(true);this.save();
    if(this.fame>before)this.emit('fame',{fame:this.fame});
    return true;
  }
  save(){
    if(this.seats){const tips=Array(this.s.stock.table).fill(0);for(const a of this.seats)tips[a.i]=a.tip;this.s.pendingTips=tips;}
    this.s.savedAt=Date.now();
    try{localStorage.setItem(key,JSON.stringify(this.s));return true;}catch{return false;}
  }
  get fame(){return I.fameLevel(I.fame(this.s));}
  get arrivals(){return I.arrivals(this.s);}
  // Segundos que una mesa espera a su próximo cliente.
  get wait(){return MigaBalance.arrivalWait/this.arrivals;}
  get xp(){return this.s.xp}
  get level(){return levels.filter(n=>this.xp>=n).length;}
  get day(){return 1+Math.floor(this.s.clock/dayLength)}
  get demand(){return D.findIndex(d=>d.id===this.s.special)}
  get trending(){return this.demand===this.s.featured}
  nextDemand(){
    const list=this.available(),current=this.demand;
    const next=list.filter(i=>i!==current);
    this.s.special=this.day%3===0?'':D[next[(this.day-1)%next.length]??list[0]].id;
    this.emit('day',{dish:this.demand});
  }
  feature(i){
    if(!this.s.recipes[i])return false;
    this.s.featured=i;this.save();return true;
  }
  // Con el equipo completo, el bistró funciona sin que lo toquen.
  get auto(){return hires.every(k=>this.s[k]>0);}
  passive(kind){
    return D.reduce((sum,d,i)=>sum+(d.passive===kind&&this.s.recipes[i]?d.value*(1+this.s.mastery[i]*.2):0),0);
  }
  get power(){return (1+this.s.stars*bonusPerStar)*(1+this.passive('income'))*(this.s.fever>0?2+this.passive('rush'):1);}
  get duration(){return 8.2/((1+this.s.cook*.11)*(1+this.passive('cooking')));}
  // Nivel del equipo de cocina con el que se prepara cada plato.
  station(i){return stationOf(D[i].mini);}
  equip(i){return this.s[this.station(i)];}
  cookTime(i){return this.duration/(1+this.equip(i)*equipment.speed);}
  get speed(){return 2.1*(1+this.s.run*.09)*(1+this.passive('speed'));}
  get neighborhood(){return blocks[this.s.stars%blocks.length];}
  available(){return this.s.recipes.flatMap((n,i)=>n>0?[i]:[]);}
  clientele(){return G.flatMap((g,i)=>g.level<=this.level?[i]:[]);}
  orders(){
    const list=this.available(),special=this.s.featured;
    list.push(special);
    if(this.trending)list.push(special,special,special);
    return list;
  }
  price(i){
    const factor=this.s.featured===i?(this.trending?2:1.25):1;
    return Math.round(menu[i][1]*dishMultiplier(this.s.recipes[i])*this.power*factor*(1+this.s.mastery[i]*.1)*(1+this.equip(i)*equipment.value));
  }
  tipFor(amount,id){return Math.ceil(amount*(.4+this.s.jar*.08)*G[id].tip*(1+this.passive('tips')+this.s.coffee*equipment.tips));}
  rate(){
    if(!this.auto)return 0;
    const list=this.orders(),pool=this.clientele();
    const avg=list.reduce((sum,i)=>sum+this.price(i),0)/list.length;
    const time=list.reduce((sum,i)=>sum+this.cookTime(i),0)/list.length;
    const tip=pool.reduce((sum,id)=>sum+this.tipFor(avg,id),0)/pool.length;
    return Math.round((avg+tip*.44*.25*this.s.jar)*L.metrics(this.plan,this.speed,time,this.s.help,this.wait).plates*(this.trending?1.12:1));
  }
  cost(k,i){
    if(k==='dish')return D[i]?dishCost(i,this.s.recipes[i]):null;
    return Object.hasOwn(upgrades,k)?upgrades[k][1][this.s[k]]??null:null;
  }
  required(k,i){
    if(k==='dish')return menu[i]?.[3]??Infinity;
    return upgrades[k][2][this.s[k]]??1;
  }
  missing(k){return needs[k]&&!this.s[needs[k]]?needs[k]:'';}
  buy(k,i=0){
    const s=this.s,cost=this.cost(k,i);
    // Cada terreno se elige por su lado. El precio depende de cuántos ya compraste.
    const side=k!=='plots'?'':L.sides.includes(i)?i:L.sides.find(n=>!s.land.includes(n));
    if(side&&s.land.includes(side))return false;
    if(this.missing(k)||cost===null||cost>s.cash||this.level<this.required(k,i))return false;
    s.cash-=cost;
    if(k==='dish')s.recipes[i]++;
    else{
      if(k==='help'||k==='waiter')this.staff.push(this.waiter());
      if(k==='chef')for(const a of this.seats)if(a.phase==='order')a.phase='cook';
      if(k==='cashier')for(const a of this.seats)if(a.phase==='bill')this.pay(a);
      if(k==='cook')this.seats.filter(a=>a.phase==='cook').forEach(a=>{a.timer*= (1+s.cook*.11)/(1+(s.cook+1)*.11);});
      if(stations[k])for(const a of this.seats)if(a.phase==='cook'&&this.station(a.dish)===k)a.timer*=(1+s[k]*equipment.speed)/(1+(s[k]+1)*equipment.speed);
      s[k]++;
      if(side){s.land+=side;s.layout=L.extend(s.layout,side);this.setup(true);}
    }
    this.save();this.emit('buy',{k,i});return true;
  }
  job(){
    const s=this.s,j=errands[s.job];
    if(!j) return null;
    const [name,k,need,prize,info]=j;
    let count=({recipes:s.recipes.reduce((t,n)=>t+Math.max(n-1,0),0),known:s.known.filter(Boolean).length,
      tables:Math.max(0,this.plan.live.length-2),decor:Object.keys(s.stock).filter(id=>I.items.get(id).kind==='finish').length-4,
      flan:s.recipes[s.dishIds.indexOf('flan')],mila:s.recipes[s.dishIds.indexOf('milanesa')],cake:s.recipes[s.dishIds.indexOf('torta')]})[k]??s[k];
    return {name,info,count:Math.min(count,need),need,prize,ready:count>=need};
  }
  claim(){
    const j=this.job(); if(!j?.ready)return;
    this.s.cash+=j.prize;this.s.job++;this.save();this.emit('prize',j);
  }
  finishPractice(hits,i=this.s.featured){
    const s=this.s;
    if(s.practice[i]>0||!s.recipes[i]||!Number.isInteger(hits)||hits<0||hits>3)return;
    const reward=hits*this.price(i)*(hits===3?3:2);
    s.cash+=reward;s.earned+=reward;s.practice[i]=55;
    if(hits===3 && s.mastery[i]<5)s.mastery[i]++;
    this.charge(hits*4);this.save();
    return reward;
  }
  get canMove(){return this.level===levels.length && this.available().length===D.length &&
    this.s.cash>=openingCost && this.s.served>=MigaBalance.openingPlates;}
  move(){
    if(!this.canMove)return false;
    const {layout,stock,plots,land,xp,stars,known,theme,music,sfx,less,job,clock,name,floor,cloth,lamps,mastery,practice,waiter,chef,cashier,dough,oven,coffee}=this.s;
    this.s={...fresh(),layout,stock,plots,land,xp,stars:stars+1,known,theme,music,sfx,less,clock,name,floor,cloth,lamps,mastery,practice,waiter,chef,cashier,dough,oven,coffee,job:job===errands.length-1?job:0};
    if(this.day%3===0)this.s.special='';
    this.combo=0;this.streak=0;this.setup();this.save(); this.emit('moved',{});return true;
  }
  spawn(a,variant,dish){
    const same=this.seats.filter(b=>b!==a&&b.phase!=='free').map(b=>b.cat.variant);
    const allowed=this.clientele(),unique=allowed.filter(i=>!same.includes(i)),pool=unique.length?unique:allowed;
    variant??=pool[Math.floor(Math.random()*pool.length)];
    const list=this.orders();
    a.dish=dish??list[Math.floor(Math.random()*list.length)];
    a.phase='walk';a.helped=false;a.express=false;a.ticket=++this.seq;
    const [start,...route]=a.data.guestPath;
    a.cat={u:start[0],v:start[1],variant,facing:1,back:true,route};
  }
  placeGuest(a){
    const [u,v]=L.center(a.data.chair),r=a.data.chair.r;
    Object.assign(a.cat,{u,v,facing:r===0||r===3?1:-1,back:r>=2,route:[]});
  }
  sit(a){
    a.phase=this.s.chef?'cook':'order';a.timer=this.cookTime(a.dish);this.placeGuest(a);
  }
  charge(n){
    if(this.s.fever>0||this.s.charge>=100)return;
    this.s.charge=Math.min(100,this.s.charge+n*(1+this.passive('charge')));
    if(this.s.charge===100)this.emit('ready',{});
  }
  rush(){
    if(this.s.charge<100 || this.s.fever>0)return false;
    this.s.charge=0; this.s.fever=20; this.s.rush++; this.emit('rush',{});this.save();return true;
  }
  collect(a){
    if(!a?.tip)return false;
    this.combo=this.combo?Math.min(3,this.combo+.5):1;this.streak=10;
    const amount=Math.round(a.tip*this.combo);
    this.s.cash+=amount;this.s.earned+=amount; this.s.tips++;
    a.tip=0;this.charge(9);this.emit('tip',{a,amount,combo:this.combo});return true;
  }
  tap(a){
    if(!a||a.phase==='free'||a.phase==='walk'||a.phase==='leave')return false;
    if(a.lastTap!=null&&this.t-a.lastTap<.12)return false;
    a.lastTap=this.t;a.bounce=1;
    if(a.phase==='bill'){this.pay(a);this.collect(a);return true;}
    if(a.phase==='order'||a.phase==='ready'&&!this.s.waiter){
      this.s.touch++;a.helped=true;this.charge(4);
      if(a.phase==='ready')this.serve(a);
      else{a.phase='cook';this.emit('tap',{a});}
      return true;
    }
    if(a.phase==='cook'||a.phase==='ready'||a.phase==='carry'){
      this.s.touch++; a.helped=true; this.charge(4);
      if(a.phase==='cook'){
        a.timer-=2.3;if(a.timer<=0){a.phase='ready';a.timer=0;}
      }else{
        a.express=true;
      }
    }else if(a.phase==='eat'){a.timer-=1.4;a.helped=true;this.charge(2);}
    this.emit('tap',{a});return true;
  }
  serve(a){
    a.phase='eat'; a.timer=5.25; a.bounce=1;this.emit('serve',{a});
  }
  returnToBar(w){
    w.route=w.job.data.path.slice(0,-1).reverse();w.job=null;w.delay=.48;
  }
  pay(a){
    const s=this.s,id=a.cat.variant;
    const amount=this.price(a.dish),level=this.level;
    s.xp++;
    s.cash+=amount;s.earned+=amount; s.served++;s.sold[a.dish]++;s.known[id]++;
    this.charge(2);
    if(a.helped||Math.random()<.44){
      const tip=this.tipFor(amount,id);
      a.tip+=tip;
      if(s.jar && !a.helped && Math.random()<s.jar*.25){
        s.cash+=a.tip;s.earned+=a.tip;this.emit('autoTip',{a,amount:a.tip});a.tip=0;
      }
    }
    a.phase='leave';a.cat.route=a.data.guestPath.slice(0,-1).reverse();
    this.emit('pay',{a,amount,first:s.known[id]===1});
    if(this.level>level)this.emit('level',{level:this.level});
  }
  tick(dt){
    const s=this.s;this.t+=dt;this.streak=Math.max(0,this.streak-dt);if(!this.streak)this.combo=0;
    const day=this.day;s.clock+=dt;
    if(day!==this.day)this.nextDemand();
    for(let i=0;i<s.practice.length;i++)if(s.practice[i])s.practice[i]=Math.max(0,s.practice[i]-dt); s.fever=Math.max(0,s.fever-dt);
    const step=dt*(s.fever>0?1.58:1)*(this.trending?1.12:1);
    this.timeSaved+=dt; if(this.timeSaved>6){this.save();this.timeSaved=0;}
    for(const a of this.seats){
      a.bounce=Math.max(0,a.bounce-dt*3.8);
      switch(a.phase){
        case 'free': if((a.timer-=step)<=0)this.spawn(a);break;
        case 'walk': if(travel(a.cat,step,2.8))this.sit(a);break;
        case 'cook': if((a.timer-=step)<=0){a.phase='ready';a.timer=0;}break;
        case 'eat': if((a.timer-=step)<=0){if(s.cashier)this.pay(a);else{a.phase='bill';a.timer=0;this.emit('bill',{a});}}break;
        case 'leave': if(travel(a.cat,step,3.2)){a.phase='free';a.timer=this.wait*(.7+.6*Math.random());}break;
      }
    }
    for(const w of this.staff){
      const delta=step*(w.job?.express?1.65:1);
      if(w.delay>0){w.delay-=delta;continue;}
      if(w.route.length||w.job){
        if(travel(w,delta,this.speed)&&w.job){this.serve(w.job);this.returnToBar(w);}
      }else{
        const a=this.seats.filter(p=>p.phase==='ready').sort((a,b)=>a.ticket-b.ticket)[0];
        if(a){w.job=a;a.phase='carry';w.delay=.72;w.route=a.data.path.slice(1);}
        else{w.facing=1;w.back=false;}
      }
    }
  }
}
root.Miga={Game,menu,guests,themes,upgrades,levels,errands,fresh,key,dayLength,blocks,parseSave};
})(typeof window==='undefined'?globalThis:window);

