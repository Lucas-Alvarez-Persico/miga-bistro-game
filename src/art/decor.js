// Miga Bistró · catálogo de objetos independientes. El origen es el pie de cada pieza.
(() => {
'use strict';
const painters=new Map();
let c, time, turn;
const ink='#613b2c', wood='#bf7042', honey='#f5b562', trim='#894832', brass='#e99535',
  light='#fff3d2', cream='#fffcef', gold='#ffd153', melon='#f58350', red='#e95142',
  rose='#f5878b', mauve='#b38acf', teal='#53a390', jade='#327c6a', blue='#6693bf',
  mint='#99d8b5', water='#84d5e3', dark='#384655', green='#629e51', lime='#a5ce5d',
  leafInk='#405d3c', shade='#65372e33', shine='#fff9cf98', pi=Math.PI;
const register=(id,paint)=>painters.set(id,paint);
function draw(ctx,id,x,y,rotation=0,seconds=0){
  const paint=painters.get(id);
  if(!paint)return;
  c=ctx;time=seconds;turn=(rotation|0)&3;
  c.save();
  c.translate(x,y);
  c.scale(turn%2?-1:1,1);
  c.lineCap=c.lineJoin='round';
  paint();
  c.restore();
}
function at(x,y,fn,scale=1,angle=0){
  c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(scale,scale);fn();c.restore();
}
function slant(k,fn){c.save();c.transform(1,k,0,1,0,0);fn();c.restore()}
function fill(color,line,width){
  if(color){c.fillStyle=color;c.fill()}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
}
function oval(x,y,w,h,color,line=ink,width=2.2,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,pi*2);fill(color,line,width)
}
function dot(x,y,w,h,color,angle=0){oval(x,y,w,h,color,null,0,angle)}
function rect(x,y,w,h,r,color,line=ink,width=2.2){
  c.beginPath();c.roundRect(x,y,w,h,r);fill(color,line,width)
}
function poly(points,color,line=ink,width=2.2){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath();fill(color,line,width)
}
const shapes=new Map();
function path(d,color,line=ink,width=2.2){
  if(!shapes.has(d))shapes.set(d,new Path2D(d));
  const p=shapes.get(d);
  if(color){c.fillStyle=color;c.fill(p)}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
}
function arc(d,color=ink,width=2.2){path(d,null,color,width)}
function line(x,y,u,v,color=ink,width=2){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);fill(null,color,width)
}
function rod(x,y,u,v,w,color){line(x,y,u,v,ink,w+3.5);line(x,y,u,v,color,w)}
function shadow(w=34,h=11){
  dot(2,3,w*1.15,h*1.18,'#73342517');dot(0,1,w,h,shade)
}
function shineAt(x,y,r,color=cream){
  at(x,y,()=>path('M0 -8Q1 -1 7 0Q1 1 0 8Q-1 1 -7 0Q-1 -1 0 -8',color,null),r/8)
}
function halo(x,y,r){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#fff195b0');g.addColorStop(.57,'#ffdb6860');g.addColorStop(1,'#ffd76900');
  dot(x,y,r,r,g)
}
function paw(x,y,scale,color){
  at(x,y,()=>{
    path('M-10 4Q-5 -3 0 -3Q5 -3 10 4Q14 12 4 10Q0 8 -4 10Q-14 12 -10 4Z',color,null);
    for(let i=-1.5;i<=1.5;i++)dot(i*7.5,Math.abs(i)*4-11,3.1,4.6,color,i*.35)
  },scale)
}
function blossom(x,y,r,color=light,center=gold){
  at(x,y,()=>{
    for(let j=0;j<6;j++){
      const a=j*pi/3;
      dot(Math.sin(a)*.54,Math.cos(a)*.54,.34,.48,color,-a);
    }
    oval(0,0,.35,.35,center,'#b36134',.1)
  },r)
}
function heart(x,y,s,color){
  at(x,y,()=>path('M0 -4C-9 -16 -24 2 0 14C24 2 9 -16 0 -4Z',color,ink,1.6),s)
}
function leaf(x,y,a,s,color=green){
  at(x,y,()=>{
    path('M0 1Q-17 -14 0 -29Q17 -14 0 1Z',color,leafInk,1.8);
    line(0,-2,0,-19,leafInk,1.4);line(-3,-15,-4,-12,shine,1.7)
  },s,a)
}
function pot(color=melon,band=light){
  path('M-22 -28L-17 0Q0 12 17 0L22 -28Z',color);
  path('M9 -25L7 4L16 0L21 -25Z',shade,null);
  arc('M-13 -18L-11 -5',shine,3);
  path('M-24 -32V-23Q0 -12 24 -23V-32Z',band);
  oval(0,-31,24,7,trim);arc('M-15 -32Q0 -37 15 -32','#be774c',2)
}
// Jardinera
// Jardín
register('helecho',()=>{
  shadow(28);pot(teal,mint);paw(2,-7,.43,light);
  at(0,-30,()=>{
    for(let i=-3;i<=3;i++)leaf(0,0,i*.43,1.55-Math.abs(i)*.13,i%2?green:lime);
    leaf(1,-3,-1.84,1.12,green);leaf(-2,0,1.76,1.14,jade);leaf(0,0,.54,1.08,lime);
  })
});
register('flores',()=>{
  shadow(25);
  for(const [x,y] of [[-27,-55],[25,-54],[18,-71],[-12,-75],[0,-60]]){
    line(0,-20,x,y,leafInk,3);leaf(x*.54,y*.54-12,Math.sign(x)*1.03,.8);
    blossom(x,y,14,x===18||x===-27?gold:cream,x===18||x===-27?melon:gold)
  }
  path('M-14 -39Q-10 -31 -18 -24C-43 10 42 10 18 -24Q10 -31 14 -39Z',light);
  arc('M-21 -15Q0 -7 21 -15',teal,4);
  rect(-16,-40,32,8,4,teal);arc('M-16 -17Q-16 -22 -12 -24',cream,4)
});
register('cactus',()=>{
  shadow(29);pot(melon,honey);
  at(0,-31,()=>{
    path('M-12 1V-17Q-33 -17 -33 -38C-34 -52 -21 -52 -20 -38Q-20 -31 -12 -31V-52C-12 -71 12 -71 12 -52V-23Q24 -22 23 -34C24 -44 35 -44 35 -33Q37 -10 12 -10V1Z',green,leafInk);
    arc('M-5 -1V-50Q-4 -57 0 -58M-26 -42Q-27 -30 -20 -27',lime,4);
    for(const [x,y] of [[4,-44],[3,-23],[-24,-36],[-8,-32],[-3,-17],[29,-23],[8,-9]])line(x,y,x+3,y-3,light,2);
    blossom(5,-64,10,rose);blossom(-25,-48,7,'#ff9a73')
  })
});
register('limon',()=>{
  shadow(30);pot('#ce7445',light);
  rod(0,-32,1,-72,8,wood);rod(0,-47,20,-63,4,honey);
  for(const [x,y] of [[-23,-67],[20,-67],[7,-84],[-14,-87],[0,-68]]){
    oval(x,y,22,22,green,leafInk,2);dot(x-2,y-7,19,15,lime);dot(x-9,y-14,6,3,'#d9ea87',-.52)
  }
  for(const [x,y] of [[-28,-76],[-12,-58],[13,-68],[0,-93],[31,-72]]){
    dot(x+4,y-10,7,3,jade,-.54);oval(x,y,6.8,9.3,gold,trim,1.8,.29);dot(x-2,y-3,2,3,light)
  }
});
register('bonsai',()=>{
  shadow(34);
  path('M-31 -16L-26 0Q0 8 26 0L31 -16Z',jade);oval(0,-15,31,10,lime);
  path('M-17 -15C20 -30 -23 -33 -7 -59Q-7 -39 6 -39Q25 -44 16 -72Q38 -49 13 -31L7 -22L19 -16Z',wood);
  arc('M-5 -17Q28 -31 2 -38L-5 -55',trim,2);
  for(const [x,y,r] of [[16,-75,26],[-19,-56,27],[23,-42,19]]){
    oval(x,y,r,11,jade,leafInk);dot(x-3,y-7,r*.88,9,green);dot(x-5,y-11,r*.62,7,lime);
    dot(x+3,y-6,3,2,'#d3ef97');dot(x-11,y-9,5,2,'#d3ef97',-.3)
  }
  oval(-21,-16,5,4,'#b8c5b4');oval(19,-16,7,4,'#879d98')
});
register('bambu',()=>{
  shadow(35);
  for(const [x,y,k] of [[-20,-84,-.07],[20,-98,.13],[0,-117,0]]){
    at(x,-21,()=>{
      const h=21+y;rect(-6,h,12,-h,3,green,leafInk);line(-3,h+4,-3,-4,lime,3);
      for(let z=h;z<-5;z+=20)rect(-7,z,14,4,2,lime,leafInk,1.6);
      leaf(1,h+7,-1.15,.93,lime);leaf(2,h+18,1.33,.77,jade)
    },1,k)
  }
  path('M-33 -20L-26 2Q0 9 26 2L33 -20Z','#7d9389');oval(0,-20,33,9,light);
  for(let x=-21;x<29;x+=11)oval(x,-18-(x%3)*1.5,8,5,x%2?'#829b9a':'#b9cac3',ink,1.5);
  blossom(-14,-26,10,rose)
});
register('jacaranda',()=>{
  shadow(34);pot('#f3ce93','#b08ad3');
  path('M-8 -27Q-2 -41 -19 -70L-4 -58L1 -81L7 -55L22 -68L8 -42L11 -27Z',wood);
  for(const [x,y] of [[-24,-72],[23,-78],[-12,-97],[14,-97],[0,-79]]){
    oval(x,y,23,18,'#936ab0',ink,1.9);dot(x-2,y-7,21,15,mauve);
    for(let k=0;k<4;k++)blossom(x-13+k*8,y-9+Math.sin(k*5)*7,6,k%2?'#efd8ff':'#d59eea',light)
  }
  for(let i=0;i<3;i++){
    const t=(time*.32+i*.31)%1;dot((i%2?-1:1)*(20+Math.sin(t*13)*6),-58+t*49,4,2,mauve,t*9)
  }
});
register('pergola',()=>{
  shadow(42);
  arc('M-34 1V-75A34 34 0 0 1 34 -75V1',ink,12);
  arc('M-34 1V-75A34 34 0 0 1 34 -75V1',honey,7);
  for(const k of [-1,1]){
    at(k*34,0,()=>pot(light,rose),.56);
    for(let i=0;i<5;i++){
      const x=k*34,y=-20-i*16;
      leaf(x,y,i%2?.8:-.8,.68,i%2?green:lime);
      if(i%2===0)blossom(x,y-4,10,i===0?light:red)
    }
    for(let j=1;j<=3;j++)blossom(k*(32-j*8),-86-j*9,11,j%2?rose:red)
  }
  heart(0,-100,1,gold)
});

// Luces de sobremesa y luminarias
function foot(w,y,col){
  shadow(w+8);oval(0,0,w,w*.33,trim);oval(0,-4,w,w*.33,col);
  rod(0,-7,0,y,6,col);oval(0,-8,8,4,col);
}
// Luces
register('pie',()=>{
  foot(23,-83,brass);halo(0,-78,48);
  line(16,-76,16,-50,ink,1.7);oval(16,-48,3,4,gold);
  path('M-31 -69L-19 -104H19L31 -69Q0 -53 -31 -69Z',gold);
  path('M-22 -67L-15 -103H-7L-9 -64Z',shine,null);
  oval(0,-104,19,6,light);arc('M-28 -73Q0 -63 28 -73',brass,3);oval(0,-110,4,4,brass);
});
register('vela',()=>{
  shadow(29);
  oval(0,-4,28,11,mauve);oval(0,-8,24,8,light);rect(-15,-44,30,39,7,'#e2c6ed');
  path('M-15 -44V-31Q-13 -23 -9 -32Q-3 -40 1 -30C4 -21 8 -22 9 -34L15 -34V-44Z',light);
  oval(0,-45,15,6,cream);line(0,-45,0,-56,ink,3);
  halo(0,-61,33);
  at(0,-56,()=>{
    path('M-6 2Q-10 -5 1 -20Q12 -7 6 2Q0 9 -6 2Z',melon);
    dot(0,-3,4,7,gold)
  },1+Math.sin(time*6)*.06,.09*Math.sin(time*4));
  for(const k of [-1,1]){leaf(k*8,-4,1.01*k,.7);blossom(k*16,-7,6.5,mauve)}
});
register('hongo',()=>{
  shadow(33);halo(0,-38,44);
  path('M-12 -52L-20 -13Q-20 3 0 2Q20 3 20 -13L12 -52Z','#ffe891');
  for(const k of [-1,1]){dot(k*8,-21,2.5,3.5,ink);dot(k*13,-15,3,1.9,rose)}
  arc('M-4 -16Q0 -10 4 -16',ink,1.8);
  path('M-35 -43C-35 -84 35 -84 35 -43Q35 -30 0 -31Q-35 -30 -35 -43Z',red);
  for(const [x,y] of [[-20,-48],[-4,-62],[10,-47],[24,-52]])dot(x,y,6,5,cream);
  arc('M-27 -54Q-22 -63 -13 -65',shine,3);
  leaf(-12,1,-1.2,.7);blossom(-22,-5,7,gold)
});
register('farol',()=>{
  foot(20,-80,jade);
  rect(-7,-36,14,25,5,teal);rect(-11,-77,22,7,2,gold);
  halo(0,-93,40);
  path('M-13 -74L-22 -110H22L13 -74Z','#ffda64');
  path('M-8 -77L-14 -106H-5L-3 -77Z',light,null);
  line(0,-77,0,-111,jade,4);
  path('M-27 -109Q-17 -109 -4 -125H4Q17 -109 27 -109Z',teal);
  oval(0,-128,4,5,gold);rect(-26,-110,52,5,2,jade)
});
register('papel',()=>{
  foot(21,-106,trim);line(0,-101,0,-66,ink,5);
  halo(0,-71,50);
  rect(-15,-113,30,56,4,brass);
  oval(0,-78,32,35,red);
  for(let i=0;i<7;i++){
    const t=i/6*pi,l=30*Math.sin(t);line(-l,-106+i*9,l,-106+i*9,'#a83231',2)
  }
  oval(-7,-84,14,22,'#ffd5734d',null);
  paw(0,-76,1.44,light);
  rect(-15,-47,30,7,3,gold);line(1,-40,1,-32,ink,3);
  path('M0 -35L-7 -21Q0 -18 7 -21Z',red);
});
register('luna',()=>{
  foot(23,-49,blue);
  halo(0,-78,50);
  path('M18 -112C-52 -114 -48 -28 16 -43L32 -55C-15 -38 -26 -106 18 -112Z',gold);
  arc('M-6 -105Q-30 -96 -26 -69',light,4);
  line(8,-86,8,-65,trim,1.8);
  at(12,-81,()=>{poly([-4,-6,0,-14,4,-6,13,-5,7,1,8,10,0,6,-8,10,-7,1,-13,-5],light)},1,.14*Math.sin(time*2));
  shineAt(30,-98,6);shineAt(33,-68,4)
});
register('neon',()=>{
  foot(29,-73,dark);rect(-38,-106,76,72,18,dark);
  const face='M-22 -75L-25 -94L-10 -85Q0 -89 11 -85L25 -94L22 -75Q36 -50 0 -49Q-36 -50 -22 -75Z';
  arc(face,'#e35e994d',10);arc(face,'#ff8fb6',4);arc(face,light,1.3);
  for(const k of [-1,1]){
    at(k*11,-68,()=>arc('M-4 1Q0 -6 4 1',water,3));
    line(k*21,-64,k*31,-66,rose,2.4);line(k*21,-61,k*30,-57,rose,2.4)
  }
  arc('M-5 -59Q-1 -57 0 -62Q2 -57 5 -59',gold,2.4);
  shineAt(-28,-93,4+Math.sin(time*3)*2)
});
register('cristal',()=>{
  foot(29,-47,blue);
  halo(0,-75,50);
  oval(0,-76,37,40,'#2e627a');oval(0,-76,31,34,'#35517f',water,2);
  for(let i=0;i<17;i++)dot(Math.cos(i*3.8)*(8+i),-76+Math.sin(i*3.8)*(8+i),1,1,light);
  at(0,-76,()=>{
    oval(0,0,16,16,mauve);arc('M-15 -5Q0 2 15 -4',rose,5);
    arc('M-27 3Q0 15 27 3',ink,7);arc('M-27 3Q0 15 27 3',gold,4);
    dot(-6,-9,4,2,light,-.4)
  },1,-.47);
  const a=time*.85;oval(Math.sin(a)*28,-76+Math.cos(a)*30,4,4,gold);
  poly([-9,-113,0,-132,9,-113,0,-104],water);
  shineAt(-23,-101,7);shineAt(22,-60,5)
});

// Muebles, estantes y separadores
function chest(w,h,color=wood){
  shadow(w+4,14);
  slant(-.2,()=>{
    poly([-w+2,1,w-9,1,w-9,-h,-w+2,-h],color);
    poly([w-9,1,w,-6,w,-h-9,w-9,-h],trim);
    poly([-w+2,-h,-w+11,-h-9,w,-h-9,w-9,-h],honey)
  })
}
function books(x,y,n){
  const colors=[teal,red,honey,blue,rose,mint,melon];
  for(let j=0;j<n;j++){
    const h=17+Math.sin(j*4)*4;
    rect(x+j*7,y-h,7,h,1,colors[j%colors.length],ink,1.4);line(x+j*7+1,y-h+5,x+j*7+5,y-h+5,light,1.8)
  }
}
function vase(x,y,s,col=light){
  at(x,y,()=>{
    path('M-4 -20L-4 -13Q-16 0 0 1Q16 0 4 -13L4 -20Z',col);
    rect(-6,-23,12,5,2,honey);line(-5,-7,-4,-4,shine,2)
  },s)
}
// Rincones
register('pizarra',()=>{
  shadow(35);slant(-.25,()=>{
    rod(19,-65,36,-9,6,trim);line(27,-25,34,-25,honey,3);
    for(const k of [-1,1])rod(k*22,1,k*20,-77,6,wood);
    rect(-28,-80,56,65,5,honey);rect(-23,-75,46,55,2,'#33584d');
    paw(0,-59,.93,light);line(-17,-43,17,-43,gold,2);
    for(let j=0;j<3;j++){line(-16,-38+j*6,5-j*2,-38+j*6,light,1.7);dot(14,-38+j*6,2,1.4,mint)}
  })
});
register('puf',()=>{
  shadow(32);
  rect(-33,-32,66,34,15,teal);oval(0,-30,33,14,mint);
  for(let i=-2;i<=2;i++){at(i*11,-8-i*i,()=>arc('M-4 -5L0 0L4 -5',light,1.7))}
  paw(0,-29,.94,jade)
});
register('biombo',()=>{
  shadow(37);for(const s of [-1,1])at(s*18,0,()=>slant(-s*.33,()=>{
    rect(-18,-87,36,85,3,wood);
    rect(-13,-81,26,68,2,'#ffde9e');
    for(let i=0;i<9;i++)line(-12,-77+i*7,12,-77+i*7,'#d49157',1.5);
    for(let i=-1;i<=1;i++)line(i*7,-80,i*7,-15,light,2);
    rect(-15,-54,30,5,1,wood);oval(-14,-90,3,4,gold)
  }))
});
register('sillon',()=>{
  shadow(39,16);
  for(const s of [-1,1])rod(s*25,-17,s*28,1,6,wood);
  rect(-34,-71,68,53,17,'#ae4241');
  rect(-30,-69,61,50,14,'#ed7667');
  arc('M-23 -54Q-22 -63 -8 -63',shine,3);
  for(let n=-1;n<=1;n++)oval(n*14,-51,2.6,2.6,gold,trim,1.4);
  rect(-35,-34,70,26,10,'#a84543');rect(-32,-37,64,18,9,rose);
  at(-5,-41,()=>{rect(-15,-12,30,24,7,light);heart(0,-1,.58,red)},1,-.21);
  for(const k of [-1,1]){
    rect(k*31-9,-43,18,31,9,red);oval(k*31,-36,10,8,'#fa907e');dot(k*31-2,-38,4,2,shine)
  }
});
register('biblioteca',()=>{
  chest(38,95);
  slant(-.2,()=>{
    for(let i=0;i<3;i++)rect(-31,-90+i*29,55,25,2,trim,ink,1.7);
    books(-29,-66,7);books(-29,-37,4);vase(11,-37,.94,teal);
    rect(-27,-25,19,15,2,mint,ink,1.6);line(-22,-19,-13,-19,trim);books(-4,-8,4)
  })
});
register('baul',()=>{
  chest(41,39,teal);
  slant(-.2,()=>{
    path('M-39 -31V-45Q-33 -58 -19 -58H25Q41 -58 41 -45L32 -31Z',jade);
    for(let x of [-26,18])rect(x,-49,7,48,2,honey);
    rect(-8,-37,12,17,3,gold);dot(-2,-29,2,3,ink);
    at(12,-14,()=>{rect(-7,-5,14,10,2,cream);heart(0,0,.3,red)},1,.28)
  })
});
register('chimenea',()=>{
  chest(43,72,'#d87950');
  slant(-.2,()=>{
    for(let i=0;i<5;i++)line(-39,-13-11*i,32,-13-11*i,light,2);
    path('M-27 0V-28A23 23 0 0 1 19 -28V0Z',dark);
    rod(-19,-9,10,-15,7,wood);
    halo(-4,-24,27);
    at(-3,-8,()=>{
      path('M-3 0Q-19 -3 -12 -24L-8 -19L0 -40Q5 -34 6 -19L13 -27Q20 -4 4 0Z',red);
      path('M0 0Q-12 -1 -1 -24Q12 -4 0 0Z',gold,null)
    },1+Math.cos(time*7)*.07);
    rect(-43,-76,80,10,2,honey);
    vase(17,-77,1.2,teal);books(-29,-77,3)
  })
});
register('piano',()=>{
  chest(45,76, dark);
  slant(-.2,()=>{
    rect(-38,-73,68,35,3,'#525260');rect(-31,-69,54,25,3,dark,brass,1.5);
    rect(-45,-39,82,16,2,light);
    for(let i=0;i<15;i++){
      line(-42+i*5.4,-38,-42+i*5.4,-24,ink,1);
      if(i%7!==2&&i%7!==6)rect(-43+i*5.4,-39,3,9,0,dark,ink,1)
    }
    line(-43,-20,36,-20,brass,3);
    for(let k of [-1,1]){rect(-4+k*31,-17,7,18,2,dark);rect(-8+k*6,-6,6,8,1,gold)}
    paw(-3,-56,.71,gold);vase(-20,-80,1,rose)
  })
});


// Baldosas de 126 × 60. Los diseños se unen de borde a borde sin invadir al vecino.
// Pisos
function rug(id,col,fn){
  register(id,()=>{
    if(turn%2)c.scale(-1,1);
    c.transform(1,30/63,-1,30/63,0,0);
    c.rotate(turn*pi/2);
    rect(-31.5,-31.5,63,63,0,col,null);
    c.clip();
    fn()
  })
}
function frame(a,b){rect(-29,-29,58,58,1,null,a,3);rect(-25,-25,50,50,1,null,b,1.6)}
rug('baldosa',light,()=>{
  frame(teal,jade);
  for(let i=0;i<4;i++){
    c.rotate(pi/2);
    oval(0,-14,6,9,teal,jade,1.2);dot(-17,-17,4,4,melon)
  }
  blossom(0,0,13,melon)
});
rug('tablas','#d18952',()=>{
  for(let i=-1;i<=1;i++){
    const x=21*i;
    rect(x-10.5,-31.5,21,63,0,i%2?honey:'#ed9d64',trim,1.5);
    line(x-8,31,x-8,-31,shine);line(x-5,-28,x-5,-7,wood);line(x+4,8,x+4,27,wood);dot(x-1,0,2,6,wood,.17)
  }
});
rug('damero',light,()=>{
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2===0)rect(-31.5+i*15.75,-31.5+j*15.75,15.75,15.75,0,dark,null)
});
rug('sandia',cream,()=>{
  for(let i=-2;i<=1;i++){
    rect(-32,i*16,64,8,0,'#f377729e',null);
    rect(i*16,-32,8,64,0,'#f377729e',null)
  }
  frame(red,light)
});
rug('felpudo','#367567',()=>{
  frame('#9ed4a1',light);paw(0,0,1.56,light)
});
rug('estepa',trim,()=>{
  frame(honey,light);
  for(let k=0;k<4;k++){
    c.rotate(pi/2);
    poly([-22,-22,0,-22,-22,0],brass,null);
    poly([-6,-6,-6,-12,0,-21,6,-12,6,-6],light,null);
    dot(-17,-17,2,2,trim)
  }
  poly([0,-10,10,0,0,10,-10,0],teal,honey,2)
});
rug('estanque','#81c9cb',()=>{
  for(let k=0;k<4;k++){c.rotate(pi/2);arc('M-34 -18A16 16 0 0 0 -18 -34',light,2.2)}
  dot(0,0,23,23,green);poly([0,0,10,-25,22,-16],'#81c9cb',null);blossom(-4,5,13,rose)
});
rug('sol','#50789c',()=>{
  frame(honey,gold);
  for(let j=0;j<12;j++){c.rotate(pi/6);poly([-3,-12,0,-24,3,-12],gold,null)}
  oval(0,0,12,12,gold,trim,1.6);dot(-4,-2,1.3,2,ink);dot(4,-2,1.3,2,ink);arc('M-4 3Q0 8 4 3',ink,1.7)
});
rug('rosas','#30434d',()=>{
  frame(rose,gold);
  for(let j=0;j<4;j++){c.rotate(pi/2);leaf(-5,-7,-.8,.66,lime);blossom(-1,-17,6,light)}
  blossom(0,0,14,red);arc('M0 6Q-9 3 -3 -4Q4 -9 6 2Q1 7 0 1',rose,2.7)
});
rug('estrellas','#473c73',()=>{
  frame(mauve,light);
  for(let i=0;i<14;i++)shineAt(Math.sin(i*3)*20,Math.cos(i*5)*19,2.8,i%2?gold:light);
  path('M11 -16C-24 -18 -18 26 13 11C-5 11 -6 -13 11 -16Z',gold,null);shineAt(10,-4,7)
});
rug('vitrales',water,()=>{
  for(let j=0;j<4;j++){
    c.rotate(pi/2);
    poly([-32,-32,-9,-32,-32,-9],blue,dark,1.3);
    poly([-19,-19,0,-32,19,-19,0,-5],teal,dark,1.3);
    poly([0,-32,0,-5,19,-19],mint,dark,1.2)
  }
  oval(0,0,12,12,gold,dark);shineAt(0,0,9)
});
rug('reina','#ab394a',()=>{
  frame(gold,light);
  for(let j=0;j<4;j++){c.rotate(pi/2);shineAt(-19,-19,5,gold)}
  poly([-13,7,-18,-11,-8,-4,0,-17,9,-4,18,-11,13,7],gold,light,1.4);
  line(-12,11,12,11,gold,4);oval(0,-1,3,4,red,trim,1.4)
});


// Despensa y mostradores
function basket(){
  path('M-31 -25L-25 -2Q0 10 25 -2L31 -25Z',wood);
  arc('M-25 -9Q0 1 25 -9M-28 -16Q0 -6 28 -16',honey,3.2);
  for(let n=-2;n<=2;n++)line(n*12,-21,n*10,0-n*n,trim,1.8);
  path('M-33 -31L-31 -22Q0 -10 31 -22L33 -31Z',honey);
  oval(0,-31,33,8,trim)
}
function steam(x,y){
  for(let i=0;i<3;i++){
    const f=(time*.57+i*.33)%1;
    c.save();c.globalAlpha*=1-f;
    at(x+Math.sin(f*9)*3,y-f*19,()=>arc('M0 0Q-6 -6 0 -12',cream,3));c.restore()
  }
}
function bottle(x,y,s,color=jade){
  at(x,y,()=>{
    path('M-4 -39H4V-28Q4 -25 8 -21L8 -2Q0 3 -8 -2V-21Q-4 -25 -4 -28Z',color,ink,1.9);
    rect(-5,-41,10,5,2,honey,ink,1.6);rect(-7,-18,14,11,1,light,trim,1.3);
    dot(0,-13,3,3,melon);line(-4,-22,-2,-25,shine)
  },s)
}
function roll(x,y,s,a){
  at(x,y,()=>{
    rect(-9,-48,18,51,9,honey);
    for(let i=0;i<3;i++){
      line(-4,-35+i*10,4,-39+i*10,wood,4);
      line(-4,-33+i*10,4,-37+i*10,light,2)
    }
  },s,a)
}
function cup(x,y,s,col,coffee=false){
  at(x,y,()=>{
    oval(13,-12,7,6,null,ink,5);oval(13,-12,7,6,null,col,2.1);
    rect(-13,-19,26,20,6,col);oval(0,-18,13,4.5,coffee?trim:light);
    arc('M-10 -9Q0 -5 10 -9',gold,2.6)
  },s)
}
// Café
register('baguette',()=>{
  shadow(34);basket();
  for(const [x,y,a,s] of [[-10,-31,-.45,1.18],[3,-33,.02,1.34],[10,-30,.49,1.15],[-4,-27,-.15,.8]]){
    roll(x,y,s,a)
  }
  path('M-29 -31Q-13 -24 3 -26L-7 -10Q-20 -12 -29 -31Z',light);
  arc('M-21 -27L-10 -14',red,3)
});
register('vajilla',()=>{
  shadow(34);
  for(let j=0;j<5;j++){
    const y=-3-j*6;oval(0,y,32,11,j%2?teal:light);
    oval(0,y-4,32,10,cream);oval(0,y-4,25,7,null,teal,1.4)
  }
  cup(-8,-32,1.12,rose);cup(-4,-53,1,teal);cup(-9,-72,.9,light)
});
register('frutas',()=>{
  shadow(36);basket();
  for(const [x,y,col] of [[0,-52,melon],[-18,-42,lime],[17,-45,gold],[2,-36,red],[-12,-32,melon]]){
    oval(x,y,11,10,col,ink,1.7);dot(x-3,y-3,3.2,2,shine,-.6);line(x,y-9,x+1,y-14,ink,2.2);
    dot(x+5,y-12,5,2.6,green,-.43)
  }
  for(let i=0;i<3;i++)for(let j=0;j<3-i;j++)oval(14+i*4+j*8,-33+i*7,4.8,5,mauve,ink,1.5)
});
register('alacena',()=>{
  chest(38,81,teal);
  slant(-.2,()=>{
    rect(-31,-77,56,42,3,trim);
    for(let i=0;i<3;i++)bottle(-22+i*19,-38,[.75,.86,.67][i],[jade,red,mauve][i]);
    for(let k of [-1,1]){rect(k*14-16,-31,26,26,3,mint);oval(k*8-3,-19,2.5,2.5,gold)}
    cup(-19,-85,.87,cream);cup(11,-85,.86,light)
  })
});
register('vitrina',()=>{
  chest(42,22,rose);
  slant(-.2,()=>{
    rect(-38,-84,70,61,5,'#adced0');
    for(let i=0;i<2;i++){
      const y=-30-i*27;
      for(let j=0;j<3;j++){
        const x=-25+j*22;
        oval(x,y,10,3,light,ink,1.4);
        if(i===1){
          rect(x-8,y-12,16,12,3,j===1?melon:rose,ink,1.6);
          oval(x,y-12,8,5,cream,ink,1.6);oval(x,y-18,3,3,red,ink,1.2)
        }else{
          oval(x,y-6,9,6,honey,ink,1.5);
          oval(x,y-8,8.5,4.8,j===1?rose:trim,ink,1.5);
          dot(x,y-9,2.5,1.5,gold)
        }
      }
      rect(-36,y+2,66,4,1,honey,ink,1.6)
    }
    rect(-39,-89,72,8,3,red);line(-17,-78,-31,-38,'#fffde099',4);
    line(-11,-78,-19,-54,'#fffde073',2);line(23,-71,9,-29,'#fffde099',4);
    paw(-3,-11,.57,cream)
  })
});
register('espresso',()=>{
  chest(42,40,jade);slant(-.2,()=>{
    rect(-33,-36,59,29,3,teal);line(-12,-29,6,-29,gold,3);
    rect(-37,-102,69,57,10,red);rect(-31,-74,57,24,4,dark);rect(-38,-52,71,8,2,'#bfd1b6');
    line(-29,-95,18,-95,shine,3);oval(-17,-85,8,8,cream);line(-17,-85,-14,-89,ink,1.6);
    for(let i=0;i<3;i++)oval(2+i*9,-85,3,3,i===0?mint:gold,ink,1.5);
    for(let k=0;k<2;k++){
      const x=k*24-17;
      line(x,-74,x,-69,light,4);cup(x,-52,.65,light,true);cup(x,-102,.73,light)
    }
    steam(-16,-67)
  })
});
register('carrito',()=>{
  shadow(41,15);
  slant(-.17,()=>{
    rod(-38,-38,42,-38,4,wood);
    rect(-35,-54,69,44,4,mint);rect(-37,-55,74,10,2,cream);
    for(let k of [-1,1]){
      oval(k*26,-7,11,11,dark);oval(k*26,-7,7,7,light);oval(k*26,-7,3,3,brass);
      rod(k*29,-54,k*29,-96,3,trim)
    }
    for(let i=-1;i<=1;i++){
      const x=i*16;
      poly([x-5,-67,x,-55,x+5,-67],honey,ink,1.6);
      oval(x,-70,7,7,[teal,rose,light][i+1],ink,1.8);
      oval(x-1,-77,5,5,[light,trim,rose][i+1],ink,1.6)
    }
    path('M-41 -91C-31 -121 31 -121 41 -91Z',rose);path('M-16 -91Q0 -134 16 -91Z',cream);
    for(let j=0;j<7;j++)rect(-42+j*12,-94,12,11,4,j%2?cream:red,ink,1.6);
    heart(0,-29,.87,red)
  })
});
register('pochoclo',()=>{
  chest(39,38,red);
  slant(-.18,()=>{
    rect(-34,-100,64,66,3,'#cee6d4');
    for(let j=0;j<4;j++)for(let k=0;k<6-j;k++){
      const x=k*10+j*5-27,y=-40-j*6;
      oval(x,y,6,5,(j+k)%2?light:gold,'#c38330',1.5)
    }
    for(let k=0;k<3;k++)dot(Math.sin(k*7+time*3)*17,-61-Math.sin(k*5+time*6)*8,4,4,cream);
    rect(-19,-90,34,14,6,brass);oval(-2,-90,18,4,honey);
    line(-27,-92,-27,-60,'#fffdecaa',3);
    rect(-39,-106,72,12,4,red);rect(-39,-37,72,7,2,red);
    for(let j=0;j<6;j++)oval(-31+j*11,-100,3.5,3.5,gold,ink,1.4);
    rect(-17,-124,28,18,8,gold);paw(-3,-115,.6,red);
    rect(-27,-26,49,20,3,light);for(let i=-1;i<=1;i++)shineAt(i*14-3,-16,7,red)
  })
});


// Pequeño homenaje al barrio
// Barrio
register('mate',()=>{
  shadow(40);
  oval(0,-3,38,13,wood);oval(0,-7,38,13,honey);oval(0,-7,32,10,'#e8a560',trim,1.4);
  rect(-33,-63,12,35,5,jade);rect(-27,-77,30,70,9,teal);rect(-27,-84,30,18,5,light);
  rect(-24,-90,24,8,3,red);rect(-25,-21,26,10,3,light);
  line(-21,-59,-21,-31,shine,4);paw(-10,-41,.65,cream);
  path('M6 -33Q-12 -5 17 -5Q41 -5 30 -33Z',trim);
  arc('M4 -15Q18 -11 31 -15',gold,3);
  oval(18,-33,15,6,light);dot(18,-34,12,4,green);
  rod(18,-34,29,-58,3,light);rod(29,-58,36,-61,3,light);
  steam(12,-38)
});
register('radio',()=>{
  shadow(38,14);
  slant(-.19,()=>{
    rod(10,-47,34,-92,2,light);oval(34,-92,3,3,gold);
    rect(-20,-70,40,24,10,wood);rect(-14,-64,28,15,4,light);
    rect(-38,-54,76,54,11,trim);rect(-38,-54,70,53,11,'#cc7e48');
    rect(-32,-48,58,14,4,'#fae39b');
    for(let k=0;k<11;k++)line(-27+k*4.8,-46,-27+k*4.8,-42+(k%2)*4,trim,1.4);
    line(-8,-47,-8,-35,red,3);
    rect(-30,-28,32,20,3,dark);
    for(let k=0;k<5;k++)line(-26+k*6,-25,-26+k*6,-11,brass,2);
    for(let k=0;k<2;k++){oval(14,-26+k*14,6.2,6.2,gold);dot(12,-28+k*14,1.8,2.1,light)}
  })
});
register('buzon',()=>{
  foot(25,-52,dark);
  rect(-26,-93,52,64,9,red);
  oval(0,-92,26,9,melon);path('M-27 -94Q0 -125 27 -94Z',red);
  rect(-29,-96,58,7,3,'#a8373a');
  rect(-18,-82,36,10,4,dark);line(-15,-79,15,-79,ink,4);
  rect(-14,-64,28,18,3,light);arc('M-13 -62L0 -53L13 -62',trim);
  line(-20,-63,-20,-43,shine,3);oval(0,-111,4,4,brass)
});
register('guitarra',()=>{
  shadow(33);rod(0,-35,25,1,5,dark);rod(0,-35,-25,1,5,dark);
  at(-10,-24,()=>{
    path('M-12 -49C-24 -41 -8 -28 -18 -22C-43 22 43 22 18 -22C8 -29 23 -39 12 -49Q0 -56 -12 -49Z',wood);
    path('M-13 -48C-24 -40 -9 -29 -19 -22C-42 17 32 17 14 -22C5 -33 20 -39 10 -48Q0 -54 -13 -48Z',honey);
    rect(-7,-88,11,52,2,trim);rect(-10,-104,17,20,4,wood);
    oval(-2,-30,10,10,trim);oval(-2,-30,7,7,dark);rect(-11,-9,18,4,2,wood);
    for(let j=-1;j<=1;j++){
      line(-2+j*3,-90,-2+j*3,-9,light,1.1);
      for(let k of [-1,1])oval(k*9-2,-94+j*6,3,2.1,gold,ink,1.6)
    }
    arc('M-20 -15Q-21 -8 -15 -5',shine,3)
  },1,.37)
});
register('gramofono',()=>{
  chest(38,30,wood);
  slant(-.17,()=>{
    rect(-29,-26,50,19,4,trim);rect(-11,-20,14,5,2,gold);
    oval(-6,-38,26,8,dark);oval(-6,-38,20,5,null,'#889099',1.4);oval(-6,-38,8,3,red);
    rod(20,-40,20,-74,4,gold);
    rod(20,-47,3,-43,3,light)
  });
  path('M14 -62Q36 -76 -6 -64L9 -105Q13 -89 30 -86Q47 -73 26 -61Z',brass);
  at(-8,-85,()=>{
    oval(0,0,35,26,gold);oval(0,0,30,21,honey);oval(4,2,23,17,brass,trim,1.6);
    for(let i=0;i<8;i++)line(10,5,Math.sin(i*pi/4)*28,Math.cos(i*pi/4)*19,trim,1.4);
    oval(9,5,10,7,trim);arc('M-26 -12Q-17 -23 1 -23',light,3)
  },1,.68)
});
register('caminito',()=>{
  shadow(42,12);
  for(const [x,y,h,col] of [[-26,-6,64,blue],[25,-5,78,teal],[-2,1,95,'#f6b534']]){
    at(x,y,()=>slant(-.19,()=>{
      rect(-15,-h,30,h,2,col);rect(-17,-h-5,34,7,1,red);
      for(let j=0;j<h/8;j++)line(-12,-j*8-4,12,-j*8-4,shine,1.2);
      rect(-7,-27,14,27,2,trim);dot(3,-11,1.7,1.7,gold);
      rect(-9,-h+8,18,21,2,water);line(0,-h+8,0,-h+28,ink);line(-8,-h+17,8,-h+17,ink);
      rect(-15,-h+30,30,5,1,cream);for(let i=0;i<3;i++)blossom(i*7-7,-h+26,4,i%2?rose:cream)
    }))
  }
});
register('bondi',()=>{
  shadow(42,15);slant(-.15,()=>{
    for(const k of [-1,1]){oval(26*k,-6,12,12,dark);oval(26*k,-6,6,6,cream)}
    rect(-45,-63,88,52,13,red);rect(-44,-69,86,12,6,light);
    for(let i=0;i<4;i++){
      const x=-40+i*15;
      rect(x,-54,14,20,2,water);
      line(x+4,-43,x+10,-50,cream,2)
    }
    rect(21,-55,18,38,2,dark);
    rect(24,-52,11,16,2,water);
    rect(-44,-31,63,9,1,light);line(-40,-26,15,-26,blue,3);
    path('M-43 -23L-26 -26L-24 -14L-45 -15Z',red);
    oval(-38,-20,3.4,3.4,gold);rect(-45,-16,24,5,1,light);
    rect(4,-77,29,14,4,dark);paw(18,-70,.43,gold)
  })
});
register('obelisco',()=>{
  shadow(39);
  oval(0,-2,35,12,teal);oval(0,-8,35,12,mint);
  poly([-21,-14,-13,-112,0,-131,13,-112,21,-14,0,-5],light);
  poly([0,-131,13,-112,21,-14,0,-5],'#e7ac67');
  line(0,-122,0,-13,cream,3);line(-12,-111,12,-111,trim,2);
  for(let k of [-1,1])rect(k*6-2,-104,4,9,1,dark,trim,1);
  for(let k of [-1,1]){leaf(k*16,-6,k*1.06,.81);blossom(k*21,-14,8,k===1?blue:cream)}
  shineAt(-17,-94,6+Math.sin(time*2))
});


// Tesoros felinos
function yarn(x,y,s,col){
  at(x,y,()=>{
    oval(0,0,14,14,col);arc('M-7 -12Q4 -11 13 3M-1 -13Q8 -10 13 -3M-13 2Q-2 2 4 -8M-11 8Q0 7 7 -4M-5 12Q0 8 6 12',shade,1.9);
    arc('M-11 -4Q-9 -8 -5 -9',shine,2.4)
  },s)
}
function kitten(x,y,s,coat,eyesOpen=true){
  at(x,y,()=>{
    path('M-23 -4L-23 -24Q-22 -30 -9 -17Q0 -19 9 -17Q22 -30 23 -24L23 -4C34 23 -34 23 -23 -4Z',coat);
    path('M-20 -10L-20 -20L-12 -14M20 -10L20 -20L12 -14',rose,null);
    for(let k of [-1,1]){
      dot(k*14,4,4,2,rose);
      if(eyesOpen){dot(k*9,-2,2.8,4,ink);dot(k*9-1,-3,1,1,cream)}
      else arc(k<0?'M-14 -3Q-10 2 -6 -3':'M14 -3Q10 2 6 -3');
      line(k*18,2,k*28,0,ink,1.5);line(k*18,5,k*27,7,ink,1.5)
    }
    dot(0,2,2,1.5,ink);arc('M-5 5Q-2 9 0 4Q2 9 5 5',ink,1.7)
  },s)
}
function fish(x,y,s,col,direction=1){
  at(x,y,()=>{
    c.scale(direction,1);
    poly([-5,0,-16,-8,-13,1,-16,7],col,ink,1.7);
    oval(0,0,11,8,col,ink,1.8);arc('M-4 -6Q0 0 -4 6',light,3);
    dot(6,-1,1.8,2,ink);dot(2,-4,2,1.1,cream)
  },s)
}
function bubbles(x,y,count){
  for(let i=0;i<count;i++){
    const f=(i/count+time*.31)%1;
    oval(x+Math.sin(f*9)*3,y-f*31,2+f,2+f,null,'#f5feffbf',1.4)
  }
}
// Tesoros
register('lana',()=>{
  shadow(34);basket();
  rod(-4,-35,18,-69,2,honey);rod(2,-35,30,-62,2,honey);
  oval(18,-69,3,3,teal);oval(30,-62,3,3,teal);
  yarn(-18,-33,.9,teal);yarn(-4,-47,1,rose);yarn(16,-35,.93,gold);yarn(-1,-31,.85,mauve);
  arc('M-5 -29Q-17 -22 -9 -10Q-4 6 -25 5Q-41 4 -43 -3',ink,4);
  arc('M-5 -29Q-17 -22 -9 -10Q-4 6 -25 5Q-41 4 -43 -3',mauve,2.5)
});
register('cama',()=>{
  shadow(40,13);
  oval(0,-22,42,21,'#ce6659');oval(0,-22,37,15,light);oval(0,-17,42,20,rose);
  oval(-4,-28,27,18,honey);
  arc('M-16 -37Q-2 -18 -22 -21Q-34 -24 -27 -32',ink,11);
  arc('M-16 -37Q-2 -18 -22 -21Q-34 -24 -27 -32',honey,7);
  kitten(14,-28+Math.sin(time*2),.8,light,false);
  path('M-42 -19Q0 6 42 -19Q41 4 0 4Q-41 4 -42 -19Z',rose);
  paw(0,-6,.48,cream);
  const y=-56+Math.sin(time*2)*3;
  for(let j=0;j<2;j++)at(-15+j*12,y-j*12,()=>arc('M-4 -4H4L-4 4H4',jade,2.8),1+j*.27)
});
register('pecera',()=>{
  shadow(31);
  oval(0,0,24,7,brass);
  path('M-22 -66C-79 22 79 22 22 -66Z','#d0f1dd');
  path('M-28 -52C-62 13 62 13 28 -52Z',water,null);
  oval(0,-51,29,6,'#baf7f1','#489f9f',1.8);oval(0,-65,24,7,light);oval(0,-65,18,4,water,null);
  fish(Math.sin(time*1.2)*7,-32+Math.sin(time*2)*1.8,1.15,melon);
  bubbles(18,-23,3);leaf(-12,-10,-.74,.56);leaf(-8,-10,.3,.48,lime);
  arc('M-24 -47Q-32 -32 -25 -21',cream,3.3);dot(-19,-53,5,2,cream,-.5)
});
register('rascador',()=>{
  shadow(38);
  oval(0,-4,36,11,wood);oval(0,-8,36,11,honey);
  rect(-21,-93,13,84,4,'#f4d082');
  for(let i=0;i<11;i++)line(-20,-16-7*i,-9,-20-7*i,wood,1.4);
  rect(-4,-53,36,41,7,mauve);oval(14,-32,11,14,dark);oval(14,-52,21,8,'#e4b9f7');
  oval(-10,-89,27,10,mauve);oval(-10,-95,27,10,'#e4b9f7');
  kitten(-10,-104,.85,honey);
  at(-32,-87,()=>{line(0,0,0,31,ink,1.5);yarn(0,31,.51,rose)},1,.19*Math.sin(time*2))
});
// Los cuatro gatos de la suerte comparten la pose y cambian de material.
const lucky=(id,{body,belly,ear,base,coin,mark,gem})=>register(id,()=>{
  shadow(36);
  oval(0,-3,34,10,trim);oval(0,-7,34,10,base);
  oval(0,-34,23,26,body);dot(-10,-42,5,11,shine,.35);
  for(let k of [-1,1])oval(k*12,-11,11,6,belly);
  at(-15,-33,()=>{
    rect(-8,-33,16,36,7,body);oval(0,-34,10,10,belly);paw(0,-33,.56,ear)
  },1,-.45-.15*Math.cos(time*4));
  kitten(4,-67,1.17,body);
  rect(-15,-52,34,7,4,base);oval(0,-46,6,6,gold);
  if(gem){
    poly([12,-10,-3,-29,3,-38,21,-38,27,-29],coin);
    line(-3,-29,27,-29,mark,1.6);line(6,-29,12,-11,mark,1.6);line(18,-29,12,-11,mark,1.6);
    for(const [x,y,n] of [[-26,-20,0],[27,-84,2],[-20,-88,4]])shineAt(x,y,5+2*Math.sin(time*3+n));
  }else{oval(12,-27,12,16,coin);paw(12,-26,.63,mark)}
  oval(24,-33,6,9,body)
});
lucky('gato-cobre',{body:'#d98a5b',belly:'#f3bd93',ear:'#a9542f',base:jade,coin:'#f0a876',mark:'#a9542f'});
lucky('suerte',{body:'#cfd8dd',belly:'#f3f7f7',ear:'#8b9aa5',base:blue,coin:'#e8eef0',mark:'#8b9aa5'});
lucky('gato-oro',{body:'#ffcb45',belly:'#fff0a8',ear:'#d98a22',base:red,coin:'#ffe27a',mark:brass});
lucky('gato-diamante',{body:'#bdeff5',belly:'#f4feff',ear:'#76b9dc',base:mauve,coin:'#8fe0f2',mark:'#4b9ec4',gem:true});
register('fuente',()=>{
  shadow(44);
  oval(0,-8,42,17,'#708c86');oval(0,-15,42,17,'#b6c7a5');oval(0,-15,34,12,water);
  path('M-15 -18L-6 -37L-12 -62H12L6 -37L15 -18Q0 -10 -15 -18Z','#8aa69b');
  oval(0,-57,27,11,'#759797');oval(0,-63,27,10,'#cddeb2');oval(0,-63,21,6,water);
  for(let k of [-1,1]){
    at(0,0,()=>{
      c.scale(k,1);
      arc('M18 -63Q29 -53 25 -17','#448b9d',5);arc('M18 -63Q29 -53 25 -17',water,3);
      dot(25,-54+(time*32%36),1.5,3,cream);oval(25,-17,7,2.5,null,light,1.8)
    })
  }
  fish(1,-77,1.19,gold);
  arc('M10 -77Q21 -90 18 -66',water,3);
  shineAt(-20,-71,5);shineAt(-25,-23,4)
});
register('acuario',()=>{
  chest(43,34,jade);slant(-.2,()=>{
    rect(-37,-30,31,25,2,teal);rect(-4,-30,32,25,2,teal);
    for(let k of [-1,1])oval(k*7-4,-17,2.4,2.4,gold);
    rect(-40,-104,73,71,4,'#568bad');rect(-38,-102,69,33,1,'#76cadd',null);
    arc('M-37 -94Q-23 -99 -7 -94T31 -94',cream,2);bubbles(20,-54,3);
    for(let i=0;i<4;i++)leaf(-28+i*14,-37,Math.cos(i*3)*.33,.56+(i%2)*.21,i%2?lime:green);
    fish(-12+Math.sin(time)*9,-75,1,melon);fish(3+Math.cos(time)*10,-58,.69,gold,-1);
    line(-32,-96,-32,-56,'#d7ffeda8',3);rect(-42,-109,77,9,2,dark);rect(-42,-39,77,7,1,dark)
  })
});
register('trofeo',()=>{
  chest(34,41,trim);
  slant(-.2,()=>{rect(-25,-33,42,23,2,brass);paw(-4,-21,.72,light)});
  oval(0,-46,22,7,brass);rod(0,-48,0,-74,9,gold);
  for(let k of [-1,1])oval(k*23,-81,16,17,null,brass,6);
  path('M-27 -100H27Q26 -62 0 -60Q-26 -62 -27 -100Z',gold);
  oval(0,-101,28,8,honey);oval(0,-102,23,5,brass);
  arc('M-19 -89Q-16 -75 -10 -72',light,4);paw(2,-79,.81,brass);
  poly([0,-134,5,-123,16,-121,8,-113,10,-102,0,-107,-10,-102,-8,-113,-16,-121,-5,-123],gold);
  shineAt(-29,-104,8+Math.sin(time*3)*2);shineAt(18,-73,5+Math.cos(time*3))
});

// Sombra y luz de los adornos que usan una imagen.
const glows={vela:[-61,33],luna:[-78,50],cristal:[-69,50],pie:[-84,48],hongo:[-38,44],farol:[-93,40],papel:[-76,50]};
function ground(ctx,id,x,y,width){
  c=ctx;at(x,y,()=>{shadow(width,width*.34);if(glows[id])halo(0,...glows[id])});
}
// Lo que se mueve en los adornos que usan una imagen. Va encima de ella, en las
// mismas unidades: dos píxeles de la imagen por unidad y el origen en el pie.
// Cada parte puede tener su imagen en adornos/partes. Si falta, se dibuja por código.
const part=(name,x,y,paint,scale=1,angle=0,wide=scale)=>{
  c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(wide,scale);
  if(!MigaSprites.part(c,name))paint();
  c.restore();
};
// Un pez que va y viene, y se da vuelta en cada punta. slope sigue la inclinación del vidrio.
function swim(name,x,y,size,reach,speed,color,slope=0,phase=0){
  const a=time*speed+phase,dx=Math.sin(a)*reach,way=Math.max(-1,Math.min(1,Math.cos(a)*5));
  part(name,x+dx,y+dx*slope+Math.sin(time*2+phase)*1.6,()=>fish(0,0,1,color),size,slope*.6*way,size*(way||.01));
}
function pour(d,x,y){
  arc(d,'#4d8f9a',5);arc(d,'#a8dfe4',3);
  c.save();c.setLineDash([5,9]);c.lineDashOffset=-time*26;arc(d,cream,1.6);c.restore();
  const f=time*.9%1;c.save();c.globalAlpha*=1-f;oval(x,y,4+f*6,1.6+f*2.2,null,cream,1.3);c.restore();
}
const motion={
  vela:()=>part('llama',0,-55,()=>{
    path('M-6 2Q-10 -5 1 -20Q12 -7 6 2Q0 9 -6 2Z',melon);dot(0,-3,4,7,gold)
  },1+Math.sin(time*6)*.06,.09*Math.sin(time*4)),
  chimenea:()=>{
    c.save();c.globalAlpha*=.8+Math.sin(time*5)*.12;halo(-7,-28,30);c.restore();
    part('fuego',-7,-20,()=>{
      path('M-3 0Q-19 -3 -12 -24L-8 -19L0 -40Q5 -34 6 -19L13 -27Q20 -4 4 0Z',red);
      path('M0 0Q-12 -1 -1 -24Q12 -4 0 0Z',gold,null)
    },.78+Math.cos(time*7)*.05,.04*Math.sin(time*5),.78)
  },
  luna:()=>at(16,-110,()=>{
    line(0,0,0,16,trim,1.5);
    part('estrella',0,28,()=>poly([-4,-6,0,-14,4,-6,13,-5,7,1,8,10,0,6,-8,10,-7,1,-13,-5],light),.85)
  },1,.12*Math.sin(time*2)),
  neon:()=>{
    // El tubo respira y cada tanto parpadea.
    const g=c.createRadialGradient(0,-68,4,0,-68,38);
    g.addColorStop(0,'#ff8fb6');g.addColorStop(1,'#ff8fb600');
    c.save();c.globalAlpha*=time%7>6.85?0:.2+Math.sin(time*2.4)*.09;c.globalCompositeOperation='screen';dot(0,-68,38,38,g);c.restore();
    shineAt(-29,-97,4+Math.sin(time*3)*2)
  },
  cristal:()=>{
    const a=time*.85;oval(Math.sin(a)*24,-69+Math.cos(a)*27,3,3,gold,trim,1.4);
    shineAt(-19,-90,5+Math.sin(time*2)*1.6);shineAt(17,-48,4+Math.cos(time*2.6)*1.4)
  },
  espresso:()=>{at(-20,-62,()=>steam(0,0),.8);at(2,-52,()=>steam(0,0),.8)},
  pochoclo:()=>{
    for(let k=0;k<5;k++){
      const f=(time*.8+k*.37)%1,x=-13+k*6;
      oval(x+(k-2)*f*3,-52+k*2.4-Math.sin(f*pi)*11,2.7,2.4,k%2?cream:'#ffe9a8','#b8772f',1.1)
    }
  },
  pecera:()=>{swim('pez',0,-33,.95,9,1.1,melon);bubbles(16,-24,3)},
  acuario:()=>{
    swim('pez',-15,-66,.8,11,.9,melon,.47);swim('pez-dorado',-11,-50,.58,12,1.3,gold,.47,2);
    bubbles(-28,-58,3)
  },
  fuente:()=>{
    for(const k of [-1,1])at(0,0,()=>{c.scale(k,1);pour('M20 -58Q28 -55 25 -13',25,-12)});
    pour('M15 -73Q22 -79 20 -65',19,-65)
  },
  jacaranda:()=>{
    for(let i=0;i<4;i++){
      const f=(time*.24+i*.27)%1;
      c.save();c.globalAlpha*=Math.min(1,(1-f)*4,f*8);
      oval((i%2?-1:1)*(16+i*3+Math.sin(f*11)*6),-58+f*56,3.4,1.9,'#c79be0','#7d4f9c',.9,f*8);c.restore()
    }
  },
  cama:()=>{
    for(let j=0;j<2;j++){
      const f=(time*.35+j*.5)%1;
      c.save();c.globalAlpha*=Math.min(1,f*5,(1-f)*3);
      at(-6-f*8,-50-f*24,()=>arc('M-4 -4H4L-4 4H4',jade,2.8),.7+f*.7);c.restore()
    }
  },
  mate:()=>at(13,-40,()=>steam(0,0),.9),
  rascador:()=>at(-29,-79,()=>{
    line(0,0,0,26,trim,1.6);part('ovillo',0,33,()=>yarn(0,0,1,rose),.5)
  },1,.17*Math.sin(time*2)),
  obelisco:()=>shineAt(-15,-96,5+Math.sin(time*2)*1.5),
  trofeo:()=>{shineAt(-26,-92,6+Math.sin(time*3)*2);shineAt(13,-62,4+Math.cos(time*3)*1.5);shineAt(9,-116,3.5+Math.sin(time*2.3)*1.5)},
  'gato-diamante':()=>{
    for(const [x,y,n] of [[-24,-24,0],[27,-84,2],[-20,-92,4]])shineAt(x,y,5+2*Math.sin(time*3+n))
  }
};
// Lo que va detrás de la imagen: el brazo con que saludan los gatitos de la suerte.
const wave=(name,body,belly,ear)=>()=>part('brazo-'+name,-15,-33,()=>{
  rect(-8,-33,16,36,7,body);oval(0,-34,10,10,belly);paw(0,-33,.56,ear)
},1,-.45-.15*Math.cos(time*4));
const behind={
  'gato-cobre':wave('cobre','#d98a5b','#f3bd93','#a9542f'),suerte:wave('plata','#cfd8dd','#f3f7f7','#8b9aa5'),
  'gato-oro':wave('oro','#ffcb45','#fff0a8','#d98a22'),'gato-diamante':wave('diamante','#bdeff5','#f4feff','#76b9dc')
};
function animate(ctx,id,x,y,flip,seconds,back){
  const move=(back?behind:motion)[id];
  if(!move)return;
  c=ctx;time=seconds;
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.lineCap=c.lineJoin='round';move();c.restore();
}
globalThis.MigaDecor={draw,ground,animate};
})();

