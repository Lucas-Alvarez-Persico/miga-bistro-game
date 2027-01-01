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
  if(page==='menu'||page==='team')refreshPractice();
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
  if(page)all('.buy[data-cost]').forEach(b=>b.classList.toggle('short',s.cash<+b.dataset.cost));
}
function thumbnail(node){
  const id=+node.dataset.n;
  const c=node.getContext('2d');c.clearRect(0,0,node.width,node.height);
  if(stations[node.dataset.img])MigaArt.station(c,node.dataset.img,id,game.s.theme);
  else if(node.dataset.img==='dish')window.drawDish(c,id,100,106,189,0);
  else window.drawCat(c,100,193,{role:node.dataset.img,variant:id,facing:1,action:'idle',scale:node.dataset.img==='chef'?1.5:1.7,time:1});
}
function thumb(type,n){return '<canvas data-img="'+type+'" data-n="'+n+'" width="200" height="200"></canvas>'}
function stat(name,value){return '<div class="stat">'+name+'<strong>'+value+'</strong></div>'}
function btn(label,action,cls='claim'){return '<button class="'+cls+'" data-action="'+action+'">'+label+'</button>'}
function panelBtn(label,name,cls='claim'){return '<button class="'+cls+'" data-panel="'+name+'">'+label+'</button>'}
function intro(art,name,desc){return '<div class="intro">'+art+'<div class="desc"><h3>'+name+'</h3><p>'+desc+'</p></div></div>'}
function item(art,name,desc,button,extra='',cls=''){
  return '<div class="item '+cls+'">'+art+'<div class="desc"><h3>'+name+'</h3><p>'+desc+'</p>'+extra+'</div>'+button+'</div>'
}
function buy(k,i=0){
  const cost=game.cost(k,i),lv=game.required(k,i);
  if(cost===null)return '<span class="buy max">'+(k==='help'||MigaBalance.hires.includes(k)?'En turno':'Máximo')+'</span>';
  const need=game.missing(k);
  if(need)return '<span class="buy lock">'+icon('lock')+{chef:'Sin chef',waiter:'Sin mozo'}[need]+'</span>';
  if(game.level<lv)return '<span class="buy lock">'+icon('lock')+'Nv. '+lv+'</span>';
  return '<button class="buy" data-action="buy" data-k="'+k+'" data-i="'+i+'" data-cost="'+cost+'">'+(cost?icon('coin')+short(cost):'Usar')+'</button>';
}
function upgrade(k){
  const s=game.s,n=s[k],max=game.cost(k)===null;
  const detail={
    waiter:[thumb('waiter',2),'Lleva los platos listos a la mesa.',max?'Tocá un pedido para apurarlo.':'Hasta entonces, los servís vos.'],
    chef:[thumb('chef',0),'Cocina cada pedido apenas llega.',max?'Tocá un pedido para adelantarlo.':'Hasta entonces, empezás cada plato vos.'],
    cashier:[thumb('waiter',1),'Cobra cuando el cliente termina.',max?'Las propinas quedan para vos.':'Hasta entonces, cobrás cada mesa vos.'],
    cook:[thumb('chef',0),'Velocidad de cocina +'+n*11+' %',max?'Cocina al máximo.':'+11 % de velocidad.'],
    run:[thumb('waiter',2),'Velocidad de mozos +'+n*9+' %',max?'Servicio al máximo.':'+9 % de velocidad.'],
    help:[thumb('waiter',8),'Dos pedidos a la vez.',max?'Lleva platos junto a Tito.':'Contratá a Lola.'],
    jar:[icon('jar'),n*25+' % de cobro automático.',max?'Extra por propina +32 %.':'+25 % de cobro y +8 % de propina.']
  }[k];
  return item(detail[0],upgrades[k][0],detail[1]+' '+detail[2],buy(k));
}
// Cada sección muestra su equipo actual y el que sigue.
function stationItem(k){
  const n=game.s[k],{name,tiers}=stations[k],next=tiers[n+1];
  const dishes=menu.filter((_,i)=>game.station(i)===k).map(d=>d[0]).join(', ');
  const gain=m=>'+'+Math.round(m*equipment.speed*100)+' % de velocidad y +'+Math.round(m*equipment.value*100)+' % de valor'+(k==='coffee'?', con +'+Math.round(m*equipment.tips*100)+' % en todas las propinas':'');
  return item(thumb(k,next?n+1:n),(tiers[n].startsWith(name)?'':name+' · ')+tiers[n],next?'Sigue: '+next+'. En total, '+gain(n+1)+'.':'Equipo completo: '+gain(n)+'.',buy(k),
    '<div class="recipe-note" style="display:block">'+dishes+(n&&next?' · Hoy '+gain(n):'')+'</div>');
}
function stationsPanel(){return Object.keys(stations).map(stationItem).join('')}
function toggle(name,label){
  return '<div class="line"><h3>'+label+'</h3>'+btn(game.s[name]?'Sí':'No','set-'+name,'switch'+(game.s[name]?'':' off'))+'</div>';
}
const titles={friends:'Visitas',compare:'Comparar salones',restore:'Cargar partida',practice:'En la cocina',kitchen:'Cocina',menu:'Carta',team:'Equipo',room:'Salón',hood:'Barrio',profile:'Miga Bistró',settings:'Ajustes',task:'Encargos',help:'Cómo jugar',move:'Nuevo local',away:'¡Volviste!',reset:'Nueva partida'};
function practiceButton(i){
  const wait=Math.ceil(game.s.practice[i]);
  return '<button data-action="practice" data-i="'+i+'" class="feature rehearse" '+(wait?'disabled':'')+'>'+(wait?'En '+wait+' s':'Practicar')+'</button>';
}
const passives={income:'ventas',speed:'velocidad de mozos',cooking:'velocidad de cocina',charge:'carga de campana',rush:'ventas base en hora pico',tips:'propinas'};
function dishPanel(){
  const s=game.s,hot=game.demand;
  const title=hot<0?'Día tranquilo':(game.trending?'¡Es el favorito de hoy!':'Hoy piden '+menu[hot][0]);
  const desc=hot<0?'El especial vale un 25 % más y aparece el doble de veces.':(game.trending?'Especial activo. ':'Elegilo como especial. ')+
    'Vale el doble, recibe cinco veces más pedidos que otro plato y el servicio se acelera un 12 %.';
  return '<div class="forecast">'+intro(thumb('dish',hot<0?s.featured:hot),title,desc)+
    (hot>=0&&!game.trending?'<button class="claim" data-action="feature" data-i="'+hot+'">Hacer especial de hoy</button>':'')+'</div>'+
    '<p>Aprendé recetas para sumar sus bonificaciones. Cada cinco niveles su valor se multiplica por 1,5. Con tres aciertos en la práctica mejorás la receta y su pasiva.</p>'+
    menu.map(([name,base,price,l],i)=>{
      const n=s.recipes[i],feat=i===s.featured,d=MigaContent.dishes[i];
      const benefit='+'+Number((d.value*100*(1+s.mastery[i]*.2)).toFixed(1)).toLocaleString('es-AR')+' % en '+passives[d.passive];
      return item(thumb('dish',i),name,n?'Nv. '+n+' · '+short(game.price(i))+' monedas'+(s.mastery[i]?' · Maestría +'+s.mastery[i]*10+' %':''):'Receta nueva · Base '+base,buy('dish',i),
        '<div class="recipe-note">'+d.description+'</div><div class="passive">'+benefit+'</div>'+
        (n?'<button data-action="feature" data-i="'+i+'" class="feature '+(feat?'now':'')+'">'+(feat?'★ Especial':'Hacer especial')+'</button>'+practiceButton(i):''),
        (l>game.level?'locked ':'')+(hot===i?'favorite':''));
    }).join('');
}
function refreshPractice(){
  all('.rehearse').forEach(btn=>{
    const n=Math.ceil(game.s.practice[+btn.dataset.i]);
    const label=n?'En '+n+' s':'Practicar';
    if(btn.textContent!==label){btn.disabled=!!n;btn.textContent=label;}
  });
}
function content(id){
  const s=game.s,j=game.job(),lv=game.level;
  switch(id){
    case 'practice':return '';
    case 'kitchen':
      return '<p>Cada equipo mejora los platos de su sección: se cocinan más rápido y valen más. Los conservás al mudarte de barrio.</p>'+stationsPanel()+panelBtn('Ver la carta','menu','plain');
    case 'menu':return dishPanel();
    case 'team':
      return intro(icon('chef'),game.auto?'El equipo está completo':'Empezás a pulmón',game.auto?'El bistró atiende solo. Tus toques adelantan los pedidos y aseguran propinas.':'Cada contratación se ocupa de un paso del servicio. Con el mozo, el chef y la cajera, el bistró funciona solo, incluso cuando no estás.')+stat('Especial · '+menu[s.featured][0],practiceButton(s.featured))+'<h2>Equipo</h2>'+MigaBalance.hires.map(upgrade).join('')+'<h2>Cocina</h2>'+stationsPanel()+'<h2>Mejoras</h2>'+['cook','run','help','jar'].map(upgrade).join('')+'<h2>Propinas</h2><p>El frasco recoge las propinas de los pedidos automáticos. Las de los pedidos que ayudás a preparar quedan en la mesa para tu racha.</p>';
    case 'friends':return MigaVisits.options();
    case 'compare':return MigaVisits.comparison(game);
    case 'room':
      return btn(icon('sofa')+'Editar salón · Tienda e inventario','decorate')+
        (game.cost('plots')===null?'':btn(icon('barrio')+'Ampliar el local','lots'))+
        stat('Tamaño del salón',(z=>z.U*z.V+' casillas')(MigaLayout.size(s.land))+' · '+s.plots+' de 3 terrenos')+
        stat('Mesas en servicio',game.seats.length+' de '+s.stock.table)+
        stat('Viaje de ida del mozo',game.plan.distance.toFixed(1).replace('.',',')+' pasos')+
        stat('Fama',game.fame+' de '+MigaBalance.fame.length+' · '+MigaInventory.fame(s)+(MigaBalance.fame[game.fame]?' / '+MigaBalance.fame[game.fame]:'')+' pts')+
        stat('Gatito de la suerte',MigaInventory.luck(s.stock)>1?'×'+times(MigaInventory.luck(s.stock)):'Ninguno')+
        stat('Ritmo de llegada','×'+times(game.arrivals)+' · una mesa libre espera '+times(Math.round(game.wait*10)/10)+' s')+
        '<p style="margin:10px 4px">La decoración da fama y la fama acerca más rápido a los clientes. Cuentan los dos mejores modelos distintos de cada grupo. Las copias no suman. El gatito de la suerte saluda desde la barra de la cocina. Cada versión nueva reemplaza a la anterior.</p>'+
        panelBtn('Compartir y visitar','friends');
    case 'hood':
      return intro(icon('barrio'),game.neighborhood+' · '+s.stars+' '+(s.stars===1?'estrella':'estrellas'),'A cada estrella, un barrio nuevo y un 50 % adicional al ingreso base.')+
        stat('Próximo local',blocks[(s.stars+1)%blocks.length])+stat('Nivel del bistró',lv+' / '+levels.length)+stat('Recetas aprendidas',game.available().length+' / '+menu.length)+stat('Platos servidos',fmt(s.served)+' / '+fmt(MigaBalance.openingPlates))+stat('Fondo de apertura',fmt(s.cash)+' / '+fmt(openingCost))+
        (game.canMove?panelBtn(icon('star')+'Ganar estrella','move'):'')+
        '<h2>Vecinos · '+s.known.filter(Boolean).length+'/'+guests.length+'</h2><p>Subí de nivel atendiendo clientes para conocer nuevos vecinos. Cada uno deja una propina diferente.</p><div class="grid">'+
        MigaContent.guests.map(({name,tip,level,description},i)=>'<div class="neighbor '+(s.known[i]?'':'unknown')+'">'+thumb('guest',i)+(s.known[i]?name:'¿?')+
        '<small>'+(s.known[i]?s.known[i]+' visita'+(s.known[i]>1?'s':''):lv<level?'Nivel '+level:'Sin visitar')+'</small><small>Propina ×'+tip.toLocaleString('es-AR')+'</small>'+
        (s.known[i]?'<small class="bio">'+description+'</small>':'')+'</div>').join('')+'</div>';
    case 'move':
      return intro(icon('star'),'Tu próxima parada es '+blocks[(s.stars+1)%blocks.length],'Ganás una estrella y un 50 % permanente sobre el ingreso base.')+
      '<p>Se reinician las monedas, las recetas, los encargos y las mejoras del equipo. Conservás al mozo, al chef y a la cajera, los equipos de la cocina, el nivel, el plano, las ampliaciones, el inventario, las estrellas, la decoración, la maestría de cada receta y el álbum de vecinos.</p>'+btn('Abrir el nuevo bistró','move')+panelBtn('Seguir en '+game.neighborhood,'hood','plain');
    case 'profile':
      return intro(thumb('chef',0),game.neighborhood+' · Día '+(Math.floor(s.clock/300)+1),'Nivel '+lv+' · '+(lv<8?'Te faltan '+fmt(levels[lv]-game.xp)+' clientes para el siguiente nivel.':'¡Nivel máximo del bistró!'))+
        stat('Platos servidos',fmt(s.served))+stat('Ventas y propinas',fmt(s.earned))+stat('Ingreso automático estimado',game.auto?'≈ '+fmt(game.rate())+' / min':'Falta equipo')+stat('Propinas que juntaste',fmt(s.tips))+stat('Horas pico',s.rush)+stat('Estrellas y recetas','+'+Math.round(100*((1+bonusPerStar*s.stars)*(1+game.passive("income"))-1))+' %')+
        '<h2>Ventas por plato</h2>'+game.available().map(i=>stat(menu[i][0],fmt(s.sold[i]))).join('')+panelBtn('Ver encargos','task');
    case 'task':
      return (j?intro(icon('note'),j.name,j.info)+stat('Progreso',j.count+' / '+j.need)+(j.ready?btn('Cobrar '+icon('coin')+fmt(j.prize),'claim'):stat('Premio',fmt(j.prize)+' monedas')):intro(icon('star'),'¡Completaste los encargos!','Seguí creciendo y sumando estrellas en cada barrio.'))+
      (s.job+1<errands.length?'<h2>Los que siguen</h2>'+errands.slice(s.job+1,s.job+4).map(a=>stat(a[0],'+'+fmt(a[3]))).join(''):'')+panelBtn('Cómo jugar','help','plain');
    case 'help':
      return intro(icon('book'),'Atendé a los gatos','Tocá el pedido para cocinarlo, tocalo cuando esté listo para servirlo y tocá la moneda para cobrar. Contratá al mozo, al chef y a la cajera para que hagan cada paso. Después, tus toques aceleran el servicio.')+
      intro(icon('coin'),'Encadená propinas','Ayudá en una mesa para asegurarte una propina. Juntá monedas antes de 10 segundos para multiplicarlas hasta ×3.')+
      intro(icon('bell'),'Activá la hora pico','Ayudá al equipo y juntá propinas para llenar la campana. Tocala cuando brille para cobrar el doble y atender más rápido durante 20 segundos.')+
      intro(icon('chef'),'Practicá en la cocina','Cada receta tiene su propio desafío en la Carta. Sumá tres aciertos para mejorar la receta y su pasiva. La estrella del chef abre la práctica del especial.')+
      intro(icon('gear'),'Equipá la cocina','Tocá la cocina del fondo para comprar mejores equipos de masas, horno y cafetería. Una flecha verde avisa cuando podés mejorar una sección.')+
      intro(icon('star'),'Crecé en el barrio','Cada cliente atendido suma experiencia. Al subir de nivel desbloqueás recetas, vecinos y mejoras. La decoración da fama, y la fama y los gatitos de la suerte acercan más rápido a los clientes. Los muebles se compran por unidad. Dejá pasillos cortos para servir más rápido.')+
      intro(icon('sun'),'Seguí la demanda','Un día dura cinco minutos de servicio. Cuando haya un favorito, elegilo como especial en la Carta para cobrar el doble y atender más rápido.')+
      '<p>Arrastrá para mover la cámara. Usá la rueda o dos dedos para acercarte. Con el teclado, usá 1 a 9 y 0 para las mesas, espacio para la hora pico y Esc para cerrar.</p>'+btn('¡A cocinar!','back');
    case 'settings':
      return toggle('music','Música')+toggle('sfx','Efectos de sonido')+toggle('less','Reducir movimiento')+(document.fullscreenEnabled?'<div class="line"><h3>Pantalla completa</h3>'+btn(document.fullscreenElement?'Salir':'Entrar','full','switch')+'</div>':'')+panelBtn('Cómo jugar','help')+
      '<h2>Partida</h2><p>El progreso se guarda en este dispositivo. Con el equipo completo, después de un minuto de ausencia el bistró genera el 25 % de su ingreso estimado hasta por 4 horas.</p>'+
      '<div class="line">'+btn('Exportar copia','export','plain')+btn('Importar copia','import','plain')+'</div><div class="line">'+btn('Guardar ahora','save','plain')+panelBtn('Empezar de cero','reset','plain')+'</div><h2>Créditos</h2><p>Miga Bistró · Música original «Una mesa al sol», creada con Sound. Tipografías Fredoka y Nunito.</p>';
    case 'restore':
      return '<p>Vas a reemplazar tu partida actual por la de la copia. Se perderá el progreso que no hayas exportado.</p>'+stat('Monedas de la copia',fmt(backup.cash))+stat('Estrellas',fmt(backup.stars))+stat('Platos servidos',fmt(backup.served))+btn('Reemplazar partida','restore')+panelBtn('Cancelar','settings','plain');
    case 'reset':
      return '<p>Se borrará todo el progreso de este bistró, incluidas las estrellas y las recetas. Esta acción no se puede deshacer.</p>'+panelBtn('Conservar partida','settings')+btn('Borrar y volver a empezar','reset','plain');
    case 'away':
      return intro(thumb('waiter',2),'Tito cuidó el local','Durante tu ausencia, el equipo siguió atendiendo y sumó estas monedas a la caja.')+stat('Turno de '+Math.floor(game.offlineTime/60)+' min','+'+fmt(game.offline))+btn('Volver al salón','back');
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
    $('pages').innerHTML=intro(thumb('dish',i),hits===3?'¡Punto perfecto!':hits?'¡Buen servicio!':'¡Otra vez será!',menu[i][0]+' · '+hits+' de 3 aciertos')+
      stat('Premio','+'+fmt(reward))+stat('Maestría de la receta','+'+game.s.mastery[i]*10+' %')+
      (mastered?'<h2>¡Receta mejorada!</h2><p>Sumaste un 10 % del valor de la receta y un 20 % de su pasiva inicial. Conservás la maestría en todos tus locales.</p>':'')+
      panelBtn('Volver a la carta','menu')+btn('Listo','back','plain');
    $('pages').querySelectorAll('canvas').forEach(thumbnail);
    if(hits===3){burst(v.w*.5,v.h*.4,35);sound.play('level');}
    hud();
  });
}
function inShop(){return ['menu','team','room','hood','kitchen'].includes(page)}

function display(id,keep=false){
  const pages=$('pages'),top=keep?pages.scrollTop:0;
  if(!page)returnFocus=document.activeElement;
  page=id;$('shade').hidden=false;$('hud').inert=true;scene.inert=true;
  $('title').textContent=id==='profile'?game.s.name+' Bistró':titles[id];pages.innerHTML=content(id);
  pages.querySelectorAll('canvas[data-img]').forEach(thumbnail);
  $('panel').classList.toggle('wide',id==='compare');
  if(id==='compare')MigaVisits.render(game);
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
  if(panel){display(panel);return}
  if(action.startsWith('set-')){
    const key=action.slice(4);game.s[key]=!game.s[key];
    syncSound();sound.play('tap');game.save();display('settings',true);return;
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
  if(o.station){display('kitchen');return;}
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

