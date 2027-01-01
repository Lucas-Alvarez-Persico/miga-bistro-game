// La vida en la calle: puesto, vecinos que pasan y clima.
// Usa las herramientas del lienzo de art.js, igual que la cocina.
(()=>{
'use strict';
const tau=Math.PI*2;
window.MigaStreet=T=>{
const {P,at,shadow,glow,hang,seeThrough}=T;
const sprite=(name,h,flip,snow)=>MigaSprites.scene(T.ctx(),'../calle/'+name,h,flip,null,snow);
const roll=(a,b)=>a+Math.random()*(b-a),some=list=>list[Math.floor(Math.random()*list.length)];
// Lo que hay del otro lado de la vereda: archivo, lugar, alto y ancho de la sombra.
// El último cambia con la estación.
const corner=[null,['heladero',158,62],['hojas',74,62],['gato-de-nieve',118,40]];
function props(){
  const {road,V}=T.size(),list=[['puesto',...P(road+4.5,7),250,104]];
  const own=corner[T.climate().season];
  if(own)list.push([own[0],...P(road+4.3,V+2.2),own[1],own[2]]);
  return list;
}
// Le reserva lugar entre las plantas.
const taken=(x,y)=>props().some(([,X,Y,h,w])=>Math.abs(x-X)<w+10&&y>Y-h-8&&y<Y+24);
function furniture(){
  const snow=T.climate().season===3?2:0;
  for(const [name,x,y,h,w] of props())at(x,y,()=>{shadow(4,-8,w,w*.34,.3);sprite(name,h,false,name==='gato-de-nieve'?0:snow)});
}
// Los vecinos recorren la calle de punta a punta y a veces se frenan frente a la entrada o al puesto.
const far=-13;
let street=0;
function route(){
  const {U,V,road}=T.size(),mid=road+1.45,path=[[mid,far],[mid,2.1],[mid,V-1.2],[mid,V+13]];
  street=U;
  return Math.random()<.5?path:path.reverse();
}
let passers=[],wait=3,clock=0,peek=null,nextPeek=14;
function spawn(busy){
  const free=[...Array(12).keys()].filter(i=>!busy.includes(i)&&!passers.some(p=>p.variant===i));
  const path=route();
  passers.push({variant:some(free),path,leg:0,u:path[0][0],v:path[0][1],speed:roll(1,1.35),rest:0,facing:1,back:false});
}
function walk(p,dt){
  if(p.rest>0){p.rest-=dt;p.facing=p.look;p.back=false;return true}
  const goal=p.path[p.leg+1];
  if(!goal)return false;
  const du=goal[0]-p.u,dv=goal[1]-p.v,left=Math.hypot(du,dv),step=p.speed*dt;
  if(left<=step){
    [p.u,p.v]=goal;p.leg++;
    // Se frena a mirar el puesto, el salón o la esquina.
    if(p.path[p.leg+1]&&Math.random()<.45){p.rest=roll(2.5,5);p.look=Math.random()<.5?-1:1}
    return true;
  }
  p.u+=du/left*step;p.v+=dv/left*step;
  if(Math.abs(dv-du)>.01)p.facing=dv>du?1:-1;
  p.back=du+dv<0;
  return true;
}
function pass(p,wet){
  const [x,y]=P(p.u,p.v),c=T.ctx();
  shadow(x,y,34,12);
  // El paraguas va detrás del gatito, con el mango del lado de la mano.
  if(wet)at(x+15*p.facing,y-8,()=>sprite('paraguas',143,p.facing<0));
  window.drawCat(c,x,y,{variant:p.variant,role:'guest',facing:p.facing,back:p.back,action:p.rest>0?'idle':'walk',time:clock+p.variant,scale:1});
}
// De a ratos, alguien espía por una ventana del salón. Se recorta en el vidrio, lejos de la lámpara.
function peeking(dt){
  if(!peek){
    nextPeek-=dt;
    if(nextPeek<0)peek={x:some(T.windows()),variant:Math.floor(roll(0,12)),t:0,facing:some([-1,1])};
    return;
  }
  peek.t+=dt;
  if(peek.t>7){peek=null;nextPeek=roll(22,50)}
}
function window_(){
  if(!peek)return;
  const c=T.ctx(),x=peek.x-8,y=peek.x*30/63+13.3,left=x-101,top=y-217.7;
  const rise=Math.max(0,Math.min(1,peek.t/.6,(7-peek.t)/.6)),glass=[[108,52.5],[181.7,89.3],[181.7,186.7],[108,152.3]];
  seeThrough(x,y,202,217.7,glass);
  c.save();c.beginPath();for(const [p,q] of glass)c.lineTo(left+p,top+q);c.clip();
  window.drawCat(c,left+146,top+190+(1-rise)*92,{variant:peek.variant,role:'guest',facing:peek.facing,action:'idle',time:clock,scale:.82});
  hang(c,'ventana',x,y,202);c.restore();
}
// Avanza una sola vez por cuadro. alive es falso en las postales, el editor y con movimiento reducido.
function advance(time,alive,night,busy){
  const dt=Math.max(0,Math.min(.1,time-clock));clock=time;
  if(!alive)return;
  const wet=T.climate().strength>.25;
  // Al comprar un terreno la calle se corre y los vecinos vuelven a empezar.
  if(street!==T.size().U)passers=[];
  wait-=dt;
  if(wait<0&&passers.length<2){spawn(busy);wait=roll(9,22)*(night>.5||wet?1.8:1)}
  passers=passers.filter(p=>walk(p,dt));
  if(peek||!wet)peeking(dt);
}
function people(){
  const wet=T.climate().kind==='lluvia',list=passers.map(p=>[P(p.u,p.v)[1],p]).sort((a,b)=>a[0]-b[0]);
  return ()=>list.forEach(([,p])=>pass(p,wet));
}
// Lo que cae no entra al local: se recorta la silueta de las paredes.
function outdoors(x,y,w,h,fn){
  const {U,V,wall}=T.size(),c=T.ctx(),cut=points=>{
    c.beginPath();c.rect(x,y,w,h);points.forEach(([p,q],i)=>i?c.lineTo(p,q):c.moveTo(p,q));c.closePath();c.clip('evenodd');
  };
  c.save();
  cut([P(U+.14,-3.18,-5),P(U+.14,-3.18,wall),P(-.18,-3.18,wall),P(-.18,V+.14,wall),P(-.18,V+.14,-5),P(U+.14,V+.14,-5)]);
  fn(c);c.restore();
}
const puddles=[[1.6,-1.5,34],[1.2,6.9,26],[2.3,9.6,38],[1.5,13.2,32],[2,-5.4,28],[1.3,17.5,36]];
// Los charcos van en la vereda, debajo de los que pasan.
function wetGround(){
  const {kind,strength:k}=T.climate(),c=T.ctx();
  if(kind!=='lluvia')return;
  c.save();
  for(const [u,v,r] of puddles){
    const [X,Y]=P(T.size().road+u-.32,v);
    c.globalAlpha=k*.85;c.fillStyle='#8fb0c4';c.beginPath();c.ellipse(X,Y,r,r*.36,0,0,tau);c.ellipse(X+r*.6,Y+4,r*.55,r*.22,0,0,tau);c.fill();
    c.fillStyle='#c3dbe6';c.beginPath();c.ellipse(X-r*.25,Y-r*.08,r*.42,r*.1,0,0,tau);c.fill();
  }
  c.restore();
}
function rain(c,x,y,w,h,k){
  // Salpicaduras en la vereda.
  c.strokeStyle='#eaf5ff';c.lineWidth=1.4;
  for(let i=0;i<34;i++){
    const t=(clock*1.5+i*.373)%1,turn=Math.floor(clock*1.5+i*.373),n=(i*7919+turn*104729)%1000/1000,b=-8+(i*.91+n*3)%28;
    const [X,Y]=P(T.size().road+.3+n*1.9,b);
    c.globalAlpha=k*.7*(1-t);c.beginPath();c.ellipse(X,Y,2+t*9,1+t*3.6,0,0,tau);c.stroke();
  }
  c.globalAlpha=k*.72;c.lineWidth=2.1;c.beginPath();
  for(let i=0;i<230;i++){
    const speed=980+i%5*90,X=x+(i*397.3+clock*-150)%w,Y=y+(i*911.7+clock*speed)%(h+40)-20,l=22+i%4*7;
    const q=X<x?X+w:X;c.moveTo(q,Y);c.lineTo(q-l*.16,Y+l);
  }
  c.stroke();
}
function snow(c,x,y,w,h,k){
  c.fillStyle='#fbfdff';c.globalAlpha=k*.95;c.beginPath();
  for(let i=0;i<280;i++){
    const r=2.2+i%4*.95,X=x+(i*397.3+Math.sin(clock*.8+i)*22+clock*14)%w,Y=y+(i*911.7+clock*(46+i%5*13))%(h+20)-10;
    const q=X<x?X+w:X;c.moveTo(q+r,Y);c.arc(q,Y,r,0,tau);
  }
  c.fill();
}
// Gotas que corren por los vidrios del salón.
function drips(k){
  const c=T.ctx();
  for(const at of T.windows()){
    const x=at-8,y=at*30/63+13.3,left=x-101,top=y-217.7;
    c.save();c.beginPath();for(const [p,q] of [[40,20],[180,90],[180,184],[40,118]])c.lineTo(left+p,top+q);c.clip();
    c.globalAlpha=k*.6;c.strokeStyle='#eef8ff';c.lineWidth=1.6;c.beginPath();
    for(let i=0;i<16;i++){const p=42+i*8.7,t=(clock*(.22+i%4*.07)+i*.377)%1,q=14+(p-37)/2+t*112;c.moveTo(left+p,top+q);c.lineTo(left+p,top+q+8+i%3*4)}
    c.stroke();c.restore();
  }
}
function weather(x,y,w,h){
  const {kind,strength}=T.climate();
  if(!kind)return;
  // El día nublado oscurece parejo, adentro y afuera: así no queda ningún borde alrededor del local.
  const sky=T.ctx();sky.fillStyle=(kind==='lluvia'?'rgba(56,76,118,':'rgba(122,150,196,')+.17*strength+')';sky.fillRect(x,y,w,h);
  outdoors(x,y,w,h,c=>(kind==='lluvia'?rain:snow)(c,x,y,w,h,strength));
  if(kind==='lluvia')drips(strength);
}
// Luciérnagas en las noches de verano.
function fireflies(night){
  if(T.climate().season!==1||T.climate().kind||night<.3)return;
  const c=T.ctx();c.save();c.globalCompositeOperation='screen';
  for(let i=0;i<36;i++){
    const side=i%2?1:-1,a=(i*137)%520;
    const x=side*(330+a+Math.sin(clock*.5+i*2)*34),y=760-a*.44+(i*53)%120+Math.cos(clock*.7+i)*20,on=Math.min(1,Math.max(0,.35+Math.sin(clock*1.6+i*1.9)));
    if(on<.05)continue;
    c.globalAlpha=night*on;glow(x,y,15,'#f4ff8ecc','#d8ff5a00');
    c.fillStyle='#fdffd0';c.beginPath();c.arc(x,y,2,0,tau);c.fill();
  }
  c.restore();
}
return {taken,furniture,advance,people,peek:window_,puddles:wetGround,weather,fireflies};
};
})();
