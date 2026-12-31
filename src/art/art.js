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
function leaves(x,y,hue='#4f9461',size=1){
  at(x,y,()=>{
    for(let i=-3;i<=3;i++){
      const a=i*.38,r=28-Math.abs(i)*4+(i%2)*7,dx=Math.sin(a)*r,dy=-Math.cos(a)*r;
      ln(0,0,dx,dy,'#42694b',2.6);
      e(dx,dy,6.5,14,i%2?hue:'#88b94f','#416c45',1.75,a);
      ln(dx,dy,dx*.65,dy*.65,'#42694b',1.3);
    }
  },size)
}
function pot(x,y,size=1,tint='#d87c4b',flowers=false){
  at(x,y,()=>{
    shadow(0,1,23,9);
    path('M-15 -20L-12 -2Q0 5 12 -2L15 -20Z',tint,ink,2);
    path('M-12 -18L-9 -1Q-6 1 -3 0L-6 -18Z','#ffffff3b');
    rect(-18,-24,36,9,tint,ink,2,3);e(0,-23,17,5,ink);
    leaves(1,-23);
    if(flowers){flower(0,-57,8);flower(14,-49,6,'#ffd747');flower(-12,-45,7,'#ffada1')}
  },size)
}
function bush(x,y,r,h,blossom=false,mint=false){
  const base=mint?'#468660':'#639844',mid=mint?'#66ab73':'#8fbe4e',top=mint?'#89c67a':'#b6d96b';
  shadow(x+10,y,r*1.38,h*.66,.23);
  e(x,y-h*.38,r*.92,h*.54,base,'#517d43',2);
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    const dx=(i-3.5)*r*.219,dy=-h*(.19+random()*.22+j*.24)*(1-.47*Math.pow(dx/r,2));
    let rr=r*(.16+random()*.12);
    e(x+dx,y+dy,rr,rr*.91,j===0?base:mid);
    if(j===2)e(x+dx-2,y+dy-rr*.38,rr*.95,rr*.69,top);
  }
  for(let i=0;i<23;i++){
    const xx=x+(random()-.5)*r*1.83, yy=y-random()*h*.7-h*.08;
    if(blossom&&i%3===0)flower(xx,yy,r*.047+2,pick(['#ffe8db','#ffab8a','#ffdd57','#fff8db']));
    else e(xx,yy,2+r*.032,1.5+r*.017,i%2?top:base,null,0,random()*2-1);
  }
}
function tree(x,y,r,pink=false){
  shadow(x+26,y+7,112,43);
  at(x,y,()=>{
    path('M-20 0Q-6 -22 -16 -68L-39 -107L-26 -113L-9 -92L-11 -143L11 -143L8 -82L30 -102L36 -91L10 -57Q4 -25 21 0Q5 8 -20 0','#ae7149','#794e37',3);
    path('M-12 -5Q0 -52 -7 -85L-1 -80Q3 -21 9 -7','#d99b61');
    let shade=pink?'#d87779':'#488661',core=pink?'#ef9997':'#67a95f',mid=pink?'#ffb9a9':'#90c962',bright=pink?'#ffd4c0':'#bae073';
    // Cada barrio tiene sus propios árboles y flores, que cambian con la mudanza.
    const season=game.s.stars%4;
    if(season===1 && pink)[shade,core,mid,bright]=['#786fa7','#9b8bc4','#bfa9ed','#dfd3fb'];
    if(season===2)[shade,core,mid,bright]=pink?['#b96442','#d78044','#f39f4e','#ffca72']:['#838346','#a9974a','#d3b854','#ffe082'];
    if(season===3)[shade,core,mid,bright]=pink?['#369077','#4dae8d','#76c9a0','#a0e6af']:['#417965','#55975e','#84be76','#aadd90'];
    function puff(dx,dy,r){
      e(dx+4,dy+9,r*1.03,r*.95,shade);
      e(dx,dy,r,r,core);
      e(dx-5,dy-r*.29,r*.97,r*.76,mid);
      e(dx-12,dy-r*.53,r*.73,r*.48,bright);
      for(let i=0;i<14;i++){
        let xx=dx+(random()-.5)*r*1.56,yy=dy-r*.65+random()*r*1.07;
        e(xx,yy,r*.13,r*.072,i%2?mid:bright,0,1,random()*1.6-.8);
      }
    }
    for(let i=0;i<9;i++){let a=i*tau/9;puff(Math.cos(a)*58,-144+Math.sin(a)*44,38+random()*18)}
    puff(8,-134,48);puff(-24,-163,49);puff(24,-180,46);puff(-5,-198,42);
    if(pink)for(let i=0;i<15;i++)flower((random()-.5)*162,-105-random()*100,4+random()*4,'#ffe7da');
  },r/100)
}
function lamp(x,y){
  at(x,y,()=>{
    shadow(4,1,34,12);e(0,0,13,6,'#315557',ink);rect(-7,-31,14,31,'#397371',ink,2,4);
    rect(-4,-121,8,93,'#397371',ink,2,3);rect(-9,-122,18,7,'#edb951',ink,2,3);
    path('M-12 -122L-18 -153H18L12 -122Z','#ffec9b','#394f4b',4);
    ln(0,-151,0,-122,'#394f4b',3);path('M-23 -152L0 -171L23 -152Z','#4d8a76','#394f4b',3);e(0,-172,4,4,'#df9757',ink)
  })
}
function garden(W,H){
  rect(-W,-H,2*W,H*2+720,['#acce76','#a2ca78','#cdd17c','#9dce8a'][game.s.stars%4]);
  for(let i=0;i<3200;i++){
    let x=(random()*2-1)*W,y=random()*(H*2+660)-H,s=random()*5+2;
    e(x,y,s,s*.55,pick(['#c0da79','#afd57c','#9fca70','#c3de83','#a4cc6c']));
    if(i%10===0){ln(x,y,x+4,y-7,'#92b964',2);ln(x,y,x-4,y-5,'#92b964',2);}
    if(i%17===0)flower(x,y,3+random()*3,pick(['#fff9d2','#ffd558','#fff9d2']));
  }
  // Paseos de adoquines.
  for(let i=-18;i<25;i++){
    for(let j=0;j<3;j++){
      let q=i+(j%2)*.5, fill=pick(['#efce99','#f6dba8','#f0d09d','#f5d9a7']);
      tile(10.32+j*.84,q*1.2,.84,1.2,0,fill,'#dbb685',2);
      if(q*1.2<10.7)tile(q*1.2,10.32+j*.84,1.2,.84,0,fill,'#dbb685',2);
    }
  }
  for(let i=-14;i<=14;i++){
    const x=i*137+random()*80,y=-48+random()*95+Math.abs(x)*.29;
    tree(x,y,106+random()*52,i%4===1);
    bush(x,y+30,97,68,true,i%2);
  }
  for(let s of [-1,1]){
    for(let i=0;i<6;i++){
      tree(s*(690+random()*300),20+i*63,90+random()*60,i%3===1);
    }
    for(let i=0;i<6;i++)bush(s*(624+i*58),292+random()*47,64,58,true,i%2);
    for(let i=-5;i<9;i++)bush(s*(817-i*51),428+i*25,57,45,i%3!==1,i%2);
    tree(894*s,460,139,true);tree(727*s,546,115,s>0);
    bush(739*s,554,104,67,true,true);
    lamp(610*s,521);
    tree(558*s,696,128,s<0);
    bush(589*s,675,93,55,true,true);
    for(let i=0;i<6;i++)bush(s*(325+i*65),731-i*12,80,45,true,i%2);
  }
  // Pétalos en el camino.
  for(let j=0;j<230;j++){
    const a=10.7+random()*2.2,b=-1+random()*13;
    const [x,y]=j%2?P(a,b):P(b,a);
    e(x,y,2+random()*3,1.6,pick(['#fff4b5','#fcb395','#dfa970','#ffead1']),null,0,random()*2);
  }
}
function floor(){
  shadow(0,571,291,96,.3);
  for(let i=0;i<4;i++) tile(-.1,-.1,10.2+i*.12,10.2+i*.12,-38-i*2,'#61352010');
  box(-.12,-.12,10.24,10.24,-32,31,'#e6a561','#a4603e','#84422f',ink,3);
  box(-.14,-.14,10.28,10.28,-12,12,'#cf8548','#edac62','#d08a4e',ink,2.5);
  for(let i=0;i<20;i++){
    let start=0;
    for(let j=0;start<9.99;j++){
      let b=Math.min(10-start, j===0?1+(i%3)*.89:2.93);
      const q=i*.5;
      const fill=pick(['#efb26c','#f0b872','#f6c37f','#f2b778','#ffc987','#f7c27b','#f5bc75']);
      tile(q,start,.5,b,0,fill,'#c98b55',1.5);
      ln(...P(q+.47,start,.25),...P(q+.47,start+b,.25),'#ffdb99',1.7);
      for(let n=0;n<3;n++){
        const t=q+random()*.32+.08,s=start+random()*b*.6;
        ln(...P(t,s),...P(t,s+.15*b+random()*b*.17),'#d98f4a52',1.8);
      }
      if(random()<.39)e(...P(q+.25,start+b*.4),7,1.6,'#dc975a78',0,1,.44);
      start+=b;
    }
  }
  const patios=L.extensions.slice(0,game.s.plots);
  for(const [u,v] of patios){
    box(u,v,4,4,-32,30,'#e6a561','#a4603e','#84422f',ink,3);
    box(u,v,4,4,-12,12,'#cf8548','#edac62','#d08a4e',ink,2.5);
    for(let i=0;i<8;i++)for(let j=0;j<2;j++){
      tile(u+i*.5,v+j*2,.5,2,0,pick(['#ffc987','#f6c37f','#f2b778']),'#c98b55',1.5);
      ln(...P(u+i*.5+.46,v+j*2),...P(u+i*.5+.46,v+j*2+2),'#ffdb99',1.7);
    }
  }
  if(game.s.floor){
    const tf=game.s.floor===1?['#ffedc7','#d39169']:['#fff8dc','#9ac8b3'];
    for(let i=0;i<14;i++)for(let j=0;j<14;j++){
      if(!L.inside({u:i,v:j},game.s.plots))continue;
      tile(i,j,1,1,0,tf[(i+j)%2],'#f5debc',1.7);
      tile(i+.06,j+.06,.88,.88,0,null,'#fff7da53',1.4);
      if(game.s.floor===2&&(i+j)%2)at(...P(i+.5,j+.5),()=>{c.transform(1,.47,-1,.47,0,0);paw(0,0,24,'#eaf0c970')});
    }
  }
  tile(0,0,10,.62,0,'#95412938');tile(0,0,.48,10,0,'#9541292d');
  // Luz del ventanal.
  for(let j of [2.4,6.9])for(let i=0;i<3;i++)tile(0,j+i*.69,4.75,.62,.01,'#fff9af4c');
  tile(9.33,3.63,1.18,1.74,1,style[2],ink,2.5);
  tile(9.38,3.68,1.08,1.64,1,style[0],light,2.2);
  at(...P(9.91,4.5,1),()=>{c.transform(1,.475,-1,.475,0,0);paw(0,0,32,light)});
}

function bottle(x,y,f,r=1){
  at(x,y,()=>{
    path('M-7 -4L-7 -18Q-7 -23 -3 -25V-34H3V-25Q7 -23 7 -18V-4Q5 0 0 0Q-5 0 -7 -4Z',f,ink,1.9);
    rect(-4,-36,8,4,'#cd8451',ink,1.3,1);rect(-6,-17,12,10,'#ffeabe');ln(-3,-22,-3,-19,'#ffffffa8',2);
  },r)
}
function wallWindow(x,w){
  const y=-160,h=111;
  rect(x-6,y-5,w+12,h+13,'#b87743',ink,3,12);
  rect(x-2,y-2,w+4,h+4,light,ink,1.8,9);
  c.save();rect(x,y,w,h,grad(0,y,0,y+h,'#85ccda','#e2f3dd'));c.clip();
  for(let i=0;i<6;i++){
    const X=x+random()*w,Y=y+37+random()*25;
    e(X,Y,18,5,'#fffef1');e(X+3,Y-3,9,7,'#fffef1');
  }
  for(let i=0;i<7;i++){
    const H=random()*32+28;
    rect(x+i*27,y+h-H,26,H,pick(['#8bb3b1','#abc7be','#adcfd2']));
    rect(x+i*27+8,y+h-H-7,12,8,'#9cbdbd');
    for(let j=0;j<2;j++)rect(x+i*27+j*11+4,y+h-H+8,5,10,'#fff5ce')
  }
  for(let i=0;i<18;i++)e(x+random()*w,y+h-random()*18,18,15,pick(['#a9d278','#89bd77','#669e6e']));
  for(let i=0;i<3;i++)ln(x+w*i*.34,y+h+8,x+w*i*.34+62,y-15,'#fff5d755',13);
  c.restore();
  for(let i=1;i<3;i++)rect(x+w*i/3-3,y,6,h,'#ffe7b4','#9b643e',1.8);
  rect(x,y+32,w,6,'#ffe7b4','#9b643e',1.8);
  rect(x-10,-50,w+20,10,'#e6a35d',ink,2.5,3);
  ln(x-8,-48,x+w+8,-48,'#ffd598',2);
  for(let i=0;i<9;i++){
    const dx=x-9+i*(w+18)/9,width=(w+18)/9;
    rect(dx,y-12,width+.2,35,i%2?light:style[4],ink,1.8,[2,2,10,10]);
    rect(dx+1,y-10,width-2,17,'#ffffff28');ln(dx+2,y+6,dx+width-2,y+6,'#9b4d354a',2);
  }
}
function shelf(x,y,l){
  rect(x+14,y,10,20,'#894e35',ink,2,3);rect(x+l-25,y,10,20,'#894e35',ink,2,3);
  rect(x-2,y-6,l+4,10,'#e3a264',ink,2,3);ln(x+3,y-3,x+l-4,y-3,'#ffdd91',2)
}
function cups(x,y,n){
  for(let i=0;i<n;i++){
    let dy=y-i*10;
    e(x+11,dy-7,5,4,light,ink,1.5);
    rect(x-10,dy-13,21,14,light,ink,1.75,[2,2,6,6]);
    ln(x-8,dy-8,x+9,dy-8,style[1],2);
  }
}
function can(x,y,f,h=25){
  rect(x-10,y-h,20,h,f,ink,2,4);rect(x-11,y-h-4,22,6,'#b36d47',ink,2,2);
  rect(x-6,y-h*.63,12,10,light,null,0,2);e(x,y-h*.63+5,2,2,'#aa583c');
}
function walls(){
  for(let side of [-1,1]){
    plane(0,0,side,()=>{
      rect(0,-196,630,196,side<0?'#ffedc9':style[3],ink,3);
      if(side<0){
        for(let i=0;i<19;i++)for(let j=0;j<7;j++)rect(i*34,-183+j*24,33,23,j>3?pick(['#b1d4bd','#a6cfb5','#b8dac4']):pick(['#ffe6be','#ffebc7','#fbe2b8']),'#fff3d7',1.4,3);
      }else{
        for(let i=0;i<25;i++){
          rect(i*26,-184,9,158,'#fff9da60');
          for(let j=0;j<4;j++)e(i*26+17,-159+j*37,2,3,'#d392665c');
        }
      }
      for(let i=0;i<26;i++)rect(i*25,-49,25,49,style[0],style[2],1.7);
      rect(0,-55,630,8,'#c68550',ink,2);
      rect(0,-10,630,10,style[1],ink,2);
      rect(0,-195,630,13,'#b2693f',ink,2.5);ln(0,-190,630,-190,'#de965f',2);
      rect(615,-190,16,193,'#985532',ink,2.6);ln(618,-178,618,-12,'#cd8955',3);
      if(side>0){
        wallWindow(114,157);wallWindow(413,162);
        // Reloj de madera con orejas de gato.
        at(343,-129,()=>{
          path('M-28 -12L-30 -38L-10 -24H10L30 -38L28 -12','#b36a43',ink,3);
          e(0,3,33,33,'#814127',ink,2.5);e(0,0,31,31,'#d28b4d',ink,2.2);e(0,0,26,26,'#fff4d0',ink,1.7);
          for(let i=0;i<12;i++)e(Math.sin(i*pi/6)*21,Math.cos(i*pi/6)*21,1.65,1.65,ink);
          ln(0,0,-11,-8,ink,3.5);ln(0,0,9,-15,ink,2.6);e(0,0,3.3,3.3,style[4],ink,1.3);
          path('M-12 13Q0 18 12 13',0,'#dda568',1.8)
        });
        rect(26,-155,52,76,'#d6864d',ink,2.3,3);rect(31,-150,42,66,light,ink,1.8,2);
        paw(52,-125,24,style[4]);text('MIAU',52,-97,11,ink,700);
      }else{
        // Letrero esmaltado con bombitas y marquetería.
        for(let x of [70,213])ln(x,-181,x,-153,ink,3);
        rect(29,-160,225,87,'#77412c',ink,3,18);
        rect(27,-163,225,85,style[1],ink,3,18);rect(33,-157,213,73,null,'#fbdea2',2.2,14);
        for(let x of [43,236])for(let y of [-145,-96])e(x,y,3,3,'#fff2ad','#6b4b37',1.2);
        c.font='700 54px Fredoka';const sz=Math.min(54,54*128/Math.max(1,c.measureText(game.s.name).width));
        text(game.s.name,139,-124,sz,'#784732',700);text(game.s.name,139,-128,sz,'#fff3c8',700);
        text('B   I   S   T   R   Ó',139,-97,12,'#ffdd8f',700);
        paw(60,-122,23,'#ffda82');paw(218,-122,23,'#ffda82');
        shelf(277,-109,167);shelf(465,-109,118);
        for(let i=0;i<4;i++)can(295+i*25,-116,['#e99f44','#e66d52','#57988a','#eebd6a'][i],28+i%2*6);
        cups(404,-115,3);cups(429,-115,2);
        bottle(486,-115,'#788945',1.15);bottle(503,-115,'#d45439');bottle(520,-115,'#8bae54',1.22);
        ln(293,-86,423,-86,ink,3);
        for(let i=0;i<4;i++){
          const x=310+i*32;
          ln(x,-86,x,-60,'#75402e',4);
          e(x,-57,9,12,i%2?'#ce7853':'#414a50',ink,2);e(x,-56,6,8,i%2?'#e39362':'#697674')
        }
        rect(465,-88,113,73,'#915735',ink,2,4);rect(471,-82,101,61,'#385954',ink,2,2);
        text('CAFÉ',522,-66,20,light);ln(485,-54,561,-54,'#ffda97');ln(487,-46,541,-46,light);ln(487,-38,538,-38,light);
        text('8',553,-43,12,light);
      }
    });
  }
  box(-.18,-.18,10.31,.21,192,11,'#ffbf74','#c37b49','#965337',ink,2.4);
  box(-.18,-.18,.21,10.31,192,11,'#ffcb86','#bb6b42','#d9894c',ink,2.4);
  box(-.05,-.05,.16,.16,0,194,'#cd864a','#bd7744','#93512f',ink,2);
  pot(-554,146,.97,light);pot(523,195,.75,'#f78d5c',true);pot(143,18,.8,light,true);
  // Dos lámparas de latón.
  for(let x of [94,405,-282,-458]){
    let y=Math.abs(x)*30/63-192;
    at(x,y,()=>{
      ln(0,-6,0,37,ink,2.6);rect(-6,30,12,15,'#965c41',ink,2,4);
      e(0,60,11,11,'#fffacf','#bf6c3e',2);
      const tone=['#f59b3e',style[1],'#e88092'][game.s.lamps];
      path('M-24 56Q-19 34 0 36Q19 34 24 56Z',tone,ink,2.4);
      rect(-26,53,52,7,'#ffcd58',ink,2,4);path('M-13 48Q-9 41 -4 41',0,'#ffe99a',4);
      glow(0,65,48,'#ffdf6a60','#ffdf6100');
      if(game.s.lamps){
        c.save(); c.scale(Math.sign(x),1);
        path('M-76 -33Q-44 24 0 3Q45 67 89 46',0,'#724b3f',2);
        for(const [p,q] of [[-62,-13],[-40,2],[-19,9],[22,28],[44,44],[68,50]]){
          ln(p,q,p,q+7,ink,2.3);
          const color=game.s.lamps===1?'#fff594':(p%3?'#ff9e91':'#aff2ec');
          glow(p,q+10,17,'#ffe776a9','#ffe77100');e(p,q+11,5.4,6.5,color,ink,1.6);
          e(p-1.9,q+9,1.6,2.1,light);
        }
        c.restore()
      }
    });
  }
}
function perimeter(){
  // Jardineras del frente.
  for(let i=0;i<2;i++){
    for(let j=0;j<3;j++){
      if(!i&&j===1)continue;
      const edge=i&&game.s.plots>0&&j<game.s.plots+1||!i&&game.s.plots===3&&j===2?14:10;
      let t=.28+j*3.29, end=t+2.76;
      if(!i&&j===2)t=5.45;
      if(edge===14)t=Math.max(t,i?2.2:6.2);
      let [u,v,a,b]=i?[t,edge-.21,end-t,.39]:[edge-.21,t,.39,end-t];
      box(u,v,a,b,1,30,'#8e6541','#d4844d','#b6663d',ink,2.2);
      box(u-.04,v-.04,a+.08,b+.08,28,7,'#805337','#f1b670','#d38b54',ink,2);
      for(let n=t+.16;n<end;n+=.32){
        const [x,y]=i?P(n,edge,34):P(edge,n,34);
        e(x,y-5,17,13,'#428150');e(x,y-11,16,10,'#77ae4e');
        for(let k=0;k<5;k++)e(x+random()*22-11,y+random()*17-24,6,4,pick(['#82c060','#4b914e','#b0d25c']),0,1,random()*3);
        flower(x+random()*14-7,y-16,6+random()*3,pick(['#fc7562','#ffcd33','#ffc5ac','#fff9df']));
        if(random()>.53)flower(x+10,y-6,6,light);
      }
    }
  }
  at(...P(10.8,2.67),()=>{
    shadow(8,0,55,22);
    c.transform(1,.415,0,1,0,0);
    poly([[-22,-78],[34,-78],[53,-18],[-6,-18]],'#a95d3d',ink,2.6);
    for(let x of [-33,28])ln(x,-18,x-4,1,ink,8);
    rect(-39,-80,77,72,'#dd8c4f',ink,2.6,6);rect(-33,-74,65,59,'#37534c',ink,1.8,4);
    text('ABIERTO',0,-59,14,light,600);paw(0,-34,23,'#ffca6d');
    ln(16,-32,25,-32,light,2);ln(-16,-32,-25,-32,light,2)
  });
  if(game.s.plots<3)pot(...P(10.56,5.61),1.23,light,true);
}
function sparkle(x,y,r,f){
  at(x,y,()=>{path('M0 -1Q.13 -.11 .83 0Q.13 .12 0 1Q-.13 .12 -.83 0Q-.13 -.11 0 -1',f)},r)
}
function coin(x,y,r,t=0){
  at(x,y,()=>{
    e(0,3,22,22,'#d58220','#894621',2.4);e(0,0,22,22,'#ffda43','#995122',2.5);
    e(0,0,16,16,'#ffb52a','#e5891a',1.8);paw(0,0,23,'#da7116');paw(0,-1.5,23,'#ffeb69');
    path('M-17 -8Q-12 -18 -2 -18',0,'#fffbba',3.4);
    sparkle(15,-14,6+Math.sin(t*4)*2,'#fffbd9')
  },r/22)
}
function bubble(a,x,y){
  const waiting=a.phase==='order',ready=!waiting&&a.phase!=='cook', call=waiting||a.phase==='ready'&&!game.s.waiter, hover=view.hover==='order'+a.i;
  const r=33*Math.max(1,Math.min(1.4,.78/view.k));
  const p=1+Math.sin(a.bounce*pi)*.14+(hover?.07:0)+(call?.05*Math.sin(time*5):0);
  at(x,y,()=>{
    e(1,5,34,34,'#713d2950');
    let rim=ready?'#3f865c':ink;
    path('M-8 27L0 42L10 27','#fffbed',rim,2.5);
    e(0,0,34,34,'#fffbed',rim,2.5);
    e(0,0,29,29,'#fffae8','#f0dec1',4.5);
    c.beginPath();c.arc(0,0,29,-pi/2,tau*(ready?1:waiting?0:Math.max(0,1-a.timer/game.duration))-pi/2);
    paint(null,ready?'#7ac453':'#ffa932',4.6);
    window.drawDish(c,a.dish,0,-1,48,time);
    if(waiting){e(23,21,12,12,'#ef8a3c','#fff',2.3);paw(23,20,17,'#fff');}
    if(ready){
      e(23,21,11,11,'#53ad64','#fff',2.3);
      path('M18 21L22 25L29 17',0,'#fff',3);
    }
  },r/33*p);
  view.hits.push({x,y,r:r+9,id:'order',a});
}
const L=MigaLayout;
const anchor=p=>P(...L.center(p));
function piece(p,x,y,dish=null){
  MigaSprites.piece(c,p,x,y,{rotation:p.r,theme:game.s.theme,cloth:game.s.cloth,dish,time,style:p.s});
}
function tileMark(p,fill,stroke,l=2){if(p&&L.inside(p,game.s.plots))tile(p.u,p.v,1,1,.5,fill,stroke,l)}
function badge(p,label,col,dy=0){
  if(!L.inside(p,game.s.plots))return;
  const [x,y]=anchor(p);
  at(x,y+dy,()=>{
    e(0,1,15,15,'#5a3527aa');e(0,0,14,14,col,'#fff9e3',2.3);
    text(label,0,-1,17,'#fff',700);
  },Math.max(1,.78/view.k));
}
function grid(d){
  const {plan,selected,ghost}=d;
  for(let i=0;i<=10;i++){
    ln(...P(i,0),...P(i,10),'#794d384f',1.6);
    ln(...P(0,i),...P(10,i),'#794d384f',1.6);
  }
  for(const [u,v] of L.extensions.slice(0,game.s.plots)){
    for(let i=0;i<=4;i++){
      ln(...P(u+i,v),...P(u+i,v+4),'#794d385a',1.8);
      ln(...P(u,v+i),...P(u+4,v+i),'#794d385a',1.8);
    }
  }
  tileMark(L.door,'#61c6aa8c','#27735e',3);
  for(const p of [plan.chef,plan.pickup]){
    tileMark(p,'#fff4ac8a','#ca8630',2.8);
  }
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
function drawLive(){
  const d=view.design,p=d?d.plan:game.plan;
  let draws=[],add=(y,fn)=>draws.push({y,fn});
  for(const a of p.mats.values())piece(a,...anchor(a));
  if(d)grid(d);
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
  if(p.chef&&L.inside(p.chef,game.s.plots)){
    const [cx,cy]=anchor(p.chef),r=p.kitchen.r;
    add(cy+.1,()=>{
      c.save();if(d)c.globalAlpha=.93;shadow(cx,cy,49,16);
      window.drawCat(c,cx,cy-7,{role:'chef',variant:0,facing:r===0||r===3?1:-1,back:r>=2,action:game.s.chef||game.seats.some(a=>a.phase==='cook')?'cook':'idle',time,scale:1.1});
      c.restore();
    });
    view.hits.push({x:cx,y:cy-82,r:54,id:'chef'});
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
          if(!seated){shadow(X,Y,38,14);c.globalAlpha=Math.max(0,Math.min(1,(10.86-cat.u)*1.65));}
          window.drawCat(c,X,Y-(seated?21:0),{...cat,role:'guest',time:time+a.i,action:seated?(b==='eat'?'eat':'sit'):'walk',scale:1.04});
          if(seated&&cat.back&&!MigaSprites.external("chair"))MigaFurniture.draw(c,'backrest',X,Y,{style:a.data.chair.s,theme:game.s.theme,rotation:a.data.chair.r});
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
  if(d){
    if(d.guides)for(const {p,distance} of d.plan.live)badge(p,String(distance),'#28765e',-78);
    for(const {p} of d.plan.problems)badge(p,'!','#c84f3a',-80);
    if(d.selected&&!d.ghost){
      const a=d.selected;
      tileMark(a,'#fff9ce28','#fff5a8',4);
      if(a.k==='chair'||a.k==='hob'){
        const [x,y]=anchor(a),[xx,yy]=anchor(L.step(a)),dx=xx-x,dy=yy-y;
        at(x+dx*.6,y+dy*.6,()=>{path('M16 0L-11 -11L-6 0L-11 11Z','#fff9c4',ink,2.5)},1,1,Math.atan2(dy,dx));
      }
    }
    if(d.ghost&&L.inside(d.ghost,game.s.plots)){
      c.save();c.globalAlpha=d.blocked?.45:.84;piece(d.ghost,...anchor(d.ghost));c.restore();
      tileMark(d.ghost,'#fff1',d.blocked?'#d2472d':'#fffed4',3);
    }
  }
}
function markers(){
  if(view.design||view.postcard)return;
  if(game.s.practice[game.s.featured]<=0){
    const [X,Y]=anchor(game.plan.chef),dy=Y-103+Math.sin(time*3)*3,dx=X+69;
    at(dx,dy,()=>{
      e(0,2,24,24,'#ca7432',ink,2.5);
      e(0,-1,24,24,'#fff3c5',ink,2.2);
      path('M-9 5L-12 13L-4 9L-1 7L8 12L7 3L15 -4L5 -6L0 -15L-5 -6L-16 -4Z','#ffbf16','#aa511d',2);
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
  const W=Math.max(1160,Math.ceil(Math.max(view.ox,w-view.ox)/k/300)*300),H=Math.max(540,Math.ceil(Math.max(view.oy,h-view.oy-700)/k/300)*300);
  const R=Math.max(.55,Math.min(2.1,4300/(W*2),3550/(H*2+700),Math.ceil(view.dpr*view.fit*1.3*2)/2));
  const key=[W,H,R,game.s.theme,game.s.stars,game.s.plots,game.s.floor,game.s.name,game.s.lamps,document.fonts.status].join();
  if(cacheKey===key)return;
  cacheKey=key;ratio=R;size=[W,H];seed=8126;
  if(!flat)flat=document.createElement('canvas');
  flat.width=Math.ceil(W*2*R);flat.height=Math.ceil((H*2+700)*R);
  const live=c;
  c=flat.getContext('2d',{alpha:false});c.lineJoin=c.lineCap='round';c.scale(R,R);c.translate(W,H);
  garden(W,H);rect(-W,-H,W*2,H*2+700,'#31534015');floor();walls();c=live;
}
function lightCycle(){
  const h=(game.s.clock%300)/300;
  night=Math.max(0,Math.min(1,(h-.64)*13,(1-h)*13));
  const evening=Math.max(0,1-Math.abs(h-.645)*11);
  const x=-view.ox/view.k,y=-view.oy/view.k,w=view.w/view.k+1,hg=view.h/view.k+1;
  if(evening)rect(x,y,w,hg,'rgba(255,136,48,'+evening*.18+')');
  if(night){
    c.save();c.globalAlpha=night;
    rect(x,y,w,hg,'#20194e57');
    c.globalCompositeOperation='screen';
    for(let i of [94,405,-282,-458])glow(i,Math.abs(i)*30/63-127,141,'#ffba36bb','#ff962400');
    for(let i of [-610,610])glow(i,383,122,'#ffe05ac7','#ffb53200');
    for(let a of game.seats)glow(...P(a.u,a.v,56),129,'#ffb34659','#ffb14600');
    c.restore();
  }
  if(game.s.fever>0){
    const g=c.createRadialGradient(0,250,180,0,250,820);g.addColorStop(0,'#ffb83600');g.addColorStop(1,'#ff7b124f');
    rect(x,y,w,hg,g);
  }
}
function petals(){
  if(less)return;
  for(let i=1;i<=48;i++){
    let t=(time*(.036+i%3*.008)+i*.237)%1;
    let x=(i*1451%2150)-1120+178*t+Math.sin(t*19+i)*24,y=-360+t*1240;
    if(Math.abs(x)<610&&y>Math.abs(x)*.48-230&&y<620-Math.abs(x)*.48)continue;
    e(x,y,3+(i%3),1.8+Math.sin(time*3+i)*1.3,i%5===0?'#fff7d4':['#ffbba9','#dbc9ff','#f6a64d','#e2f9ca'][game.s.stars%4],null,0,time*1.37+i);
  }
}
function draw(ctx,g,v,t){
  c=ctx;view=v;game=g;less=g.s.less;time=less?0:t;style=palettes[g.s.theme];
  v.hits=[];cache();seed=2751;
  c.save();c.lineJoin=c.lineCap='round';
  if(v.design)rect(0,0,v.w,v.h,['#acce76','#a2ca78','#cdd17c','#9dce8a'][game.s.stars%4]);
  c.translate(view.ox,view.oy);c.scale(v.k,v.k);
  c.drawImage(flat,-size[0],-size[1],flat.width/ratio,flat.height/ratio);
  drawLive();if(!view.design){lightCycle();petals();markers();}
  c.restore();
}
window.MigaArt={draw,P,refresh:()=>cacheKey='',coin(ctx,x,y,r,t){c=ctx;coin(x,y,r,t)}};
})();

