// La ciudad y el local se ilustran en el lienzo. El jardín y el mobiliario fijo se cachean.
(()=>{
'use strict';
const tau=Math.PI*2, pi=Math.PI, ink='#693f31',edge='#945538',light='#fff6dc',dark='#502f29';
const P=(u,v,z=0)=>[(v-u)*63,(u+v)*30-z];
let c,seed,style,time,game,view,night=0,less=false;
let random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const pick=arr=>arr[Math.floor(random()*arr.length)];
const palettes=[
  ['#569987','#34796b','#226052','#fae6bd','#e76447','#fff5d9','#b8533c'],
  ['#e67a76','#c8565e','#9c4755','#ffe9de','#e57b92','#fff4ee','#b45172'],
  ['#7d99c9','#5574af','#3d5785','#eae9fe','#9282cb','#feffff','#5e56a0'],
  ['#eda058','#ce6938','#9a522d','#fff1bb','#f19631','#fff5cf','#ac5521']
];
function at(x,y,fn,sx=1,sy=sx,angle=0){c.save();c.translate(x,y);c.scale(sx,sy);if(angle)c.rotate(angle);fn();c.restore()}
function paint(f,b,w=2){if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}}
function rect(x,y,w,h,f,b,l=2,r=0){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,b,l)}
function e(x,y,a,h,f,b,w=2,rot=0){c.beginPath();c.ellipse(x,y,a,h,rot,0,tau);paint(f,b,w)}
function ln(x,y,u,v,b,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(0,b,w)}
function path(d,f,b,w=2){const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}}
function poly(a,f,b,w=2){c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();paint(f,b,w)}
function grad(x,y,u,v,...colors){const g=c.createLinearGradient(x,y,u,v);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
function text(t,x,y,n,f,weight=600){c.save();if(c.getTransform().a<0){c.translate(x,0);c.scale(-1,1);x=0}c.fillStyle=f;c.font=weight+' '+n+'px Fredoka, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y);c.restore()}
function glow(x,y,r,from,to){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,from);g.addColorStop(1,to);e(x,y,r,r,g)}
function shadow(x,y,rx,ry,a=.25){
  at(x,y,()=>{const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(83,38,26,'+a+')');g.addColorStop(.58,'rgba(83,38,26,'+(a*.64)+')');g.addColorStop(1,'rgba(83,38,26,0)');e(0,0,1,1,g)},rx,ry);
}
function tile(u,v,a,b,z,fill,stroke,w=1.5){
  poly([P(u,v,z),P(u+a,v,z),P(u+a,v+b,z),P(u,v+b,z)],fill,stroke,w);
}
function box(u,v,a,b,z,h,top,left,right,out=ink,lw=2){
  const f=P(u+a,v,z),m=P(u+a,v+b,z),d=P(u,v+b,z),F=P(u+a,v,z+h),M=P(u+a,v+b,z+h),D=P(u,v+b,z+h);
  poly([f,m,M,F],left,out,lw);poly([m,d,D,M],right,out,lw);tile(u,v,a,b,z+h,top,out,lw);
}
function plane(u,v,side,fn,z=0){const [x,y]=P(u,v,z);c.save();c.transform(side,30/63,0,1,x,y);fn();c.restore()}
function flower(x,y,r=4,tint='#fffbea'){
  for(let i=0;i<5;i++){const a=i*tau/5;e(x+Math.sin(a)*r*.61,y+Math.cos(a)*r*.56,r*.46,r*.46,tint)}
  e(x,y,r*.38,r*.34,'#f7b835');
}
function paw(x,y,size,f){
  at(x,y,()=>{path('M-10 4 Q-2 -8 4 -3 C16 6 13 13 5 10 Q0 9 -6 11 C-12 12 -15 8 -10 4Z',f);
    for(let i=0;i<4;i++)e(-12+i*8,Math.abs(1.5-i)*6-13,3.3,4.7,f,null,0,(i-1.5)*.39)
  },size/30)
}
// Maceta con flores, para los alféizares.
function pot(x,y,size=1){
  at(x,y,()=>{shadow(0,1,23,9);MigaSprites.hang(c,'maceta-flores',6,3,60)},size);
}
// Cada barrio tiene sus propios tonos de árboles y arbustos, que cambian con la mudanza.
// Los sprites usan los colores del primero. Cada tono lleva el matiz y su margen
// en el dibujo, el matiz nuevo, cuánto varía, la saturación y, si hace falta, cuánto se aclara.
const autumn=[100,45,48,.25,1.25],teal=[100,45,140,.7,.9];
const foliage={
  green:[null,null,autumn,teal],
  bloom:[null,[350,24,262,.6,.8],[350,24,27,.4,1.05],[350,24,158,.6,.6]]
};
// Cambia las flores coral de una jardinera de por medio.
const lilac=[4,9,275,.5,.75];
const hues=kind=>foliage[kind][game.s.stars%4];
// Cada estación cambia el follaje por encima de los tonos del barrio. En otoño, cada planta elige
// entre dorado, naranja y rojizo; en verano, los árboles rosados ya perdieron la flor.
const fall=[[100,45,43,.2,2,.13],[100,45,27,.2,2,.12],[100,45,11,.2,1.6,.08]];
let climate=MigaClimate.read(0);
const winter=()=>climate.season===3?1:0;
function leaves(kind,evergreen){
  if(climate.season===2&&!evergreen)return kind==='bloom'?[350,24,40,.4,1.5,-.1]:fall[(seed>>>9)%3];
  if(kind==='bloom'&&climate.season===1)return [350,24,96,.4,1.15,-.17];
  if(kind==='bloom'&&climate.season===3)return [350,24,205,.4,.35];
  return hues(kind);
}
function bush(x,y,r,h,blossom=false,flip=false){
  shadow(x+6,y,r*1.2,h*.4,.23);
  at(x,y,()=>MigaSprites.scene(c,blossom?'arbusto-flores':'arbusto',r*1.3,flip,leaves('green'),winter()));
}
const trees={round:['arbol',282,74],bloom:['arbol-rosado',284,80],fruit:['naranjo',274,70],poplar:['cipres',286,48]};
function tree(x,y,r,kind='round'){
  const [name,height,wide]=trees[kind],flip=random()<.5;
  at(x,y,()=>{
    shadow(12,2,wide,wide*.34,.3);
    MigaSprites.scene(c,name,height,flip,leaves(kind==='bloom'?'bloom':'green',kind==='poplar'),winter());
    if(kind==='bloom'&&climate.season===0)for(let i=0;i<12;i++)e(random()*150-70,random()*30-10,4,2.3,'#ffd3cb',null,0,random()*2);
  },r/100);
}
// Lo que crece al ras: archivo, alto y ancho de la sombra.
const tufts=[['pasto-1',24,20],['pasto-1',21,18],['pasto-2',19,13],['pasto-2',17,12],['pasto-3',25,18],['pasto-flores',33,17],['trebol',16,14],['piedras',15,15]];
// Medidas del local según los terrenos comprados. U va de las ventanas a la calle y V, de la cocina al frente.
// du y dv dicen cuánto se corrió la esquina del fondo. El jardín no se mueve: avanza el local.
let U=10,V=10,du=0,dv=0;
const mid=()=>du/2;
function measure(){
  ({U,V}=L.size(game.s.land));du=U-10;dv=game.s.land.includes('o')?4:0;
}
// El local está a ras del suelo: solo asoma un umbral de 5 unidades, y la vereda empieza justo en su borde.
const road=.2,roadWide=2.52;
// Los faroles van del otro lado de la calle.
const streetLamps=()=>[P(U+road+3.2,3.1),P(U+road+3.2,Math.max(10.6,V-1.2))];
// Parcelas que todavía se pueden comprar, apoyadas en el suelo. Mientras se elige una, las paredes
// bajan a un murete para que se vean las de atrás. Su borde interior queda donde el murete deja de taparlas.
function lots(){
  const q=(u,v)=>P(u,v,-5),all={
    s:[q(U+.14,V+.14),q(U+.14,V+4),q(-.18,V+4),q(-.18,V+.14)],
    n:[q(-.46,-3.46),q(-.46,V+.14),q(-4,V+.14),q(-4,-3.46)],
    o:[q(U+.14,-3.46),q(-.46,-3.46),q(-.46,-7),q(U+.14,-7)]
  };
  return L.sides.filter(side=>!game.s.land.includes(side)).map(side=>({side,points:all[side]}));
}
// Terrenos sin comprar que quedan despejados, solo con pasto: el de adelante siempre y los de atrás al elegir.
function clearings(){
  const all={s:[0,V,U+road,V+4],n:[-4,-3.2,0,V],o:[-.2,-7,U,-3]};
  return Object.keys(all).filter(side=>!game.s.land.includes(side)&&(side==='s'||view.lots)).map(side=>all[side]);
}
// Centro de cada parcela, donde la interfaz apoya su cartel flotante.
function lotSpots(g){
  game=g;measure();
  return lots().map(({side,points})=>({side,x:points.reduce((n,p)=>n+p[0],0)/4,y:points.reduce((n,p)=>n+p[1],0)/4}));
}
function parcels(){
  for(const {side,points} of lots()){
    const over=view.lots===side,beat=.5+.5*Math.sin(time*3);
    poly(points,'rgba(122,214,98,'+(over?.62:.36+beat*.08)+')',null);
    // La cuadrícula muestra las casillas que suma.
    const [p,q,r,t]=points,mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
    const [nx,ny]=side==='s'?[4,U]:side==='n'?[V+3,4]:[U,4];
    for(let i=1;i<nx;i++)ln(...mix(p,q,i/nx),...mix(t,r,i/nx),'#f4ffd866',1.6);
    for(let i=1;i<ny;i++)ln(...mix(p,t,i/ny),...mix(q,r,i/ny),'#f4ffd866',1.6);
    c.lineJoin='round';const thin=Math.min(2,Math.max(1,.5/view.k));poly(points,null,'#2f7a3a',9*thin);poly(points,null,'#a6ee7f',4.5*thin);
  }
}
function lamp(x,y){at(x,y,()=>{shadow(4,1,34,12);MigaSprites.scene(c,'farol',200,false,null,winter()*2)})}
// Indica si un punto del suelo pertenece al local, a la calle o al terreno de adelante, que es solo pasto.
// Con margen negativo, las copas pueden asomarse al borde del paseo.
function reserved(x,y,margin){
  const u=y/60-x/126,v=y/60+x/126;
  const within=(a,b,A,B,m)=>u>a-m&&u<A+m&&v>b-m&&v<B+m;
  if(within(-.2,-3.5,U+.3,V+.3,.25)||within(U+road,-99,U+road+roadWide,99,margin))return true;
  if(clearings().some(r=>within(...r,margin)))return true;
  // Los faroles y lo que hay en la calle quedan a la vista.
  if(street.taken(x,y))return true;
  return streetLamps().some(([X,Y])=>Math.abs(x-X)<44&&y>Y-206&&y<Y+14);
}
// Un bosque cubre todo el pasto. Cada planta sale de su celda, así no cambia de lugar
// cuando el lienzo crece al mover la cámara.
function forest(W,H){
  const plants=[],stepX=150,stepY=74,after=seed;
  // Cada planta se queda en su lugar del mundo aunque se corra la esquina del local.
  const [sx,sy]=P(du,dv);
  const kinds=['round','round','poplar','round','bloom','fruit','round','poplar','bloom','round'];
  const plant=(y,fn)=>plants.push([y,seed,fn]);
  const clear=(x,y,w,h,low)=>{
    if(reserved(x,y,.22)||reserved(x-w*.4,y,.05)||reserved(x+w*.4,y,.05))return false;
    for(const t of [low,(low+1)/2,.94])for(const q of [-1,-.5,0,.5,1]){
      if(reserved(x+q*w*(t>.9?.5:1),y-h*t,-.4))return false;
    }
    return true;
  };
  // Detrás del local las copas pueden pasar por encima: las paredes se pintan después.
  const behind=(x,y)=>{const u=y/60-x/126,v=y/60+x/126;return !view.lots&&u<U+.1&&v<V+.1};
  for(let j=Math.floor((-H-sy)/stepY);j*stepY+sy<H+1040;j++){
    for(let i=Math.floor((-W-sx)/stepX)-1;i<=(W-sx)/stepX+1;i++){
      seed=(Math.imul(i+500,374761393)^Math.imul(j+500,668265263))>>>0;random();random();
      const x=(i+(j&1)*.5+(random()-.5)*.5)*stepX+sx,y=(j+(random()-.5)*.6)*stepY+sy;
      const kind=pick(kinds),full=98+random()*26,size=trees[kind];
      let r=full;
      if(behind(x,y)){if(reserved(x,y,.3))continue}
      else while(r>=56&&!clear(x,y,size[2]*1.45*r/100,size[1]*r/100,.36))r-=7;
      if(r>=56)plant(y,()=>tree(x,y,r,kind));
    }
  }
  // Los arbustos tapan el pasto que queda entre los árboles y los paseos.
  for(let j=Math.floor((-H-sy)/38);j*38+sy<H+760;j++){
    for(let i=Math.floor((-W-sx)/84)-1;i<=(W-sx)/84+1;i++){
      seed=(Math.imul(i+900,668265263)^Math.imul(j+900,374761393))>>>0;random();random();
      const x=(i+(j&1)*.5+(random()-.5)*.4)*84+sx,y=(j+(random()-.5)*.5)*38+sy;
      const r=44+random()*16,blossom=random()<.4,flip=random()<.5;
      if(reserved(x,y,2)&&clear(x,y,r,r*1.2,.3))plant(y,()=>bush(x,y,r,r*.8,blossom,flip));
    }
  }
  // Matas, flores, tréboles y piedritas, sueltas en el pasto y en hilera al borde de la vereda.
  const sprout=(x,y)=>{
    const [name,h,wide]=pick(tufts),flip=random()<.5;
    plant(y,()=>at(x,y,()=>{shadow(2,-1,wide,wide*.3,.2);MigaSprites.scene(c,name,h,flip,name==='piedras'?null:hues('green'),winter())}));
  };
  for(let i=-44;i<70;i++)for(const far of [0,1]){
    seed=Math.imul(i*4+far+900,668265263)>>>0;random();random();
    const along=i*.62+random()*.4+dv,off=U+road+(far?roadWide+.1+random()*.3:-.1-random()*.3);
    const [x,y]=P(off,along);
    // Nunca adentro del local.
    if(random()<.72&&!reserved(x,y,.04))sprout(x,y);
  }
  for(let j=Math.floor((-H-sy)/36);j*36+sy<H+760;j++){
    for(let i=Math.floor((-W-sx)/66)-1;i<=(W-sx)/66+1;i++){
      seed=(Math.imul(i+700,374761393)^Math.imul(j+300,1274126177))>>>0;random();random();
      const x=(i+(j&1)*.5+(random()-.5)*.8)*66+sx,y=(j+(random()-.5)*.8)*36+sy;
      // En los terrenos despejados también crecen matas sueltas.
      const u=y/60-x/126,v=y/60+x/126,lawn=clearings().some(([a,b,A,B])=>u>a+.3&&u<A-.3&&v>b+.7&&v<B-.1);
      if((!reserved(x,y,.5)||lawn)&&random()<.45)sprout(x,y);
    }
  }
  plants.sort((a,b)=>a[0]-b[0]).forEach(([,own,fn])=>{seed=own;fn()});
  seed=after;
}
// Césped de base: manchas planas de dos tonos y briznas sueltas. Las matas las suma el bosque.
const lawns=[['#a9cd74','#b7d884','#9bc168'],['#a2ca78','#b1d688','#93bd6b'],['#cdd17c','#dadd90','#bfc26d'],['#9dce8a','#aed99b','#8dc07b']];
const grass=()=>climate.season===2?['#cfc274','#dacf87','#b9ab5f']:climate.season===3?['#e9f1f7','#f7fbfe','#d3e0eb']:lawns[game.s.stars%4];
function lawn(W,H){
  const [base,high,low]=grass();
  rect(-W,-H,2*W,H*2+720,base);
  for(let i=0;i<W*H/2600;i++){
    const x=(random()*2-1)*W,y=random()*(H*2+700)-H,r=34+random()*58,f=i%2?high:low;
    // Tres óvalos juntos dan un borde irregular, como el de las copas.
    for(let k=-1;k<2;k++)e(x+k*r*.62,y+(random()-.5)*r*.24,r*(.5+random()*.2),r*(.2+random()*.08),f);
  }
  for(let i=0;i<W*H/420;i++){
    const x=(random()*2-1)*W,y=random()*(H*2+700)-H,s=3+random()*3;
    path('M'+(x-s)+' '+(y-s)+'L'+x+' '+y+'L'+(x+s*.2)+' '+(y-s*1.7)+'M'+x+' '+y+'L'+(x+s*1.2)+' '+(y-s*.8),0,low,1.7);
  }
}
// Una losa de la vereda. Hay seis, y la junta queda a la vista entre una y otra.
function slab(x,y,w,h){
  MigaSprites.lay(c,'losas',x+.025,y+.025,w-.05,h-.05,{part:[Math.floor(random()*3),Math.floor(random()*2)],cols:3,rows:2});
}
function pavement(){
  const long=[-30,75],wide=roadWide;
  // El canto se ve del lado de adelante.
  for(const [z,f] of [[-6,'#a87748'],[0,'#c99c66']]){
    tile(U+road,long[0],wide,long[1],z,f,'#80543a',2.4);
  }
  for(let i=-25;i<38;i++)for(let j=0;j<3;j++)onFloor(0,()=>slab((i+(j%2)*.5)*1.2,U+road+j*.84,1.2,.84));
}
function garden(W,H){
  lawn(W,H);pavement();
  forest(W,H);
  // Pétalos en el camino.
  if(climate.season===3)return drifts();
  const dry=climate.season===2,tones=dry?['#e08a35','#c9562f','#efb844','#a8632f']:['#fff4b5','#fcb395','#dfa970','#ffead1'];
  for(let j=0;j<(dry?300:climate.season===1?70:230);j++){
    const a=U+road+.2+random()*2.1,b=-3+random()*(V+8);
    const [x,y]=P(a,b),tone=pick(tones);
    if(dry)at(x,y,()=>{c.fillStyle=tone;c.fill(petal);c.fillStyle='#6b2f1c33';c.fill(fold)},.8+random()*.5,.5+random()*.3,random()*6);
    else e(x,y,2+random()*3,1.6,tone,null,0,random()*2);
  }
}
// Nieve amontonada contra los dos bordes de la vereda, con el medio despejado.
function drifts(){
  for(const [z,f,grow] of [[0,'#c6d8e6',1],[3,'#f6fafd',.94]])for(let i=-60;i<80;i++)for(const side of [.42,2.82]){
    seed=Math.imul(i*4+(side>1)+77,668265263)>>>0;random();random();
    const along=i*.42+random()*.2,off=U+road-.32+side+(random()-.5)*.24,r=(17+random()*15)*grow;
    const [x,y]=P(off,along,z);
    e(x,y,r,r*.42,f);
  }
  for(let i=0;i<26;i++){const a=U+road+.5+random()*1.5,b=-8+random()*(V+16),[x,y]=P(a,b);e(x,y,12+random()*16,4+random()*4,'#f3f8fcbb')}
}
// Plano del piso, visto desde arriba. x sigue a v, y sigue a u y una casilla mide 1.
function onFloor(z,fn){c.save();c.transform(63,30,-63,30,0,-z);fn();c.restore()}
// Una hilera de tablas a lo largo de v. La primera es más corta, para trabar las juntas.
function planks(u,v,length,first){
  for(let at=0;at<length-.01;){
    const b=Math.min(length-at,at?2.93:first),part=[0,Math.floor(random()*6)],mirror=random()<.5;
    tile(u,v+at,.5,b,0,'#f2b778');
    onFloor(0,()=>MigaSprites.lay(c,'tablas',v+at,u,b,.5,{part,rows:6,cut:b/3,mirror}));
    tile(u,v+at,.5,b,0,null,'#bd7f49',1.5);
    at+=b;
  }
}
// Una baldosa. Cada tira trae dos claras y dos de color, alternadas.
function ceramic(name,u,v,size,odd,mirrored=true){
  const part=[odd+2*Math.floor(random()*2),0],mirror=mirrored&&random()<.5;
  tile(u,v,size,size,0,'#c39467');
  onFloor(0,()=>MigaSprites.lay(c,name,v,u,size,size,{part,cols:4,mirror}));
}
function floor(){
  box(-.14,-.14,U+.28,V+.28,-5,5,'#cf8548','#edac62','#d08a4e',ink,2.5);
  const wood=!game.s.floor;
  if(wood)for(let i=0;i<U*2;i++)planks(i*.5,0,V,1+(i%3)*.89);
  if(game.s.floor){
    const name=game.s.floor===1?'mosaico':'huellas';
    for(let i=0;i<U;i++)for(let j=0;j<V;j++)ceramic(name,i,j,1,(i+j)%2,name==='mosaico');
  }
  tile(0,0,U,.62,0,'#95412938');tile(0,0,.48,V,0,'#9541292d');
  onFloor(1,()=>MigaSprites.lay(c,'felpudo',3.6,U-.7,1.8,1.24,{color:style[0]}));
}

// Paños de vidrio de ventana.png: de qué a qué distancia del centro de la ventana y entre qué alturas de la
// pared va cada uno. El sol los proyecta en el piso, así que la luz tiene el ancho del vidrio y las sombras
// de los travesaños. Si cambia la imagen, hay que volver a medirlos.
const panes={across:[[-69,-21.7],[-16.3,30.3],[35.7,69.3]],up:[[56,129],[135,151]]},sun=.0155;
const darkness=()=>{const h=(game.s.clock%300)/300;return Math.max(0,Math.min(1,(h-.64)*13,(1-h)*13))};
function sunlight(){
  // De noche no entra sol y con lluvia queda apenas un resplandor.
  const force=view.design?1:(1-darkness())*(1-.7*climate.strength);
  if(force<.02||view.lots)return;
  const from=panes.up[0][0]*sun,to=panes.up[1][1]*sun;
  c.save();c.globalAlpha*=force;
  onFloor(0,()=>{
    const g=c.createLinearGradient(0,from,0,to);g.addColorStop(0,'#fff7bce0');g.addColorStop(1,'#fff7bc96');c.fillStyle=g;
    for(const x of windowSpots())for(const [a,b] of panes.across)for(const [low,high] of panes.up){
      // Un borde tenue alrededor suaviza el contorno.
      for(const soft of [.03,0]){
        c.globalAlpha=force*(soft?.35:.75);
        c.fillRect((x+a)/63-soft,low*sun-soft,(b-a)/63+soft*2,(high-low)*sun+soft*2);
      }
    }
  });
  c.restore();
}

// Lo que se ve por las ventanas es el jardín de verdad: se guarda antes de levantar las paredes.
const outside=document.createElement('canvas');
let outsideBox=[-230,-300,860,480];
// Las ventanas del salón, por su distancia a la esquina. Una pared más larga lleva más.
const windowSpots=()=>[192,494,746,998].slice(0,V>17?4:V>13?3:2);
function keepOutside(W,H,R){
  outsideBox=[-230,-300,230+V*63,180+V*30];
  const [x,y,w,h]=outsideBox;
  outside.width=Math.ceil(w*R);outside.height=Math.ceil(h*R);
  outside.getContext('2d').drawImage(flat,(x+W)*R,(y+H)*R,w*R,h*R,0,0,w*R,h*R);
}
// Pinta el jardín en el hueco de una ventana. x, y y w son los de hang, y las esquinas van en
// unidades desde la punta de arriba a la izquierda de la imagen, tapadas apenas por el marco.
function seeThrough(x,y,w,h,corners){
  c.save();c.beginPath();for(const [p,q] of corners)c.lineTo(x-w/2+p,y-h+q);c.clip();
  c.drawImage(outside,...outsideBox);c.restore();
}
function wallWindow(x){
  // Sombra del marco y del alféizar sobre la pared.
  plane(0,0,1,()=>{rect(x-79,-164,172,120,'#6b3f3322',null,0,14);rect(x-85,-40,184,13,'#6b3f3330',null,0,4)});
  const y=x*30/63+13.3;
  seeThrough(x-8,y,202,217.7,[[37.3,17.3],[181.7,89.3],[181.7,186.7],[37.3,119.3]]);
  MigaSprites.hang(c,'ventana',x-8,y,202);
}
// Lo que sobresale de la pared trae la perspectiva y el espesor en su imagen. Se dibuja fuera del plano.
const relief=(x,y,fn)=>at(x-9,y+18*30/63,fn);// Lleva un texto hasta el frente de un marco de 9 unidades de espesor.
// El letrero va alto para que no lo tape ninguna cafetera. x, y es el pie de las letras.
const sign={get x(){return -320-63*mid()},get y(){return -131+30*mid()},size:.86};
// Letras corpóreas. Salen de la pared hacia el salón, así que se les ve el canto de arriba y el izquierdo.
function raised(str,x,y,size,depth,on){
  c.font='700 '+size+'px Fredoka, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  const at0=i=>[x-depth/2+i,y+(i-depth/2)*60/63];
  const [side,low,high]=on?['#f0932b','#ffd75e','#fffbe0']:['#c98a45','#f6d896','#fff8e0'];
  if(!on){c.fillStyle='#0d2b2855';c.fillText(str,x+depth*.75,y+depth*1.1)}
  c.strokeStyle=on?'#8a4a1c':'#56361f';c.lineWidth=size*.07+.6;
  for(let i=0;i<=depth;i++)c.strokeText(str,...at0(i));
  c.fillStyle=c.strokeStyle=side;c.lineWidth=.8;
  for(let i=0;i<depth;i++){c.strokeText(str,...at0(i));c.fillText(str,...at0(i))}
  const [X,Y]=at0(depth);
  c.strokeStyle=on?'#c9701f':'#7a4a28';c.lineWidth=size*.035+.2;c.strokeText(str,X,Y);
  c.fillStyle=grad(0,Y-size*.4,0,Y+size*.4,high,low);c.fillText(str,X,Y);
}
function signLetters(on){
  at(sign.x,sign.y,()=>{
    c.transform(1,-30/63,0,1,0,0);
    const name=game.s.name;
    c.font='700 54px Fredoka, sans-serif';const size=Math.min(54,54*112/Math.max(1,c.measureText(name).width));
    raised(name,0,-55,size,7,on);c.letterSpacing='6px';raised('BISTRÓ',3,-17,16.5,2,on);c.letterSpacing='0px';
  },sign.size);
}
// Las letras encendidas, con su halo, se pintan una vez y se superponen de noche.
let neon=null;
const neonBox=()=>[sign.x-140,sign.y-169,280,250];
function paintNeon(R){
  neon??=document.createElement('canvas');
  const [x,y,w,h]=neonBox(),live=c;
  neon.width=Math.ceil(w*R);neon.height=Math.ceil(h*R);
  const letters=document.createElement('canvas');letters.width=neon.width;letters.height=neon.height;
  c=letters.getContext('2d');c.setTransform(R,0,0,R,-x*R,-y*R);signLetters(true);
  c=neon.getContext('2d');
  for(const [color,blur] of [['#ff9a2e',26],['#ffc24d',11]]){
    c.shadowColor=color;c.shadowBlur=blur*R;c.drawImage(letters,0,0);
  }
  c.shadowBlur=0;c.shadowColor='transparent';c.drawImage(letters,0,0);c=live;
}
// Al anochecer parpadean un momento y quedan prendidas.
function signLight(){
  if(night<=.3||!neon)return;
  const on=Math.min(1,(night-.3)*8)*(night<.4&&Math.sin(time*13)>0?.25:1);
  const [x,y,w,h]=neonBox();
  c.save();c.globalAlpha=on;c.drawImage(neon,x,y,w,h);
  c.globalCompositeOperation='screen';glow(sign.x,sign.y-36,170,'#ffb44a55','#ff962400');c.restore();
}
// Letrero, pizarra, estante y sartenes de la pared del fondo de la cocina.
function kitchenDecor(depth){
  // Con un salón más ancho, todo queda centrado en la pared.
  plane(mid(),-depth,-1,()=>{
    for(let x of [72,196])ln(x,-183,x,-174,ink,3);
    // Sombras suaves sobre los azulejos.
    rect(276,-104,170,13,'#6b3f332b',null,0,5);for(let x of [306,338,370,402])e(x,-46,12,14,'#6b3f3326');
    rect(460,-175,115,80,'#6b3f3322',null,0,6);rect(33,-185,196,80,'#6b3f3322',null,0,15)});
  const [x,y]=P(mid(),-depth);
  MigaSprites.hang(c,'utensilios',x-350.6,y+164.9,143.7);MigaSprites.hang(c,'estante',x-356,y+125.7,195);
  MigaSprites.hang(c,'pizarra',x-517.2,y+178.3,125.7);MigaSprites.hang(c,'letrero',sign.x-4.5*sign.size,sign.y+50.7*sign.size,240*sign.size,style[1]);
  signLetters(false);
  plane(mid(),-depth,-1,()=>{relief(521.5,-102,()=>{
    text('CAFÉ',14,-46,20,light);ln(-14,-34,42,-34,'#ffda97');ln(-14,-26,26,-26,light);ln(-14,-18,23,-18,light);
    text('8',36,-21,12,light);
  })});
}
// Poste de madera donde termina una pared.
function post(length=V*63){at(length-16,2,()=>MigaSprites.pave(c,'viga',0,0,194,18,{tall:18}),1,1,-pi/2)}
// Muretes del modo de compra, en lugar de las paredes.
function lowWalls(){
  box(-.18,-3.18,U+.31,.21,0,10,'#ffbf74','#c37b49','#965337',ink,2.4);
  box(-.18,-3.18,.21,V+3.31,0,10,'#ffcb86','#bb6b42','#d9894c',ink,2.4);
}
function walls(){
  const plant=()=>at(-372-63*mid(),113+30*mid(),()=>{shadow(0,0,18,7);MigaSprites.hang(c,'maceta',0,3,50)});
  if(view.lots){lowWalls();K.counterWall();plant();return}
  plane(0,0,1,()=>{
    const W=V*63;
    rect(0,-196,W,196,style[3],ink,3);
    MigaSprites.pave(c,'empapelado',0,-184,W,130,{color:style[3]});
    MigaSprites.pave(c,'friso',0,-56,W,56,{color:style[0],tall:56});
    MigaSprites.pave(c,'viga',0,-196,W,15,{tall:15});
    post();
    // Sombra del reloj sobre el empapelado.
    e(350,-118,37,37,'#6b3f3326');
    rect(29,-151,54,78,'#6b3f3322',null,0,4);
  });
  windowSpots().forEach(wallWindow);
  MigaSprites.hang(c,'cuadro',47.4,-35.1,67,style[4]);
  plane(0,0,1,()=>relief(52,-78,()=>text('MIAU',0,-20,11,ink,700)));
  MigaSprites.hang(c,'reloj',335.5,84.5,87);
  box(-.18,-.18,.21,V+.31,192,11,'#ffcb86','#bb6b42','#d9894c',ink,2.4);
  plane(.03,-.18,1,()=>MigaSprites.pave(c,'viga',0,-203,(V+.31)*63,11,{tall:11}));
  box(-.05,-.05,.16,.16,0,194,'#cd864a','#bd7744','#93512f',ink,2);
  K.counterWall();
  plant();
  for(const x of windowSpots())x===192?pot(143,28,.8):pot(x+29,(x+29)*30/63-40,.75);
  // Las lámparas cuelgan de la viga. La imagen trae el florón, el cable y la bombita.
  for(const [x,y] of lampSpots()){
    at(x,y,()=>{
      MigaSprites.hang(c,'lampara',0,77,52.7,['#f59b3e',style[1],'#e88092'][game.s.lamps]);
      glow(0,65,48,'#ffdf6a60','#ffdf6100');
      if(game.s.lamps){
        c.save(); c.scale(Math.sign(x),1);
        for(const [p,q] of [[-62,-13],[-40,2],[-19,9],[22,28],[44,44],[68,50]])glow(p,q+10,17,'#ffe776a9','#ffe77100');
        MigaSprites.hang(c,game.s.lamps===1?'guirnalda':'guirnalda-colores',6.5,69,169);
        c.restore()
      }
    });
  }
}
function perimeter(){
  // Jardineras del frente.
  for(let i=0;i<2;i++){
    const rows=i?Math.floor(U/3.29):3;
    for(let j=0;j<rows;j++){
      if(!i&&j===1)continue;
      // Del lado de la calle, la última hilera va desde la entrada hasta la esquina.
      const edge=i?V:U;
      let t=.28+j*(i?(U-3.42)/Math.max(1,rows-1):3.29),end=t+2.76;
      if(!i&&j===2){t=5.45;end=V-.38}
      // Cada jardinera se arma con cajones iguales. El punto de apoyo es la esquina de adelante.
      const span=1.38,n=Math.max(1,Math.floor((end-t+.05)/span)),from=t+Math.max(0,(end-t-n*span)/2);
      for(let k=0;k<n;k++){
        const near=from+(k+1)*span,[x,y]=i?P(near,edge+.18,1):P(edge+.18,near,1);
        at(x,y,()=>MigaSprites.scene(c,'cantero',130,i,(i+j+k)%2?lilac:null,winter()*2));
      }
    }
  }
  // El cartel y la maceta van en la vereda, contra el local.
  at(...P(U+.95,2.9),()=>{
    shadow(4,-19,62,30,.34);MigaSprites.scene(c,'cartel',146,false,null,winter()*2);
  });
  at(...P(U+.62,6.1),()=>{shadow(3,-6,36,16,.36);MigaSprites.scene(c,'maceta-entrada',104,false,null,winter())});
}
function sparkle(x,y,r,f){
  at(x,y,()=>{path('M0 -1Q.13 -.11 .83 0Q.13 .12 0 1Q-.13 .12 -.83 0Q-.13 -.11 0 -1',f)},r)
}
function coin(x,y,r,t=0){
  at(x,y,()=>{
    MigaSprites.badge(c,'coin',0,1,52);
    sparkle(15,-14,6+Math.sin(t*4)*2,'#fffbd9')
  },r/22)
}
function bubble(a,x,y){
  const waiting=a.phase==='order',ready=!waiting&&a.phase!=='cook', call=waiting||a.phase==='ready'&&!game.s.waiter, hover=view.hover==='order'+a.i;
  const r=33*Math.max(1,Math.min(1.4,.78/view.k));
  const p=1+Math.sin(a.bounce*pi)*.14+(hover?.07:0)+(call?.05*Math.sin(time*5):0);
  at(x,y,()=>{
    e(1,5,34,34,'#713d2950');
    MigaSprites.badge(c,ready?'globo-listo':'globo',0,0,100);
    // El anillo se llena mientras se cocina.
    if(!waiting){
      e(0,0,29.4,29.4,null,'#ecd6ae',4.4);
      c.beginPath();c.arc(0,0,29.4,-pi/2,tau*(ready?1:Math.max(0,1-a.timer/game.cookTime(a.dish)))-pi/2);
      paint(null,ready?'#7ac453':'#ffa932',4.4);
    }
    window.drawDish(c,a.dish,0,-1,48,time);
    if(waiting||ready)MigaSprites.badge(c,ready?'listo':'pedir',23,21,27);
  },r/33*p);
  view.hits.push({x,y,r:r+9,id:'order',a});
}
const L=MigaLayout;
const anchor=p=>P(...L.center(p));
function piece(p,x,y,dish=null){
  MigaSprites.piece(c,p,x,y,{rotation:p.r,theme:game.s.theme,cloth:game.s.cloth,dish,time,style:p.s});
}
function tileMark(p,fill,stroke,l=2){if(p&&L.inside(p,game.s.land))tile(p.u,p.v,1,1,.5,fill,stroke,l)}
function badge(p,label,col,dy=0){
  if(!L.inside(p,game.s.land))return;
  const [x,y]=anchor(p);
  at(x,y+dy,()=>{
    e(0,1,15,15,'#5a3527aa');e(0,0,14,14,col,'#fff9e3',2.3);
    text(label,0,-1,17,'#fff',700);
  },Math.max(1,.78/view.k));
}
function grid(d){
  const {plan,selected,ghost}=d;
  for(let i=0;i<=U;i++)ln(...P(i,0),...P(i,V),'#794d384f',1.6);
  for(let i=0;i<=V;i++)ln(...P(0,i),...P(U,i),'#794d384f',1.6);
  tileMark(L.entry(game.s.land),'#61c6aa8c','#27735e',3);
  if(plan.pickup)tileMark(plan.pickup,'#fff4ac8a','#ca8630',2.8);
  if(d.guides){
    for(const {path} of plan.live){
      const points=path.map(([u,v])=>P(u,v));
      if(!points.length)continue;
      c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
      paint(null,'#fffdee',9);paint(null,'#2a8b78',6);
      c.setLineDash([3,11]);paint(null,'#ffeeb2',2);c.setLineDash([]);
      e(...points.at(-1),6,6,'#2e8c74','#fff8c7',2);
    }
    const chosen=plan.live.find(t=>t.p===selected||t.chair===selected);
    if(chosen){
      c.beginPath();
      for(const [u,v] of chosen.guestPath.slice(1))c.lineTo(...P(u,v,4));
      paint(null,'#fff9e4',8);c.setLineDash([7,7]);paint(null,'#346bc2',5);c.setLineDash([]);
      tileMark(chosen.chair,'#468bef32','#4287da',3);
    }
  }
  for(const {p} of plan.problems)tileMark(p,'#df493866','#bc482e',3);
  if(selected)tileMark(selected,'#fff6a890','#fffdd4',4);
  if(ghost)tileMark(ghost,d.blocked?'#ec645b87':'#7cdfb4a1',d.blocked?'#ad3732':'#29866b',4);
}
// La cocina trabaja cuando hay un pedido de esa sección en el fuego.
const lampSpots=()=>[...[94,405,620,872].slice(0,windowSpots().length).map(x=>[x,x*30/63-191.8]),[-470-63*mid(),-148+30*mid()],[-660-63*mid(),-58+30*mid()]];
const K=MigaKitchen({P,at,onFloor,ceramic,rect,e,ln,path,poly,box,tile,plane,shadow,glow,text,paw,ink,light,ctx:()=>c,style:()=>style,post,decor:kitchenDecor,seeThrough,size:()=>({U,V,du,mid:mid(),low:!!view.lots})});
const street=MigaStreet({P,at,shadow,glow,seeThrough,hang:MigaSprites.hang,ctx:()=>c,size:()=>({U,V,road:U+road,wall:view.lots?10:203}),windows:windowSpots,climate:()=>climate});
const stationKeys=['coffee','oven','dough'];
function kitchen(){
  for(const k of stationKeys){
    const [x,y]=K.spot(k),busy=!view.design&&game.seats.some(a=>a.phase==='cook'&&game.station(a.dish)===k);
    const over=view.hover==='station'+k;
    at(x,y,()=>K.station(k,game.s[k]||0,time,busy),over?1.04:1);
    if(!view.design)view.hits.push({x,y:y-46,r:72,id:'station'+k,station:k});
  }
}
// Coco se para al costado de cada sección para no tapar los equipos.
const posts={coffee:[3.75,1],oven:[6.68,1],dough:[6.68,-1]},lane=-1.42;
const crews=new WeakMap();
function crew(){
  const cooking=view.design?[]:game.seats.filter(a=>a.phase==='cook').sort((a,b)=>a.ticket-b.ticket);
  const old=crews.get(game.seats);
  // Termina un pedido antes de pasar al siguiente.
  const order=cooking.find(a=>a.ticket===old?.ticket)||cooking[0];
  const place=order?game.station(order.dish):old?.place||'oven',[spot,face]=posts[place],goal=spot+mid();
  const dt=old?time-old.time:0;
  const next={place,goal,face,ticket:order?.ticket,time,u:goal,arrivals:old?.arrivals||new Map()};
  if(old&&!less&&dt>=0&&dt<.6){
    const gap=goal-old.u,step=dt*2.6;
    next.u=Math.abs(gap)<=step?goal:old.u+Math.sign(gap)*step;
  }
  next.moving=Math.abs(next.u-goal)>.01;next.busy=!!order;
  if(!view.postcard)crews.set(game.seats,next);
  return next;
}
let chef=null;
function drawChef(){
  chef=crew();
  const [x,y]=P(chef.u,lane);
  chef.x=x;chef.y=y;
  shadow(x,y,42,14);
  window.drawCat(c,x,y-3,{role:'chef',variant:0,facing:chef.moving?(chef.goal>chef.u?-1:1):chef.face,action:chef.moving?'walk':chef.busy?'cook':'idle',time,scale:.98});
  view.hits.push({x,y:y-56,r:44,id:'chef'});
}
// El mejor gatito de la suerte comprado saluda desde el extremo derecho de la barra.
const luckySpot=.55;
function luckyCat(add){
  const id=MigaInventory.lucky(game.s.stock);
  if(!id)return;
  const [x,y]=P(luckySpot,-.03,65);
  add(P(luckySpot,0)[1],()=>at(x,y,()=>MigaSprites.piece(c,{k:id,r:0,s:0},0,0,{time}),.56));
}
// Los platos listos esperan sobre la media pared, al costado del lugar del mozo.
function dispatch(spot,add){
  const pass=L.pass+du,way=spot.u>pass?-1:1,middle=spot.u+.5,start=way>0?Math.max(pass+.45,middle+.95):middle-.95,span=2.15,top=65;
  const at0=(u,v=-.03,z=top)=>P(u,v,z);
  const a=start-way*.22,b=start+way*(span+.22);
  poly([at0(a,-.15),at0(b,-.15),at0(b,.09),at0(a,.09)],'#fffaf0','#8a5237',2);
  poly([at0(a,.09),at0(b,.09),at0(b,.09,top-5),at0(a,.09,top-5)],'#c9ded5','#8a5237',1.6);
  // Comandas del lado del salón.
  for(let i=0;i<4;i++){
    const u=start+way*(.25+i*.55),h=[17,13,19,14][i];
    poly([at0(u-.1,.1,53),at0(u+.1,.1,53),at0(u+.1,.1,53-h),at0(u-.1,.1,53-h)],'#fff8e4',ink,1.4);
    for(const z of [48,44])ln(...at0(u-.06,.1,z),...at0(u+.06,.1,z),'#c79c70',1.2);
  }
  const [bx,by]=at0(start-way*1.8);
  at(bx,by,()=>{MigaSprites.hang(c,'timbre',0,9,35)});
  if(view.design)return;
  const list=game.seats.filter(s=>s.phase==='ready'||s.phase==='carry'&&game.staff.some(w=>w.job===s&&w.delay>0)).sort((x,y)=>x.ticket-y.ticket);
  const seen=chef.arrivals;
  seen.forEach((_,n)=>{if(!list.some(s=>s.ticket===n))seen.delete(n)});
  const gap=Math.min(.7,span/Math.max(1,list.length-1));
  list.forEach((s,i)=>{
    if(!seen.has(s.ticket))seen.set(s.ticket,less||view.postcard?-9:time);
    const t=Math.max(0,Math.min(1,(time-seen.get(s.ticket))/.5));
    const u=start+way*i*gap,[X,Y]=at0(u);
    const fx=chef.x+(X-chef.x)*t,fy=chef.y-52+(Y-3-chef.y+52)*t-46*Math.sin(pi*t);
    add(t<1?1e6:P(u,0)[1]+i*.01,()=>window.drawDish(c,s.dish,fx,fy,40,time));
  });
}
function drawLive(){
  if(!view.lots)street.peek();
  kitchen();drawChef();
  const d=view.design,p=d?d.plan:game.plan;
  let draws=[],add=(y,fn)=>draws.push({y,fn});
  for(const a of p.mats.values())piece(a,...anchor(a));
  sunlight();
  if(d)grid(d);
  if(p.pickup)dispatch(p.pickup,add);
  luckyCat(add);
  for(const a of p.solids.values()){
    const [x,y]=anchor(a);
    add(y,()=>{
      if(d)c.save();
      if(d?.selected===a){
        if(d.ghost)c.globalAlpha=.3;
        else{c.shadowColor='#fffbc4';c.shadowBlur=10;}
      }else if(d?.ghost && d.ghost.u===a.u&&d.ghost.v===a.v)c.globalAlpha=.35;
      const guest=!d&&a.k==='table'?game.seats.find(s=>s.i===a.n):null;
      piece(a,x,y,guest?.phase==='eat'?guest.dish:null);
      if(d)c.restore();
    });
  }
  if(!d){
    for(let a of game.seats){
      const [x,y]=P(a.u,a.v);
      const cat=a.cat,b=a.phase;
      if(b!=='free'){
        const seated=b!=='leave'&&b!=='walk';
        const [X,Y]=P(cat.u,cat.v);
        add(Y+.4,()=>{
          c.save();
          if(!seated){shadow(X,Y,38,14);c.globalAlpha=Math.max(0,Math.min(1,(U+.86-cat.u)*1.65));}
          window.drawCat(c,X,Y-(seated?21:0),{...cat,role:'guest',time:time+a.i,action:seated?(b==='eat'?'eat':'sit'):'walk',scale:1.04});
          if(seated&&cat.back)MigaSprites.backrest(c,X,Y,{style:a.data.chair.s,theme:game.s.theme,rotation:a.data.chair.r});
          c.restore();
        });
      }
      view.hits.push({x,y:y-48,r:61,a,id:'table'});
    }
    for(let [i,w] of game.staff.entries()){
      let [x,y]=P(w.u,w.v);
      if(game.staff.length>1&&Math.hypot(w.u-game.staff[1-i].u,w.v-game.staff[1-i].v)<.6)x+=i?22:-22;
      add(y+1,()=>{
        shadow(x,y,45,16);
        window.drawCat(c,x,y,{...w,role:'waiter',variant:i===0?2:8,action:w.job?'carry':w.route.length?'walk':'idle',time:time*1.13,scale:1.02});
      });
    }
  }
  draws.sort((a,b)=>a.y-b.y).forEach(o=>o.fn());
  if(d)c.globalAlpha=.55;
  perimeter();c.globalAlpha=1;
  // Los faroles y los puestos están del otro lado de la vereda: tapan a los que pasan.
  const passing=!d&&!view.postcard&&street.people();
  if(!d)street.puddles();
  if(passing)passing();
  for(const [x,y] of streetLamps())lamp(x,y);
  street.furniture();
  if(d){
    if(d.guides)for(const {p,distance} of d.plan.live)badge(p,String(distance),'#28765e',-78);
    for(const {p} of d.plan.problems)badge(p,'!','#c84f3a',-80);
    if(d.selected&&!d.ghost){
      const a=d.selected;
      tileMark(a,'#fff9ce28','#fff5a8',4);
      if(a.k==='chair'){
        const [x,y]=anchor(a),[xx,yy]=anchor(L.step(a)),dx=xx-x,dy=yy-y;
        at(x+dx*.6,y+dy*.6,()=>{path('M16 0L-11 -11L-6 0L-11 11Z','#fff9c4',ink,2.5)},1,1,Math.atan2(dy,dx));
      }
    }
    if(d.ghost&&L.inside(d.ghost,game.s.land)){
      c.save();c.globalAlpha=d.blocked?.45:.84;piece(d.ghost,...anchor(d.ghost));c.restore();
      tileMark(d.ghost,'#fff1',d.blocked?'#d2472d':'#fffed4',3);
    }
  }
}
function markers(){
  if(view.design||view.postcard)return;
  // Flecha sobre las secciones que ya se pueden mejorar.
  for(const k of stationKeys){
    const cost=game.cost(k);
    if(cost===null||cost>game.s.cash||game.required(k)>game.level)continue;
    const [x,y]=K.spot(k);
    at(x+52,y-104+Math.sin(time*3+x)*4,()=>{
      MigaSprites.badge(c,'mejorar',0,0,43);
    },Math.min(1.4,Math.max(1,.8/view.k)));
  }
  if(game.s.practice[game.s.featured]<=0){
    const dy=chef.y-104+Math.sin(time*3)*3,dx=chef.x-57;
    at(dx,dy,()=>{
      MigaSprites.badge(c,'insignia',0,0,56);
      MigaSprites.badge(c,'star',0,-1,32);
      sparkle(13,-15,7,'#fff');
    },(view.hover==='chef'?1.18:1)*Math.min(1.36,Math.max(1,.83/view.k)));
    view.hits.push({x:dx,y:dy,r:35,id:'chef'});
  }
  for(let a of game.seats){
    let [x,y]=P(a.u,a.v);
    const active=['order','ready','carry','cook'].includes(a.phase);
    const bob=Math.sin(time*3.3+a.i*1.57)*4;
    if(active)bubble(a,x-13*a.side,y-139+bob);
    if(a.tip||a.phase==='bill'){
      const X=x+81*a.side,Y=y-53+bob;
      const r=26*Math.max(1,Math.min(1.53,.78/view.k))*(view.hover==='tip'+a.i?1.14:1);
      glow(X,Y,48,'#fff469bd','#ffff9000');
      coin(X,Y,r,time);sparkle(X-28,Y+5,6+3*Math.sin(time*7),'#fffbd8');
      view.hits.push({x:X,y:Y,r:r+12,a,id:'tip'});
    }
  }
}
let flat=null,cacheKey='',size,ratio;
function cache(){
  const {w,h,k}=view;
  const W=Math.max(1160,Math.ceil(Math.max(view.ox,w-view.ox)/k/300)*300),H=Math.max(540,Math.ceil(Math.max(view.oy/k,(h-view.oy)/k-700)/300)*300);
  const R=Math.max(.55,Math.min(2.1,4300/(W*2),3550/(H*2+700),Math.ceil(view.dpr*view.fit*1.3*2)/2));
  const key=[W,H,R,game.s.theme,game.s.stars,game.s.land,!!view.lots,game.s.floor,game.s.name,game.s.lamps,climate.season,document.fonts.status].join();
  if(cacheKey===key)return;
  cacheKey=key;ratio=R;size=[W,H];seed=8126;
  if(!flat)flat=document.createElement('canvas');
  flat.width=Math.ceil(W*2*R);flat.height=Math.ceil((H*2+700)*R);
  const live=c;
  c=flat.getContext('2d',{alpha:false});c.lineJoin=c.lineCap='round';c.scale(R,R);c.translate(W,H);
  garden(W,H);rect(-W,-H,W*2,H*2+700,'#31534015');keepOutside(W,H,R);K.room();floor();walls();
  c=live;paintNeon(R);
}
function lightCycle(){
  const h=(game.s.clock%300)/300;
  night=darkness();
  const evening=Math.max(0,1-Math.abs(h-.645)*11);
  const x=-view.ox/view.k,y=-view.oy/view.k,w=view.w/view.k+1,hg=view.h/view.k+1;
  if(evening)rect(x,y,w,hg,'rgba(255,136,48,'+evening*.18+')');
  if(night){
    c.save();c.globalAlpha=night;
    rect(x,y,w,hg,'#20194e57');
    c.globalCompositeOperation='screen';
    if(!view.lots)for(const [x,y] of lampSpots())glow(x,y+65,141,'#ffba36bb','#ff962400');
    for(const [x,y] of streetLamps())glow(x,y-138,122,'#ffe05ac7','#ffb53200');
    for(let a of game.seats)glow(...P(a.u,a.v,56),129,'#ffb34659','#ffb14600');
    c.restore();
    if(!view.lots)signLight();
  }
  if(game.s.fever>0){
    const g=c.createRadialGradient(0,250,180,0,250,820);g.addColorStop(0,'#ffb83600');g.addColorStop(1,'#ff7b124f');
    rect(x,y,w,hg,g);
  }
}
// Un pétalo con su muesca en la punta y la mitad de abajo en sombra.
const petal=new Path2D('M-6 0C-4 -5 3 -6 7 -2.5L5 0L7 2.5C3 6 -4 5 -6 0Z'),fold=new Path2D('M-6 0C-2 1 2 1 5 0L7 2.5C3 6 -4 5 -6 0Z');
function petals(){
  // Pétalos en primavera, pocos en verano y hojas secas en otoño. En invierno no cae nada.
  const dry=climate.season===2;
  if(less||climate.season===3)return;
  for(let i=1;i<=(climate.season===1?14:48);i++){
    let t=(time*(.036+i%3*.008)+i*.237)%1;
    let x=(i*1451%2150)-1120+178*t+Math.sin(t*19+i)*24,y=-360+t*1240;
    // Adentro del local no cae nada.
    const a=y/60,b=x/126;if(a-b>-3.4&&a+b>-3.4&&a-b<U&&a+b<V)continue;
    const flip=Math.sin(time*3+i),s=(dry?1.15:.8)+(i%3)*.17;
    c.save();c.translate(x,y);c.rotate(time*1.37+i);c.scale(s,s*(.8+flip*.25));
    c.fillStyle=dry?['#e08a35','#cf5a30','#f0b942'][i%3]:i%5===0?'#fff4d6':['#fbb9c0','#d9c6f5','#f3a851','#dcefb4'][game.s.stars%4];c.fill(petal);
    c.fillStyle='#8a45401f';c.fill(fold);c.restore();
  }
}
function draw(ctx,g,v,t){
  c=ctx;view=v;game=g;measure();less=g.s.less;time=less?0:t;style=palettes[g.s.theme];
  climate=MigaClimate.read(g.s.clock);
  v.hits=[];cache();seed=2751;
  c.save();c.lineJoin=c.lineCap='round';
  if(v.design)rect(0,0,v.w,v.h,grass()[0]);
  c.translate(view.ox,view.oy);c.scale(v.k,v.k);
  c.drawImage(flat,-size[0],-size[1],flat.width/ratio,flat.height/ratio);
  if(!v.postcard)street.advance(t,!less&&!v.design,night,game.seats.map(a=>a.cat?.variant));
  if(view.lots){
    // La punta de la barra es más alta que el murete y queda por delante del verde.
    c.save();c.beginPath();c.rect(-9999,-9999,19999,19999);
    [P(-.18,.14),P(-.18,.14,65),P(-.18,-.2,65),P(.6,-.2,65),P(.6,.14)].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();c.clip('evenodd');parcels();c.restore();
  }
  drawLive();
  if(!view.design){
    if(!less)street.weather(-v.ox/v.k,-v.oy/v.k,v.w/v.k+1,v.h/v.k+1);
    lightCycle();street.fireflies(night);petals();
    if(!view.lots)markers();
  }
  c.restore();
}
// Miniatura de un equipo para la tienda.
function station(ctx,k,n,theme){
  c=ctx;style=palettes[theme];c.save();c.lineJoin=c.lineCap='round';
  // Los equipos del último nivel ocupan más: entran enteros con menos escala.
  const big=n===3&&k!=='coffee',size=big?.78:.85;
  c.translate(k==='dough'&&big?92:100,big?149:145);c.scale(size,size);
  K.station(k,n,0,false);c.restore();
}
window.MigaArt={draw,P,lotSpots,street,station,refresh:()=>cacheKey='',coin(ctx,x,y,r,t){c=ctx;coin(x,y,r,t)}};
})();

