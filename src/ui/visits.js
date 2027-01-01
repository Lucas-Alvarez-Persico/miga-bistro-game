// Invitaciones locales. Solo se comparte la presentación del restaurante.
(()=>{
'use strict';
const L=MigaLayout;
const tag='miga-salon-1';
let friend=null;
const fixed=n=>n.toFixed(1).replace('.',',');
function publicPlan(game){
  const {name,stars,theme,cloth,floor,lamps,plots,land,layout,stock}=game.s;
  return {type:tag,name,stars,theme,cloth,floor,lamps,plots,land,layout,cat:MigaInventory.lucky(stock)};
}
function readPlan(raw){
  if(typeof raw!=='string'||raw.length>262144)return null;
  let s;try{s=JSON.parse(raw)}catch{return null}
  if(s?.type!==tag||typeof s.name!=='string'||s.name.length>10||!s.name.trim())return null;
  const legacy=s.plots===undefined;
  if(legacy){
    if(!Number.isInteger(s.tables)||s.tables<0||s.tables>6)return null;
    s.plots=0;
  }
  for(const [k,max] of Object.entries({stars:1e7,theme:3,cloth:2,floor:2,lamps:2,plots:3})){
    if(!Number.isInteger(s[k])||s[k]<0||s[k]>max)return null;
  }
  // Las invitaciones anteriores a los terrenos traen los patios.
  const settled=s.land===undefined;
  if(settled)s.land=L.settle(null,s.plots).land;
  if(!L.validLand(s.land)||s.land.length!==s.plots)return null;
  // Las invitaciones anteriores traen los gatitos de la suerte en el plano.
  const cats=s.cat===undefined?(Array.isArray(s.layout)?s.layout.map(p=>p?.k).filter(L.lucky):[]):s.cat===''?[]:[s.cat];
  if(!cats.every(L.lucky))return null;
  s.layout=L.clearIsland(L.clearLucky(s.layout),s.land);
  if(settled&&Array.isArray(s.layout)&&s.layout.every(Boolean))s.layout=L.settle(s.layout,s.plots).layout;
  if(!L.validate(s.layout,legacy?4+s.tables:16,[...L.catalog.keys()],s.land))return null;
  const {name,stars,theme,cloth,floor,lamps,plots,land,layout}=s;
  // Previsualización aislada. Nunca se importa la economía ni se persiste el local visitado.
  const base=Miga.fresh();
  for(const id of cats)base.stock[id]=1;
  const g=new Miga.Game({...base,waiter:1,chef:1,cashier:1,name,stars,theme,cloth,floor,lamps,plots,land,layout});
  g.save=()=>false;
  return g;
}
// En el teléfono se abre el menú de compartir, que permite guardar o enviar el archivo.
function download(blob,name){
  const file=new File([blob],name,{type:blob.type});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){
    navigator.share({files:[file]}).catch(e=>{if(e.name!=='AbortError')save(blob,name)});
  }else save(blob,name);
}
function save(blob,name){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
function invite(game){
  download(new Blob([JSON.stringify(publicPlan(game))],{type:'application/json'}),'Visita-'+game.s.name+'.miga.json');
}
function visit(ok,toast){
  const file=document.createElement('input');file.type='file';file.accept='.json,application/json';
  file.onchange=async()=>{
    const f=file.files[0];if(!f)return;
    try{friend=f.size<=262144&&readPlan(await f.text())}catch{friend=null}
    if(!friend){toast('Elegí una invitación .miga.json creada desde Visitas.');return}
    ok();
  };
  file.click();
}
function drawCard(canvas,game){
  canvas.width=1560;canvas.height=1080;
  const ctx=canvas.getContext('2d');
  const v={ox:870,oy:292,w:1560,h:1080,panX:0,panY:0,dpr:1,fit:.95,k:.95,postcard:true};
  if(game.s.land){
    const {U,V}=L.size(game.s.land),k=.95*23/(U+V+3);
    Object.assign(v,{k,fit:k,ox:780+(U+3-V)*31.5*k,oy:465-((U+V)*15-130)*k});
  }
  MigaArt.draw(ctx,game,v,1.3);
  const text=(str,x,y,size,max,align='left',color='#583523')=>{
    ctx.font='600 '+size+'px Fredoka,sans-serif';ctx.fillStyle=color;
    ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(str,x,y,max);
  };
  ctx.lineJoin='round';
  ctx.fillStyle='#fff3d6';ctx.fillRect(0,930,1560,150);
  ctx.fillStyle='#613924';ctx.fillRect(0,922,1560,8);
  ctx.strokeStyle='#fff3d6';ctx.lineWidth=15;ctx.strokeRect(6,6,1548,1068);
  ctx.strokeStyle='#613924';ctx.lineWidth=5;ctx.strokeRect(12,12,1536,1056);
  ctx.beginPath();ctx.arc(102,998,49,0,Math.PI*2);ctx.fillStyle='#81bf99';ctx.fill();ctx.stroke();
  ctx.save();ctx.clip();window.drawCat(ctx,101,1060,{role:'chef',variant:0,time:1,scale:1});ctx.restore();
  text(game.s.name+' Bistró',177,978,50,482);
  text(game.neighborhood+'   ·   '+game.s.stars+' '+(game.s.stars===1?'estrella':'estrellas'),178,1029,31,482,'left','#307161');
  const stats=[[game.plan.live.length,'Mesas activas'],[fixed(game.plan.distance),'Pasos de ida'],[new Set([...game.s.layout.map(p=>p.k).filter(id=>L.catalog.has(id))]).size+(MigaInventory.lucky(game.s.stock)?1:0),'Diseños de deco']];
  stats.forEach(([n,label],i)=>{
    const x=808+i*280;
    ctx.fillStyle='#d8b88b';ctx.fillRect(x-140,955,3,89);
    text(String(n),x,978,48,220,'center','#2d7b6c');text(label,x,1027,27,250,'center');
  });
}
function card(game){
  const canvas=document.createElement('canvas');drawCard(canvas,game);
  canvas.toBlob(blob=>{if(blob)download(blob,game.s.name+'-Bistro.png')},'image/png');
}
function example(){
  const layout=[];
  function add(k,u,v,r=0,s=0){layout.push(L.make(k,u,v,r,s))}
  let n=0;
  function table(u,v,r){
    layout.push({...L.make('table',u,v,0,2),n:n++});
    const chair=L.step({u,v},(r+2)%4);
    add('chair',chair.u,chair.v,r,2);
  }
  for(const [v,k] of ['jacaranda','alacena','frutas','espresso','helecho','vajilla','vitrina','luna','jacaranda','flores'].entries())add(k,0,v,1);
  table(4,1,1);table(5,7,1);table(7,2,0);table(6,4,1);table(8,7,0);
  for(let i=1;i<10;i++)add('estrellas',i,5);
  for(const [k,u,v] of [['biblioteca',3,0],['piano',6,0],['jacaranda',9,0],['farol',9,3],['farol',9,5],['acuario',3,9],['cama',4,9],['fuente',6,9],['jacaranda',8,9],['neon',1,0],['gramofono',8,0],['flores',9,9],['sillon',5,0],['carrito',1,9]])add(k,u,v);
  friend=readPlan(JSON.stringify({type:tag,name:'Jacarandá',stars:1,theme:2,cloth:0,lamps:1,floor:2,tables:1,layout}));
}
const door=(name,label,action,cls='')=>'<button class="door '+cls+'" data-action="'+action+'">'+icon(name)+label+'</button>';
function options(){
  return '<div class="photo"><canvas data-card role="img" aria-label="Postal de tu local"></canvas></div>'+
    '<div class="doors">'+door('sofa','Descargar postal','postcard','main')+door('note','Guardar invitación','invite')+'</div>'+
    '<h2>Visitar otro local</h2><div class="doors">'+door('book','Abrir invitación','visit')+door('barrio','Local de ejemplo','example')+'</div>'+
    '<p class="credits">La invitación lleva el nombre, las estrellas y el diseño del local. Nada más.</p>';
}
function comparison(game){
  if(!friend)return options();
  const both=[game,friend].map(g=>[L.metrics(g.plan,2.1,8.2,0,g.wait).plates,g.fame,g.plan.walk]);
  // El mejor de cada dato va en verde. En los pasos gana el menor.
  const section=(g,label,me)=>{
    const best=(k,sign)=>sign*(both[me][k]-both[1-me][k])>.05;
    const fact=(name,k,text,title,sign=1)=>'<div class="medal'+(best(k,sign)?' best':'')+'">'+icon(name)+'<b>'+text+'</b><small>'+title+'</small></div>';
    return '<article><h3>'+label+'</h3><div class="photo"><canvas></canvas></div><div class="medals">'+
      fact('chef',0,fixed(both[me][0]),'Platos/min')+fact('star',1,g.fame,'Fama')+fact('route',2,fixed(both[me][2]),'Pasos',-1)+'</div></article>';
  };
  return '<div class="comparison">'+section(game,'Tu local',0)+section(friend,'De visita',1)+'</div><p class="credits">Los dos con el mismo equipo. Tocá una postal para ampliarla.</p>'+
    '<div class="deal"><button class="buy" data-panel="friends">Volver a visitas</button></div>';
}
function render(game){
  const mine=document.querySelector('[data-card]');
  if(mine){drawCard(mine,game);return}
  const cards=document.querySelectorAll('.comparison canvas');
  [game,friend].forEach((g,i)=>{
    if(!cards[i])return;
    drawCard(cards[i],g);
    cards[i].onclick=()=>{
      const parent=cards[i].closest('article');
      parent.classList.toggle('enlarged');
      cards[1-i].closest('article').hidden=parent.classList.contains('enlarged');
    };
  });
}
globalThis.MigaVisits={download,publicPlan,readPlan,invite,visit,card,example,options,comparison,render};
})();

