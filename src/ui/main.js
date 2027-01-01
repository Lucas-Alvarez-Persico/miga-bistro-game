// Interfaz, cámara y respuesta a los gestos. Sin librerías ni servidor.
(()=>{
'use strict';
const $=id=>document.getElementById(id),all=sel=>document.querySelectorAll(sel);
const {Game,menu,guests,levels,errands,upgrades,blocks}=Miga;
const {openingCost,bonusPerStar,dishCap,stations,equipment}=MigaBalance;
const scene=$('scene'),ctx=scene.getContext('2d',{alpha:false}),sound=MigaAudio;
const fmt=n=>Math.round(n).toLocaleString('es-AR');
const short=n=>n<1e6?fmt(n):(n/1e6).toLocaleString('es-AR',{maximumFractionDigits:2})+' M';
const put=(id,s)=>{if($(id)._value!==s){$(id)._value=s;$(id).innerHTML=s;}};
const v={panX:0,panY:0,zoom:1,hits:[],hover:''};
let page='',returnFocus=null,toastTime=0,stamp=0,anim=0,hiddenAt=0,down=null,pending=null;
let game=new Game(undefined,event);
function transform(){
  const {sw:w,sh:h,fit,zoom}=v,{U,V}=MigaLayout.size(game.s.land),extra=U+V-20;
  v.k=fit*zoom;
  const maxX=Math.max(0,((1560+extra*63)*v.k-w)/2+56),maxY=Math.max(0,((990+extra*30)*v.k-h)/2+65);
  v.panX=Math.max(-maxX,Math.min(maxX,v.panX));v.panY=Math.max(-maxY,Math.min(maxY,v.panY));
  if(v.lots){
    // Al elegir un terreno entran todas las parcelas que quedan.
    const b=lotsBox(U,V);
    v.ox=w*.5+v.panX-(b.left+b.right)/2*v.k;v.oy=h*.5+v.panY-(b.top+b.bottom)/2*v.k-(w<576?10:30);
    return;
  }
  // Con el salón abierto, el encuadre incluye la cocina del fondo.
  v.ox=w*.5+v.panX+(U-V+(v.design?0:3))*31.5*v.k;
  v.oy=h*.5-((v.design?212:166)+extra*15)*v.k+v.panY-(v.design?0:(w<576?20:Math.min(33,h*.042)));
}
function resize(){
  const w=innerWidth,h=innerHeight,dpr=Math.min(2,devicePixelRatio||1);
  scene.width=w*dpr;scene.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  Object.assign(v,{w,h,sw:w,sh:h,dpr,fit:Math.min(w/(w<576?1050:1560),h/(w<576?1000:1060))});
  if(w/h<.83)v.fit=Math.min(h/1050,Math.max(w/1110,.54));
  if(v.design){
    const tray=$('workbench').getBoundingClientRect();
    if(w<=760)v.sh=tray.top;else v.sw=tray.left;
    v.fit=Math.max(.29,Math.min(v.sw/1340,(v.sh-96)/854));
  }
  const {U,V}=MigaLayout.size(game.s.land);
  v.fit*=23/(U+V+3);
  if(v.lots){
    const b=lotsBox(U,V);
    v.fit=Math.min((w-(w<576?0:60))/(b.right-b.left),(h-190)/(b.bottom-b.top));
  }
  transform();
}
function zoomBy(f,x=v.sw*.5,y=v.sh*.5){
  const z=Math.max(.7,Math.min(v.design?3.4:2.1,v.zoom*f));
  v.panX+=(x-v.sw*.5-v.panX)*(1-z/v.zoom);
  v.panY+=(y-v.sh*.5-v.panY+(v.design?0:Math.min(33,v.h*.042)))*(1-z/v.zoom);
  v.zoom=z;transform();
}
function center(){v.panX=v.panY=0;v.zoom=1;transform()}
function pos(a,y=0,x=0){
  const p=MigaArt.P(a.u,a.v);
  return [v.ox+(p[0]+x)*v.k,v.oy+(p[1]+y)*v.k];
}
function toast(s,ms=2400){
  $('toast').textContent=s;$('toast').classList.add('visible');
  clearTimeout(toastTime);toastTime=setTimeout(()=>$('toast').classList.remove('visible'),ms);
}
function effect(node,x,y,frames,ms,delay=0){
  node.style.left=x+'px';node.style.top=y+'px';$('effects').append(node);
  const a=node.animate(frames,{duration:ms,easing:'ease-out',fill:'both',delay});
  a.onfinish=()=>node.remove();
}
function burst(x,y,n=13){
  if(game.s.less)return;
  for(let i=0;i<n;i++){
    const a=Math.random()*6.28,d=27+Math.random()*80,dx=Math.cos(a)*d,dy=Math.sin(a)*d;
    const node=document.createElement('i');
    node.style.background=['#fff69c','#ffbe2d','#ff8073','#79deae','#fffdee'][i%5];
    effect(node,x,y,[{opacity:0,transform:'scale(0)'},{offset:.22,opacity:1,transform:'translate('+dx*.53+'px,'+(dy*.6-33)+'px) rotate(80deg)'},{opacity:0,transform:'translate('+dx+'px,'+(dy+57)+'px) rotate(280deg)'}],550+Math.random()*500);
  }
}
function cashEffect(a,amount,tip=false){
  if(page)return;
  const [x,y]=pos(a,tip?-78:-102,tip?a.side*81:0);
  const node=document.createElement('span');node.innerHTML=icon('coin')+'+'+fmt(amount);
  if(tip){node.style.color='#ffdc53';burst(x,y,10);}
  effect(node,x,y,[{opacity:0,transform:'translate(-50%,0) scale(.62)'},{opacity:1,transform:'translate(-50%,-15px) scale(1.15)',offset:.22},{opacity:1,transform:'translate(-50%,-33px)',offset:.64},{opacity:0,transform:'translate(-50%,-55px)'}],1000);
  if(game.s.less)return;
  const target=$('cash').getBoundingClientRect();
  for(let i=0;i<(tip?4:1);i++){
    const n=document.createElement('span');n.innerHTML=icon('coin');
    const dx=target.x-x,dy=target.y-y;
    effect(n,x,y,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'translate('+(dx*.12+Math.random()*50-25)+'px,'+(dy*.36-46)+'px) scale(.85)',offset:.4},{opacity:.95,transform:'translate('+dx+'px,'+dy+'px) scale(.58)'}],640,160+i*55);
  }
}
function event(type,data){
  const {a,amount,combo,level}=data;
  switch(type){
    case 'tap': sound.play('tap');burst(...pos(a,a.phase==='eat'?-67:-136),5);break;
    case 'tip': sound.play(combo>1?'combo':'coin');cashEffect(a,amount,true);break;
    case 'autoTip': cashEffect(a,amount,true);break;
    case 'pay': sound.play('coin');cashEffect(a,amount);break;
    case 'serve': sound.play('serve');break;
    case 'bill': sound.play('pop');break;
    case 'ready': sound.play('pop'); toast('¡Campana lista! Activá la hora pico.');break;
    case 'rush': sound.play('bell');burst(v.w*.5,v.h*.44,35);toast('¡Hora pico! Cobrás el doble durante 20 s.');break;
    case 'day':{
      const arrival=MigaClimate.arrival(game.day);
      toast((arrival?arrival+' · ':'')+(data.dish<0?'Día tranquilo. Elegí tu especial libremente':'Hoy piden '+menu[data.dish][0]+'. Revisá tu especial'),arrival?4800:3600);break;
    }
    case 'level':
      sound.play('level');burst(v.w*.5,v.h*.42,45);
      toast('¡Nivel '+level+'! '+(MigaContent.dishes.find(d=>d.level===level)?.name||'Nuevos vecinos')+' disponible',3500);
      break;
    case 'fame': sound.play('level');burst(v.w*.5,v.h*.42,35);toast('¡Fama '+data.fame+'! Los clientes llegan más rápido',3200);break;
    case 'buy': sound.play('buy');break;
    case 'prize': sound.play('combo');toast('¡Encargo listo! +'+fmt(data.prize)+' monedas');burst(156,115,22);break;
    case 'moved': sound.play('level');center();burst(v.w*.5,v.h*.42,50);toast('¡Abrimos en '+game.neighborhood+'! +50 % por estrella');break;
  }
}
function syncSound(){
  const s=game.s;
  sound.setMusic(s.music);sound.setSfx(s.sfx);put('volume',icon(s.music||s.sfx?'sound':'mute'));
  document.body.classList.toggle('reduce',s.less);
}
const times=n=>n.toLocaleString('es-AR',{maximumFractionDigits:2});
function hud(){
  const s=game.s,lv=game.level,j=game.job();
  const label=s.name+' Bistró',el=document.querySelector('.name');
  if(el.textContent!==label){
    el.textContent=label;
    el.style.fontSize=s.name.length>6?'clamp(12px,2vw,18px)':'';
  }
  put('cash',short(s.cash)); put('balance',icon('coin')+short(s.cash));put('lvl',icon('star')+'Nv. '+lv);
  const need=levels[lv]-levels[lv-1],done=game.xp-levels[lv-1];
  $('xp').style.width=(need?100*done/need:100)+'%';put('xptext',need?(need>999?Math.floor(100*done/need)+' %':done+' / '+need):'Máx.');
  put('fame','<span>Fama '+game.fame+'</span> Llegadas ×'+times(game.arrivals));
  put('day',icon((s.clock%300)>198?'moon':'sun')+'Día '+(1+Math.floor(s.clock/300))+(MigaClimate.active.length>1?'<span class="season">· '+MigaClimate.read(s.clock).label+'</span>':''));
  const hot=game.demand;
  $('demand').hidden=hot<0;
  if(hot>=0){
    $('demand').classList.toggle('matched',game.trending);
    put('demand','<span>'+(game.trending?'★ Especial ×2':'Hoy piden')+'</span> '+menu[hot][0]);
  }
  if(page==='menu')refreshPractice();
  $('task').classList.toggle('ready',!!j?.ready);
  put('goal',j?(j.ready?'¡Cobrá tu premio!':j.name):'Todos los encargos');
  put('progress',j?(j.ready?'+'+fmt(j.prize):j.count+'/'+j.need):'✓');
  $('rush').classList.toggle('charged',s.charge>=100||s.fever>0);
  $('rush').style.setProperty('--fill',(s.fever>0?s.fever*5:s.charge)+'%');
  put('belltext',s.fever>0?'×2 · '+Math.ceil(s.fever)+' s':s.charge>=100?'¡A full!':'Hora pico');
  $('combo').style.display=game.combo>1?'block':'none';
  if(game.combo>1)put('combo','Propinas ×'+game.combo.toLocaleString('es-AR')+' · '+Math.ceil(game.streak)+' s');
  const can=(k,i)=>game.cost(k,i)>0&&game.cost(k,i)<=s.cash&&game.required(k,i)<=lv;
  document.querySelector('nav [data-panel=menu]').classList.toggle('badge',menu.some((_,i)=>!s.recipes[i]&&can('dish',i)));
  document.querySelector('nav [data-panel=team]').classList.toggle('badge',[...MigaBalance.hires,...Object.keys(stations)].some(k=>can(k,0)));
  document.querySelector('nav [data-panel=room]').classList.toggle('badge',can('plots',0));
  document.querySelector('nav [data-panel=hood]').classList.toggle('badge',game.canMove);
  if(page)all('.tile[data-k]').forEach(b=>b.classList.toggle('can',affordable(b.dataset.k,+b.dataset.i)));
  if(page)all('.buy[data-cost]').forEach(b=>b.classList.toggle('short',s.cash<+b.dataset.cost));
}
function thumbnail(node){
  const id=+node.dataset.n;
  const c=node.getContext('2d');c.clearRect(0,0,node.width,node.height);
  if(node.dataset.piece){
    const k=node.dataset.piece;c.save();c.lineJoin=c.lineCap='round';c.translate(100,k==='table'?158:182);c.scale(k==='table'?1.35:1.5,k==='table'?1.35:1.5);
    MigaSprites.piece(c,{k,r:0,s:0},0,0,{theme:game.s.theme,cloth:game.s.cloth,rotation:0,style:0,dish:null,time:1});c.restore();
  }else if(stations[node.dataset.img])MigaArt.station(c,node.dataset.img,id,game.s.theme);
  else if(node.dataset.img==='dish')window.drawDish(c,id,100,106,189,0);
  else window.drawCat(c,100,193,{role:node.dataset.img,variant:id,facing:1,action:'idle',scale:node.dataset.img==='chef'?1.5:1.7,time:1});
}
function thumb(type,n){return '<canvas data-img="'+type+'" data-n="'+n+'" width="200" height="200"></canvas>'}
const pieceThumb=k=>'<canvas data-img="piece" data-piece="'+k+'" width="200" height="200"></canvas>';
function btn(label,action,cls='claim'){return '<button class="'+cls+'" data-action="'+action+'">'+label+'</button>'}
function panelBtn(label,name,cls='claim'){return '<button class="'+cls+'" data-panel="'+name+'">'+label+'</button>'}
// Los menús de la barra comparten un esquema: arriba, la vitrina con lo elegido; abajo, tarjetas casi sin texto.
const chosen={menu:null,team:'waiter',help:0,hood:-1};
const chip=(art,text,cls='')=>'<span class="chip '+cls+'">'+art+text+'</span>';
const pips=(n,max)=>'<span class="pips">'+Array.from({length:max},(_,i)=>'<i'+(i<n?' class="on"':'')+'></i>').join('')+'</span>';
function showcase(art,name,kicker,body,actions,cls=''){
  return '<section class="showcase '+cls+'"><div class="stage">'+art+'</div><div class="about"><small>'+kicker+'</small><h3>'+name+'</h3>'+body+'</div><div class="deal">'+actions+'</div></section>';
}
// Una tarjeta para elegir. La flecha verde avisa que la mejora se puede pagar.
function tile(group,id,art,name,state,{k=id,i=0,cls=''}={}){
  const on=chosen[group]===id;
  return '<button class="tile '+cls+(on?' on':'')+'" aria-pressed="'+on+'" data-action="choose" data-group="'+group+'" data-id="'+id+'" data-k="'+k+'" data-i="'+i+'">'+
    MigaSprites.picture('mejorar')+'<span class="art">'+art+'</span><b>'+name+'</b><small>'+state+'</small></button>';
}
const affordable=(k,i=0)=>game.cost(k,i)>0&&game.cost(k,i)<=game.s.cash&&game.required(k,i)<=game.level&&!game.missing(k);
// El botón de compra de la vitrina, o el motivo por el que todavía no se puede.
function deal(k,i,verb){
  const cost=game.cost(k,i),lv=game.required(k,i),need=game.missing(k);
  if(cost===null)return '<span class="buy max">'+icon('check')+(k==='help'||MigaBalance.hires.includes(k)?'En el equipo':'Al máximo')+'</span>';
  if(need)return '<span class="buy lock">'+icon('lock')+'Falta '+{chef:'el chef',waiter:'el mozo'}[need]+'</span>';
  if(game.level<lv)return '<span class="buy lock">'+icon('lock')+'Nivel '+lv+'</span>';
  return '<button class="buy" data-action="buy" data-k="'+k+'" data-i="'+i+'" data-cost="'+cost+'">'+verb+icon('coin')+short(cost)+'</button>';
}
const percent=n=>'+'+Number((n*100).toFixed(1)).toLocaleString('es-AR')+' %';
const staff={
  waiter:['Tito','Mozo','Lleva los platos a la mesa.',()=>thumb('waiter',2)],
  chef:['Coco','Chef','Cocina cada pedido.',()=>thumb('chef',0)],
  cashier:['Olivia','Cajera','Cobra cada mesa.',()=>thumb('waiter',1)],
  help:['Lola','Segunda moza','Sirve a la par de Tito.',()=>thumb('waiter',8)],
  cook:['Ritmo','Mejora del chef','Coco cocina más rápido.',()=>icon('chef'),n=>n*.11],
  run:['Servicio','Mejora de los mozos','Los mozos caminan más rápido.',()=>icon('route'),n=>n*.09],
  jar:['Frasco','Propinas','Junta propinas sin que toques.',()=>icon('jar'),n=>n*.25]
};
const crewGroups=[['Gatos',['waiter','chef','cashier','help']],['Cocina',Object.keys(stations)],['Mejoras',['cook','run','jar']]];
// Cómo está hoy y cómo queda con la mejora.
const change=(now,next)=>'<span class="change">'+(now&&next?percent(now)+'<i>›</i>':'')+'<b>'+percent(next||now)+'</b></span>';
function crewTile(k){
  const n=game.s[k],max=game.cost(k)===null,lv=game.required(k),need=game.missing(k);
  const closed=!max&&(need||game.level<lv),person=k==='help'||MigaBalance.hires.includes(k);
  const state=max?(person?'En turno':'Máximo'):closed?icon('lock')+(need?{chef:'Chef',waiter:'Mozo'}[need]:'Nv. '+lv):person?'Disponible':'Nv. '+(n+1);
  return tile('team',k,stations[k]?thumb(k,n):staff[k][3](),stations[k]?.name||staff[k][0],state,{cls:closed?'closed':max?'done':''});
}
function crewShowcase(k){
  const n=game.s[k],max=game.cost(k)===null;
  if(stations[k]){
    const {name,tiers}=stations[k],rate=m=>change(n*m,max?0:(n+1)*m);
    const dishes=menu.map((_,i)=>i).filter(i=>game.station(i)===k);
    return showcase(thumb(k,max?n:n+1),max?tiers[n]:tiers[n+1],max?name:name+' · Lo que sigue',
      pips(n,tiers.length-1)+'<dl><dt>Velocidad</dt><dd>'+rate(equipment.speed)+'</dd><dt>Precio</dt><dd>'+rate(equipment.value)+'</dd>'+
      (k==='coffee'?'<dt>Propinas</dt><dd>'+rate(equipment.tips)+'</dd>':'')+'</dl>',
      '<span class="serves" title="'+dishes.map(i=>menu[i][0]).join(', ')+'">'+dishes.map(i=>thumb('dish',i)).join('')+'</span>'+deal(k,0,'Mejorar'),'gear');
  }
  const [name,role,line,art,gain]=staff[k];
  return showcase(art(),name,role,'<p>'+line+'</p>'+(gain?change(gain(n),max?0:gain(n+1)):''),
    (gain?pips(Math.round(n/upgrades[k][1].length*5),5):'')+deal(k,0,gain?'Mejorar':'Contratar'),gain?'tool':'cat');
}
// Tres pestañas. Cada una abre en lo primero que se puede comprar.
function teamPanel(){
  const [,keys]=crewGroups.find(([,keys])=>keys.includes(chosen.team));
  return '<div class="tabs">'+crewGroups.map(([name,list])=>{
    const ready=list.find(k=>affordable(k));
    return '<button data-action="choose" data-group="team" data-id="'+(list===keys?chosen.team:ready||list[0])+'" aria-pressed="'+(list===keys)+'" class="'+(list===keys?'on':'')+'">'+name+(ready&&list!==keys?MigaSprites.picture('mejorar'):'')+'</button>';
  }).join('')+'</div>'+crewShowcase(chosen.team)+'<div class="tiles'+(keys.length===3?' three':'')+'">'+keys.map(crewTile).join('')+'</div>';
}
// El salón se presenta con una foto del local, tomada de la escena que está detrás.
function snapshot(node){
  const {U,V}=MigaLayout.size(game.s.land),c=node.getContext('2d'),q=scene.width/v.w;
  const wide=Math.min((U+V+3)*63*.94*v.k,v.w),high=Math.min(wide*node.height/node.width,v.h);
  const [x,y]=MigaArt.P(U/2,V/2-1.5,62),clamp=(n,max)=>Math.max(0,Math.min(max,n));
  c.drawImage(scene,clamp(v.ox+x*v.k-wide/2,v.w-wide)*q,clamp(v.oy+y*v.k-high/2,v.h-high)*q,wide*q,high*q,0,0,node.width,node.height);
}
const medal=(art,value,label)=>'<div class="medal">'+art+'<b>'+value+'</b><small>'+label+'</small></div>';
const door=(art,label,attrs,cls='')=>'<button class="door '+cls+'" '+attrs+'>'+art+label+'</button>';
function roomPanel(){
  const s=game.s,{U,V}=MigaLayout.size(s.land),points=MigaInventory.fame(s),goal=MigaBalance.fame[game.fame],cat=MigaInventory.lucky(s.stock);
  return '<div class="photo"><canvas data-photo width="1000" height="430"></canvas></div>'+
    '<div class="fame"><span>'+icon('star')+'Fama '+game.fame+'</span><div class="bar"><i style="width:'+(goal?Math.min(100,100*points/goal):100)+'%"></i><em>'+(goal?points+' / '+goal:'Máxima')+'</em></div></div>'+
    '<div class="medals">'+medal(pieceThumb('table'),game.seats.length,game.seats.length===1?'Mesa':'Mesas')+medal(icon('route'),U*V,'Casillas')+
    medal(cat?pieceThumb(cat):thumb('guest',3),'×'+times(game.arrivals),'Llegadas')+'</div>'+
    '<div class="doors">'+door(icon('sofa'),'Editar','data-action="decorate"','main')+
    (game.cost('plots')===null?'':door(MigaSprites.picture('mejorar'),'Ampliar','data-action="lots"'))+door(icon('barrio'),'Visitas','data-panel="friends"')+'</div>';
}
const ring=(art,now,goal,label,text)=>'<div class="goal'+(now>=goal?' done':'')+'"><div class="ring" style="--part:'+Math.min(100,100*now/goal)+'%">'+art+'</div><b>'+(now>=goal?icon('check'):text)+'</b><small>'+label+'</small></div>';
const nextStop=()=>blocks[(game.s.stars+1)%blocks.length];
const trip=()=>'<div class="trip"><div class="stop">'+icon('barrio')+'<b>'+game.neighborhood+'</b></div><div class="way">'+icon('star')+'<small>+50 % de ingresos</small></div><div class="stop next">'+icon('barrio')+'<b>'+nextStop()+'</b></div></div>';
function hoodPanel(){
  const s=game.s,i=chosen.hood,g=MigaContent.guests[i],met=s.known[i],next=nextStop();
  return trip()+
    (game.canMove?panelBtn(icon('star')+'Abrir en '+next,'move'):'<div class="goals">'+
      ring(icon('star'),game.level,levels.length,'Nivel',game.level+'/'+levels.length)+
      ring(icon('book'),game.available().length,menu.length,'Recetas',game.available().length+'/'+menu.length)+
      ring(icon('bell'),s.served,MigaBalance.openingPlates,'Platos',fmt(s.served)+'/'+fmt(MigaBalance.openingPlates))+
      ring(icon('coin'),s.cash,openingCost,'Monedas',Math.floor(100*s.cash/openingCost)+' %')+'</div>')+
    '<h2>Vecinos <em>'+s.known.filter(Boolean).length+'/'+guests.length+'</em></h2>'+
    '<div class="faces">'+MigaContent.guests.map(({name},n)=>'<button class="face'+(s.known[n]?'':' unknown')+(n===i?' on':'')+'" aria-pressed="'+(n===i)+'" aria-label="'+(s.known[n]?name:'Vecino por conocer')+'" data-action="choose" data-group="hood" data-id="'+n+'">'+thumb('guest',n)+'</button>').join('')+'</div>'+
    '<div class="bio">'+(!g?'<p>Tocá un vecino para conocerlo.</p>':met?'<div><h3>'+g.name+'</h3><p>'+g.description+'</p></div>'+chip(icon('coin'),'×'+times(g.tip),'tip'):
      '<p>'+(game.level<g.level?'Te visita desde el nivel '+g.level+'.':'Todavía no vino. ¡Ya va a pasar!')+'</p>')+'</div>';
}
// El dibujo de cada encargo sale de lo que pide.
const errandArt={served:()=>thumb('dish',0),recipes:()=>icon('book'),tips:()=>icon('coin'),waiter:()=>thumb('waiter',2),rush:()=>icon('bell'),tables:()=>pieceThumb('table'),
  chef:()=>thumb('chef',0),flan:()=>thumb('dish',3),cashier:()=>thumb('waiter',1),help:()=>thumb('waiter',8),decor:()=>icon('sofa'),known:()=>thumb('guest',3),
  mila:()=>thumb('dish',6),cake:()=>thumb('dish',7),plots:()=>MigaSprites.picture('mejorar'),stars:()=>icon('star')};
const meter=(now,goal,text)=>'<div class="bar"><i style="width:'+Math.min(100,100*now/goal)+'%"></i><em>'+text+'</em></div>';
// Una tarjeta que solo informa.
const card=(art,name,state)=>'<div class="tile fixed"><span class="art">'+art+'</span><b>'+name+'</b>'+(state?'<small>'+state+'</small>':'')+'</div>';
function taskPanel(){
  const j=game.job(),n=game.s.job,next=errands.slice(n+1,n+4);
  return (j?showcase(errandArt[errands[n][1]](),j.name,'Encargo '+(n+1)+' de '+errands.length,'<p>'+j.info+'</p>'+meter(j.count,j.need,fmt(j.count)+' / '+fmt(j.need)),
      j.ready?'<button class="buy" data-action="claim">Cobrar'+icon('coin')+fmt(j.prize)+'</button>':'<span class="buy max">Premio'+icon('coin')+fmt(j.prize)+'</span>','tool'):
    showcase(icon('star'),'¡Todos listos!',errands.length+' encargos','<p>Seguí sumando estrellas en cada barrio.</p>',panelBtn('Ver el barrio','hood','buy'),'tool'))+
    (next.length?'<h2>Los que siguen</h2><div class="tiles three tall">'+next.map(([name,k,,prize])=>card(errandArt[k](),name,icon('coin')+short(prize))).join('')+'</div>':'');
}
function profilePanel(){
  const s=game.s,lv=game.level,from=levels[lv-1],to=levels[lv],bonus=Math.round(100*((1+bonusPerStar*s.stars)*(1+game.passive('income'))-1));
  const best=game.available().sort((a,b)=>s.sold[b]-s.sold[a]).slice(0,4);
  return showcase(thumb('chef',0),'Nivel '+lv,game.neighborhood+' · Día '+(Math.floor(s.clock/300)+1),
      meter(to?game.xp-from:1,to?to-from:1,to?fmt(game.xp-from)+' / '+fmt(to-from)+' clientes':'Nivel máximo'),'','cat slim')+
    '<div class="medals">'+medal(thumb('dish',s.featured),short(s.served),'Platos')+medal(icon('coin'),short(s.earned),'Ganado')+medal(icon('jar'),short(s.tips),'Propinas')+
      medal(icon('bell'),fmt(s.rush),'Horas pico')+medal(icon('star'),'+'+bonus+' %','Ventas')+medal(icon('moon'),game.auto?short(game.rate()):'—','Por minuto')+'</div>'+
    '<h2>Los más pedidos</h2><div class="tiles">'+best.map(i=>card(thumb('dish',i),shortDish(menu[i][0]),short(s.sold[i]))).join('')+'</div>'+
    '<div class="doors">'+door(icon('note'),'Encargos','data-panel="task"')+door(icon('barrio'),'Barrio','data-panel="hood"')+'</div>';
}
// Cómo jugar: un tema por tarjeta, con una o dos frases cortas.
const flow=steps=>'<div class="flow">'+steps.map(([name,label])=>'<span>'+MigaSprites.picture(name)+label+'</span>').join('<i>›</i>')+'</div>';
const lessons=[
  ['Atender',()=>thumb('guest',3),'Tocá la mesa en cada paso.',()=>flow([['pedir','Cociná'],['listo','Serví'],['coin','Cobrá']])],
  ['Equipo',()=>thumb('waiter',2),'El mozo, el chef y la cajera hacen cada paso por vos. Tus toques los apuran.'],
  ['Propinas',()=>icon('coin'),'Ayudá en una mesa para ganar propina. Juntalas antes de 10 segundos y se multiplican hasta ×3.'],
  ['Hora pico',()=>icon('bell'),'Ayudar y juntar propinas llena la campana. Tocala cuando brille: cobrás el doble por 20 segundos.'],
  ['Recetas',()=>thumb('dish',0),'Practicá: tres aciertos mejoran el plato. Cada cinco niveles vale 1,5 veces más.'],
  ['Favorito',()=>icon('sun'),'Destacá en la Carta el plato que piden hoy y vale el doble. Los otros días, el especial suma un 25 %.'],
  ['Cocina',()=>thumb('oven',2),'Tocá la cocina para mejorar sus equipos. La flecha verde avisa que te alcanza.'],
  ['Fama',()=>icon('sofa'),'Los adornos dan fama y atraen clientes. Cuentan los dos mejores modelos de cada grupo; las copias no suman.'],
  ['Pasillos',()=>icon('route'),'Dejá caminos cortos entre la barra y las mesas: el mozo sirve más rápido.'],
  ['Niveles',()=>icon('star'),'Cada cliente suma experiencia. Al subir de nivel llegan recetas, vecinos y mejoras.'],
  ['Ausencia',()=>icon('moon'),'Con el mozo, el chef y la cajera, el bistró junta un cuarto de su ingreso sin vos, hasta por 4 horas.'],
  ['Cámara',()=>icon('fit'),'Arrastrá para moverte. Acercate con la rueda o con dos dedos.',()=>'<div class="keys"><kbd>1 a 0</kbd>Mesas<kbd>Espacio</kbd>Hora pico</div>']
];
function helpPanel(){
  const i=chosen.help,[name,art,text,extra]=lessons[i],last=i===lessons.length-1;
  return showcase(art(),name,(i+1)+' de '+lessons.length,'<p>'+text+'</p>'+(extra?extra():''),
      last?btn('¡A cocinar!','back','buy'):'<button class="buy" data-action="choose" data-group="help" data-id="'+(i+1)+'">Siguiente</button>','tool guide')+
    '<div class="tiles lessons">'+lessons.map(([name,art],n)=>tile('help',n,art(),name,'',{k:''})).join('')+'</div>';
}
function movePanel(){
  const s=game.s;
  return trip()+
    '<h2>Te llevás</h2><div class="tiles keep">'+[[thumb('chef',0),'Gatos'],[thumb('oven',s.oven),'Cocina'],[icon('sofa'),'Salón'],[icon('star'),'Nivel'],[icon('chef'),'Maestría'],[thumb('guest',3),'Vecinos']].map(([art,name])=>card(art,name,'')).join('')+'</div>'+
    '<h2>Empezás de nuevo</h2><div class="tiles keep lose">'+[[icon('coin'),'Monedas'],[icon('book'),'Recetas'],[icon('note'),'Encargos'],[s.help?thumb('waiter',8):MigaSprites.picture('mejorar'),s.help?'Lola y mejoras':'Mejoras']].map(([art,name])=>card(art,name,'')).join('')+'</div>'+
    '<div class="deal">'+panelBtn('Todavía no','hood','side')+btn('Abrir en '+nextStop(),'move','buy')+'</div>';
}
// Lo que hay en una partida, para decidir antes de reemplazarla o borrarla.
const summary=s=>'<div class="medals">'+medal(icon('coin'),short(s.cash),'Monedas')+medal(icon('star'),fmt(s.stars),'Estrellas')+medal(thumb('dish',0),short(s.served),'Platos')+'</div>';
function restorePanel(){
  return showcase(icon('book'),'Cargar la copia','Reemplaza tu partida','<p>Perdés lo que no hayas exportado.</p>',btn('Reemplazar','restore','side danger')+panelBtn('Conservar la mía','settings','buy'),'tool')+
    '<h2>En la copia</h2>'+summary(backup)+'<h2>Tu partida de ahora</h2>'+summary(game.s);
}
function resetPanel(){
  return showcase(thumb('chef',0),'¿Empezar de cero?','No se puede deshacer','<p>Se borra todo, también las estrellas.</p>',btn('Borrar todo','reset','side danger')+panelBtn('Conservar partida','settings','buy'),'cat')+
    '<h2>Lo que perderías</h2>'+summary(game.s);
}
function awayPanel(){
  const min=Math.floor(game.offlineTime/60),h=Math.floor(min/60);
  return showcase(thumb('waiter',2),'Tito cuidó el local','Turno de '+(h?h+' h'+(min%60?' '+min%60+' min':''):min+' min'),'<div class="prize">'+icon('coin')+'+'+fmt(game.offline)+'</div>',btn('Volver al salón','back','buy'),'cat');
}
// El resultado de una práctica: una estrella por acierto.
function practiced(i,hits,reward,mastered){
  return showcase(thumb('dish',i),hits===3?'¡Punto perfecto!':hits?'¡Buen servicio!':'¡Otra vez será!',menu[i][0],
      '<div class="hits" role="img" aria-label="'+hits+' de 3 aciertos">'+[0,1,2].map(n=>'<span'+(n<hits?'':' class="off"')+'>'+icon('star')+'</span>').join('')+'</div>',btn('Listo','back','side')+panelBtn('Volver a la carta','menu','buy'),'dish')+
    '<div class="medals two">'+medal(icon('coin'),'+'+fmt(reward),'Premio')+medal(icon('chef'),'+'+game.s.mastery[i]*10+' %',mastered?'¡Receta mejorada!':'Maestría')+'</div>';
}
const option=(art,label,on,action)=>'<button class="option'+(on?' on':'')+'" role="switch" aria-checked="'+!!on+'" data-action="'+action+'">'+art+'<b>'+label+'</b><i></i></button>';
function settingsPanel(){
  const s=game.s;
  return '<div class="options">'+option(icon(s.music?'sound':'mute'),'Música',s.music,'set-music')+option(icon('bell'),'Efectos',s.sfx,'set-sfx')+
      option(icon('route'),'Menos movimiento',s.less,'set-less')+(document.fullscreenEnabled?option(icon('fit'),'Pantalla completa',document.fullscreenElement,'full'):'')+'</div>'+
    '<div class="doors">'+door(icon('book'),'Cómo jugar','data-panel="help"','main')+'</div>'+
    '<h2>Tu partida <em>Se guarda en este dispositivo</em></h2><div class="saves">'+btn('Guardar ahora','save','side')+btn('Exportar copia','export','side')+btn('Importar copia','import','side')+panelBtn('Empezar de cero','reset','side danger')+'</div>'+
    '<p class="credits">Música original «Una mesa al sol», creada con Sound. Tipografías Fredoka y Nunito.</p>';
}
const titles={friends:'Visitas',compare:'Comparar',restore:'Cargar partida',practice:'En la cocina',menu:'Carta',team:'Equipo',room:'Salón',hood:'Barrio',profile:'Miga Bistró',settings:'Ajustes',task:'Encargos',help:'Cómo jugar',move:'Nuevo local',away:'¡Volviste!',reset:'Nueva partida'};
function practiceButton(i){
  const wait=Math.ceil(game.s.practice[i]);
  return '<button data-action="practice" data-i="'+i+'" class="side rehearse" '+(wait?'disabled':'')+'>'+icon('chef')+'<span>'+(wait?wait+' s':'Practicar')+'</span></button>';
}
const passives={income:'ventas',speed:'servicio',cooking:'cocina',charge:'campana',rush:'hora pico',tips:'propinas'};
// El nombre corto de un plato, para las tarjetas.
const shortDish=name=>name.replace(/ (del|con|napolitana).*$/,'');
function dishPanel(){
  const s=game.s,hot=game.demand;
  chosen.menu??=hot>=0?hot:s.featured;
  const i=chosen.menu,d=MigaContent.dishes[i],n=s.recipes[i],star=i===s.featured;
  const actions=(n?'<button data-action="feature" data-i="'+i+'" class="side star'+(star?' now':hot===i?' call':'')+'">'+icon('star')+(star?'Especial':'Destacar')+'</button>'+practiceButton(i):'')+deal('dish',i,n?'Mejorar':'Aprender');
  return showcase(thumb('dish',i),d.name,hot===i?(star?'Favorito de hoy · ×2':'Hoy lo piden mucho'):n?'Nivel '+n:'Receta nueva',
    (n?pips(n===dishCap?5:n%5,5):'')+'<div class="chips">'+chip(icon('coin'),n?short(game.price(i)):d.base)+chip('',percent(d.value*(1+s.mastery[i]*.2))+' '+passives[d.passive],'good')+
    (s.mastery[i]?chip(icon('chef'),s.mastery[i]+'/5'):'')+'</div>',actions,'dish')+
    '<div class="tiles">'+menu.map(([name,,,l],m)=>{
      const known=s.recipes[m],closed=!known&&l>game.level;
      return tile('menu',m,thumb('dish',m)+(m===s.featured?'<span class="pin">'+icon('star')+'</span>':'')+(m===hot?'<em class="today">Hoy</em>':''),shortDish(name),
        known?'Nv. '+known:closed?icon('lock')+'Nv. '+l:'Nueva',{k:'dish',i:m,cls:closed?'closed':''});
    }).join('')+'</div>';
}
function refreshPractice(){
  all('.rehearse').forEach(btn=>{
    const n=Math.ceil(game.s.practice[+btn.dataset.i]);
    const label=n?n+' s':'Practicar',text=btn.lastElementChild;
    if(text.textContent!==label){btn.disabled=!!n;text.textContent=label;}
  });
}
function content(id){
  const s=game.s,j=game.job(),lv=game.level;
  switch(id){
    case 'practice':return '';
    case 'menu':return dishPanel();
    case 'team':return teamPanel();
    case 'friends':return MigaVisits.options();
    case 'compare':return MigaVisits.comparison(game);
    case 'room':return roomPanel();
    case 'hood':return hoodPanel();
    case 'move':return movePanel();
    case 'profile':return profilePanel();
    case 'task':return taskPanel();
    case 'help':return helpPanel();
    case 'settings':return settingsPanel();
    case 'restore':return restorePanel();
    case 'reset':return resetPanel();
    case 'away':return awayPanel();
  }
}

let backup;
const welcome='¡Abriste Miga Bistró! Tocá un pedido para empezar a cocinarlo.';
// Modo de compra de terrenos: las parcelas se marcan en verde y cada una lleva su cartel flotante.
const lotNames={s:'Terreno del sureste',n:'Terreno del noreste',o:'Terreno del noroeste'};
function lotsMode(on){
  v.lots=on;$('hud').hidden=on;$('lots').hidden=!on;
  all('#lots .lot').forEach(b=>b.remove());
  if(on){
    const cost=game.cost('plots'),locked=game.level<game.required('plots'),now=MigaLayout.size(game.s.land);
    for(const {side} of MigaArt.lotSpots(game)){
      const b=document.createElement('button'),next=MigaLayout.size(game.s.land+side);
      b.className='lot'+(locked?' locked':cost>game.s.cash?' short':'');
      Object.assign(b.dataset,{action:locked?'lot-lock':'lot-pick',i:side});
      b.setAttribute('aria-label',lotNames[side]+', '+fmt(cost)+' monedas');
      b.innerHTML='<i>'+(locked?icon('lock'):MigaSprites.picture('mejorar'))+'</i><span>'+(locked?'Nivel '+game.required('plots'):icon('coin')+short(cost))+'</span><small>+'+(next.U*next.V-now.U*now.V)+' casillas</small>';
      b.onpointerenter=b.onfocus=()=>{v.lots=side};b.onpointerleave=b.onblur=()=>{if(v.lots)v.lots=picked||true};
      $('lots').append(b);
    }
    pickLot('');
  }
  previousSize='';resize();center();
}
// Al tocar un terreno se confirma la compra en la barra de abajo.
let picked='';
function pickLot(side){
  picked=side;v.lots=side||true;
  all('#lots .lot').forEach(b=>b.classList.toggle('picked',b.dataset.i===side));
  const coins=n=>'<b id="lotcash">'+icon('coin')+short(Math.floor(n))+'</b>',cost=game.cost('plots');
  $('lotbar').innerHTML=side?'<span>¿Comprar el '+lotNames[side].toLowerCase()+'?</span>'+coins(cost)+
    '<button class="claim" data-action="buy" data-k="plots" data-i="'+side+'">Comprar</button>'+btn('Cancelar','lot-drop','plain'):
    '<span>Elegí un terreno</span>'+coins(game.s.cash)+btn('Volver','lots-off');
  if(side)document.querySelector('#lotbar .claim').focus({preventScroll:true});
}
const lotsBack=()=>picked?pickLot(''):lotsMode(false);
// Lo que tiene que entrar en pantalla: el local con las paredes bajas y los terrenos que quedan.
function lotsBox(U,V){
  const free=side=>game.s.land.includes(side)?0:4,s=free('s'),n=free('n'),o=free('o');
  return {left:-(U+3+o)*63-25,right:(V+Math.max(s,n))*63+25,top:n||o?-225:-170,bottom:(U+V+s)*30+15};
}
function placeLots(){
  for(const {side,x,y} of MigaArt.lotSpots(game)){
    const b=document.querySelector('.lot[data-i="'+side+'"]');
    if(b){b.style.left=v.ox+x*v.k+'px';b.style.top=v.oy+y*v.k+'px'}
  }
}
function decorate(){
  close();page='design';$('hud').hidden=true;
  v.design=new MigaWorkshop(game,v,toast,k=>{
    if(k==='apply'||k==='cancel')exitDesign(k==='apply');
    else if(k==='center')center();
    else if(k==='in'||k==='out')zoomBy(k==='in'?1.2:1/1.2);
    else return false;
    return true;
  });
  previousSize='';resize();center();
}
function exitDesign(save){
  const d=v.design;
  if(save){
    const before=game.fame;
    if(!game.remodel(d.draft)){toast(d.plan.error||'Revisá las monedas y el plano antes de guardar.');return}
    if(game.fame<=before)toast(game.plan.problems.length?'Guardado. '+game.plan.problems.length+' mesas sin servicio.':'¡Salón guardado!');
  }
  d.end();v.design=null;page='';$('hud').hidden=false;
  previousSize='';resize();center();hud();sound.play(save?'buy':'close');
}
function startPractice(i=game.s.featured){
  if(!game.s.recipes[i]||game.s.practice[i]>0)return;
  display('practice');
  MigaMinis.start($('pages'),MigaContent.dishes[i].mini,i,hits=>{
    if(page!=='practice')return;
    const mastered=hits===3&&game.s.mastery[i]<5;
    const reward=game.finishPractice(hits,i);
    $('panel').classList.add('shop');
    $('pages').innerHTML=practiced(i,hits,reward,mastered);
    $('pages').querySelectorAll('canvas').forEach(thumbnail);
    if(hits===3){burst(v.w*.5,v.h*.4,35);sound.play('level');}
    hud();
  });
}
function inShop(){return ['menu','team','room','hood'].includes(page)}

function display(id,keep=false){
  const pages=$('pages'),top=keep?pages.scrollTop:0;
  if(!page)returnFocus=document.activeElement;
  page=id;$('shade').hidden=false;$('hud').inert=true;scene.inert=true;
  $('title').textContent=id==='profile'?game.s.name+' Bistró':titles[id];pages.innerHTML=content(id);
  pages.querySelectorAll('canvas[data-img]').forEach(thumbnail);
  pages.querySelectorAll('canvas[data-photo]').forEach(snapshot);
  $('panel').classList.toggle('wide',id==='compare');$('panel').classList.toggle('shop',inShop()||['task','profile','settings','help','friends','compare','move','restore','reset','away'].includes(id));
  if(id==='compare'||id==='friends')MigaVisits.render(game);
  pages.scrollTop=top;
  if(!keep){sound.play('open');document.querySelector('.exit').focus({preventScroll:true})}
  hud();stamp=performance.now();
}
function close(){
  if(!page)return;
  if(page==='design'){exitDesign(false);return;}
  if(page==='practice')MigaMinis.stop();
  page='';$('shade').hidden=true;$('hud').inert=false;scene.inert=false;
  if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  sound.play('close');stamp=performance.now();hud();
}
function useRush(){
  if(game.rush())return;
  if(game.s.fever>0)toast('¡Servicio acelerado y ventas al doble!');
  else toast('Campana al '+Math.floor(game.s.charge)+' %. Tocá pedidos y juntá propinas para llenarla.',3200);
  sound.play('tap');
}
function pickBackup(){
  const input=document.createElement('input');
  input.type='file';input.accept='.json,application/json';
  input.onchange=async()=>{
    const file=input.files[0];
    if(!file)return;
    try{backup=file.size<=262144&&Miga.parseSave(await file.text())}catch{backup=null}
    if(!backup){toast('Elegí una copia válida de Miga Bistró.');return}
    display('restore');
  };
  input.click();
}
function act(b){
  const {panel,action,k}=b.dataset,i=b.dataset.k==='plots'?b.dataset.i:+b.dataset.i;
  if(panel){if(panel==='menu')chosen.menu=null;if(panel==='help')chosen.help=0;display(panel);return}
  if(action.startsWith('set-')){
    const key=action.slice(4);game.s[key]=!game.s[key];
    syncSound();sound.play('tap');game.save();display('settings',true);
    document.querySelector('[data-action='+action+']').focus({preventScroll:true});return;
  }
  switch(action){
    case 'postcard':MigaVisits.card(game);break;
    case 'invite':MigaVisits.invite(game);break;
    case 'example':MigaVisits.example();display('compare');break;
    case 'visit':MigaVisits.visit(()=>display('compare'),toast);break;
    case 'lots':close();lotsMode(true);break;
    case 'lots-off':sound.play('close');lotsMode(false);break;
    case 'lot-drop':sound.play('close');pickLot('');break;
    case 'lot-pick':{
      const side=b.dataset.i,lack=game.cost('plots')-game.s.cash;
      if(lack>0){toast('Te faltan '+fmt(lack)+' monedas.');sound.play('error');break;}
      sound.play('tap');pickLot(side);break;
    }
    case 'lot-lock':sound.play('error');toast('Este terreno se habilita en el nivel '+game.required('plots')+'.');break;
    case 'choose':{
      const {group,id}=b.dataset;
      chosen[group]=/^\d+$/.test(id)?+id:id;sound.play('tap');display(page,true);
      document.querySelector(b.closest('.tabs')?'.tabs .on':b.closest('.deal')?'.deal .buy':'#pages [data-action=choose][aria-pressed=true]:not(.tabs *)').focus({preventScroll:true});break;
    }
    case 'decorate':decorate();break;
    case 'practice':startPractice(i);break;
    case 'buy':{
      const cost=game.cost(k,i);
      if(cost>game.s.cash){toast('Te faltan '+fmt(cost-game.s.cash)+' monedas.');sound.play('error');break;}
      const newDish=k==='dish'&&!game.s.recipes[i];
      if(game.buy(k,i)){
        const box=b.getBoundingClientRect();
        if(k==='plots'||k==='help'||MigaBalance.hires.includes(k)){
          close();if(k==='plots')lotsMode(false);resize();center();toast({help:'¡Lola se suma al equipo!',waiter:'¡Llegó Tito! Ahora él lleva los platos.',chef:'¡Llegó Coco! Ahora cocina cada pedido.',cashier:'¡Llegó Olivia! Ahora ella cobra las mesas.',plots:'¡El local creció! Ubicá tus muebles en Editar salón.'}[k]+(k!=='plots'&&k!=='help'&&game.auto?' ¡El bistró ya funciona solo!':''),3500);
        }else{
          display(page,true);
          toast(k==='dish'?(newDish?'¡Receta aprendida! '+menu[i][0]:menu[i][0]+' · Nivel '+game.s.recipes[i]):stations[k]?'¡Llegó a la cocina! '+stations[k].tiers[game.s[k]]:'¡Mejora lista!');
        }
        burst(box.left+box.width/2,box.top,15);
      }
      break;
    }
    case 'feature':
      if(game.feature(i)){sound.play('pop');display('menu',true)}
      break;
    case 'rush':useRush();break;
    case 'task':if(game.job()?.ready)game.claim();else display('task');break;
    case 'claim':close();game.claim();break;
    case 'move':if(game.move())close();break;
    case 'in':zoomBy(1.2);sound.play('tap');break;
    case 'out':zoomBy(1/1.2);sound.play('tap');break;
    case 'center':center();sound.play('tap');break;
    case 'full':
      (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).then(close).catch(()=>toast('El navegador bloqueó la pantalla completa.'));
      break;
    case 'export':{
      game.save();
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([JSON.stringify(game.s)],{type:'application/json'}));
      a.download='Miga-'+new Date().toISOString().slice(0,10)+'.json';a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),3000);
      break;
    }
    case 'import':pickBackup();break;
    case 'restore':
      if(backup){game=new Game(backup,event);backup=null;game.save();syncSound();resize();center();close();toast('Partida importada.');}
      break;
    case 'save':toast(game.save()?'Partida guardada.':'El navegador no permite guardar en este dispositivo.');break;
    case 'back':close();break;
    case 'reset':{
      const state=Miga.fresh();
      for(const prop of ['sfx','music','less'])state[prop]=game.s[prop];
      game=new Game(state,event);game.save();resize();center();close();toast(welcome,5000);break;
    }
    case 'sound':
      game.s.music=game.s.sfx=!(game.s.music||game.s.sfx);syncSound();sound.play('tap');game.save();break;
  }
  hud();
}
function hit(x,y){
  x=(x-v.ox)/v.k;y=(y-v.oy)/v.k;
  for(let i=v.hits.length-1;i>=0;i--){
    const o=v.hits[i];
    if(Math.hypot(x-o.x,y-o.y)<o.r)return o;
  }
}
function press(o){
  if(!o||v.lots)return;
  if(o.station){chosen.team=o.station;display('team');return;}
  let a=o.a;
  if(a?.phase==='bill'){game.tap(a)}
  else if(o.id==='tip'||(o.id==='table'&&a.tip)){game.collect(a)}
  else if(o.id==='chef'){
    if(game.s.practice[game.s.featured]<=0){startPractice();return;}
    a=game.seats.find(a=>a.phase==='order')||game.seats.find(a=>a.phase==='cook');
    if(!game.tap(a))display('team');
  }else if(!game.tap(a)){
    sound.play('tap');toast('La mesa está reservada.',1200);
  }
  hud();
}
window.addEventListener('pointerdown',()=>sound.unlock(),{capture:true});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b&&(b.dataset.action||b.dataset.panel))act(b);
  else if(e.target===$('shade'))close();
});
const fingers=new Map();
const pinch=()=>{const [a,b]=Array.from(fingers.values());return {d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
scene.addEventListener('pointerdown',e=>{
  if((page&&page!=='design')||e.button!==0)return;
  scene.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(fingers.size>1){down=null;pending=pinch();return;}
  down={x:e.clientX,y:e.clientY,px:v.panX,py:v.panY,id:e.pointerId,edit:v.design?.start(e.clientX,e.clientY),hit:hit(e.clientX,e.clientY)};
});
scene.addEventListener('pointermove',e=>{
  if(fingers.has(e.pointerId))fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pending&&fingers.size===2){
    const p=pinch();zoomBy(p.d/Math.max(1,pending.d),p.x,p.y);pending=p;return;
  }
  if(down&&down.id===e.pointerId){
    const dx=e.clientX-down.x,dy=e.clientY-down.y;
    if(down.drag||Math.hypot(dx,dy)>7){
      down.drag=true;
      if(v.design&&(down.edit?.item||v.design.brush)){
        scene.style.cursor=v.design.hover(e.clientX,e.clientY,down.edit);return;
      }
      v.panX=down.px+dx;v.panY=down.py+dy;transform();scene.style.cursor='grabbing';
    }
  }else{
    if(v.design){scene.style.cursor=v.design.hover(e.clientX,e.clientY);return}
    const o=hit(e.clientX,e.clientY);v.hover=o?o.id+(o.a?.i??''):'';
    scene.style.cursor=o?'pointer':'grab';
  }
});
function release(e){
  if(v.design&&e.type==='pointerup'&&down?.id===e.pointerId&&(!down.drag||down.edit?.item||v.design.brush))v.design.drop(e.clientX,e.clientY,down.edit,down.drag);
  if(!page&&e.type==='pointerup'&&down?.id===e.pointerId&&!down.drag)press(down.hit);
  fingers.delete(e.pointerId);
  if(down?.id===e.pointerId)down=null;
  if(fingers.size<2)pending=null;
}
scene.addEventListener('pointerleave',()=>{if(v.design&&!down)v.design.ghost=null;v.hover=''});
scene.addEventListener('pointerup',release);
scene.addEventListener('pointercancel',release);
scene.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(-Math.max(-100,Math.min(100,e.deltaY))*.0017),e.clientX,e.clientY)},{passive:false});
document.addEventListener('keydown',e=>{
  if(v.design&&e.target.tagName!=='INPUT'){
    const key=e.key.toLowerCase();
    if((e.ctrlKey||e.metaKey)&&['z','y'].includes(key)){e.preventDefault();v.design.command(key==='y'||e.shiftKey?'redo':'undo');return}
    if(key==='r'){v.design.command('rotate');return}
    if(key==='delete'||key==='backspace'){v.design.command('remove');return}
    if(key==='escape'&&(v.design.brush||v.design.selected)){v.design.command('release');return}
  }
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  sound.unlock();
  if(e.key==='Escape'){if(v.lots)lotsBack();else close();return}
  if(page==='design'&&e.key==='Enter'&&e.target.tagName==='INPUT'){e.target.blur();return;}
  if(page||v.lots)return;
  const a=game.seats[e.key==='0'?9:+e.key-1];
  if(a){press({id:'table',a});return}
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)useRush();}
  if(e.key==='+')zoomBy(1.2);if(e.key==='-')zoomBy(1/1.2);
});
window.addEventListener('resize',resize);
window.addEventListener('pagehide',()=>{if(!document.hidden)game.save()});
document.addEventListener('visibilitychange',()=>{
  sound.pause(document.hidden);
  if(document.hidden){hiddenAt=Date.now();game.save();}
  else if(hiddenAt){
    const elapsed=Math.max(0,(Date.now()-hiddenAt)/1000);hiddenAt=0;stamp=performance.now();
    if(elapsed>=60){game.offline=0;game.resume(elapsed);if(game.offline&&!page)display('away');}
    else if(!page||inShop())for(let n=elapsed;n>0;n-=.1)game.tick(Math.min(.1,n));
    hud();
  }
});
let drawAt=0,hudAt=0,previousSize='';
function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.max(0,Math.min(.25,(now-stamp)*.001));stamp=now;
  if(document.hidden)return;
  if(!page||inShop()){
    const preLevel=game.level,preFever=game.s.fever>0,preDay=game.day,canMove=game.canMove;
    game.tick(dt);anim+=dt*(game.s.fever>0?1.5:1);
    if(inShop()&&(game.level!==preLevel||preFever!==(game.s.fever>0)||canMove!==game.canMove||page==='menu'&&preDay!==game.day))display(page,true);
    if(now-hudAt>100){hud();hudAt=now}
  }
  const key=[v.w,v.h,game.s.theme,game.s.stars,game.s.land].join();
  if(page&&page!=='design'&&previousSize===key)return;
  if(page==='design'&&previousSize===key&&now-drawAt<26)return;
  if(previousSize===key&&now-drawAt<(game.s.less?48:15))return;
  previousSize=key;drawAt=now;const shown=v.design?Object.assign(Object.create(game),{s:{...game.s,...v.design.draft}}):game;
  MigaArt.draw(ctx,shown,v,anim);
  if(v.lots)placeLots();
}
all('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon)});
const portrait=$('portrait');
// El retrato no se repinta en cada cuadro: espera a que carguen las partes de Coco.
MigaSprites.ready.then(()=>window.drawCat(portrait.getContext('2d'),83,211,{variant:0,role:'chef',facing:1,scale:1.83,time:1,action:'idle'}));
resize();syncSound();hud();
if(game.offline>0)display('away');
else if(!game.s.chef&&!game.s.served)toast(welcome,5000);
if(!game.save())toast('No se pudo guardar en el navegador. Exportá tu partida desde Ajustes.',5000);
document.fonts.ready.then(()=>MigaArt.refresh());
stamp=performance.now();requestAnimationFrame(loop);
})();

