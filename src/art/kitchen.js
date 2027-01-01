// Cocina a la vista, detrás de la pared izquierda del salón.
// Cada sección tiene cuatro equipos. art.js presta el lienzo y los trazos.
window.MigaKitchen=T=>{
'use strict';
const {P,at,rect,e,ln,path,poly,box,tile,plane,shadow,glow,text,paw,ink,light}=T;
const depth=3;
// Centro de cada sección, contra la pared del fondo.
const spots={coffee:[2.1,-2.08],oven:[5.05,-2.3],dough:[8.2,-2.3]};
const steel=['#eef3ee','#bccbc8','#d9e3df'];
const c=()=>T.ctx();
const spot=k=>P(spots[k][0]+T.size().mid,spots[k][1]);
const puff=(x,y,t,n=3)=>{
  for(let i=0;i<n;i++){
    const u=(t*.55+i/n)%1;
    c().save();c().globalAlpha*=.6*Math.sin(Math.PI*u);
    e(x+Math.sin(t*2+i*2)*5+(i-1)*5,y-u*36,5+u*8,4+u*7,'#fffaf0');c().restore();
  }
};
// Mueble bajo con puertas. La cara visible mira hacia el salón.
function cabinet(a,b,h=44){
  const s=T.style();
  shadow(0,8,a*62,a*30,.24);
  box(-a/2,-b/2,a,b,0,h,'#f4dcae',s[2],s[1],ink,2.2);
  plane(-a/2,b/2,-1,()=>{
    const w=a*63/2;
    for(let i=0;i<2;i++){
      rect(i*w+5,-h+8,w-10,h-15,s[0],ink,1.6,4);
      e(i?w+13:w-13,-h/2,2.6,2.6,'#ffd16a',ink,1.2);
    }
  });
  box(-a/2-.05,-b/2-.05,a+.1,b+.1,h,6,'#fff0cd','#c98a55','#e6b27a',ink,2.2);
  return h+6;
}
function pin(x,y,roll){
  at(x+roll,y+roll*.476,()=>{
    ln(-29,14,29,-14,ink,9);ln(-29,14,29,-14,'#b5683f',5.5);
    ln(-18,8.7,18,-8.7,ink,19);ln(-18,8.7,18,-8.7,'#e3a665',14.5);
    ln(-18,4.5,14,-11,'#ffd99c',3.5);
    for(let i=0;i<2;i++){const q=((roll*.5+i*7)%12+12)%12-5;ln(-12+q*.4,6+q*.8,8+q*.4,-3.6+q*.8,'#bd7a47',1.8)}
  });
}
const lump=(x,y,r)=>{e(x,y+2,r,r*.55,'#6f37232e');e(x,y-r*.22,r,r*.56,'#ffe6a6','#b57237',2);e(x-r*.25,y-r*.45,r*.4,r*.17,'#fff6d2')};
function bowlMixer(x,y,r,tint,t,on){
  at(x,y,()=>{
    e(0,4,30,14,'#6f372333');
    path('M-25 -2Q-26 8 0 9Q26 8 25 -2L22 -8H-22Z',tint,ink,2.2);
    path('M9 -6V-46H25V-6Z',tint,ink,2.2);
    path('M-19 -31L-15 -10Q-7 -4 3 -10L8 -31Z','#e6eeeb',ink,2);path('M-14 -28L-11 -13','','#fff',3);
    e(-5,-31,13.5,5,'#ffeab5',ink,1.8);
    const q=on?Math.sin(t*16)*5:0;
    ln(-5,-44,-5+q,-31,ink,4);ln(-5,-44,-5+q,-31,'#dce6e2',2);
    path('M-25 -49Q-26 -63 -9 -65H16Q29 -63 28 -48Q26 -41 12 -42H-17Q-24 -42 -25 -49Z',tint,ink,2.2);
    path('M-18 -56Q-13 -61 -2 -61','','#ffffffa8',3.5);e(17,-52,4,4,'#ffd45c',ink,1.5);
  },r);
}
const stations={
  dough(n,t,on){
    const z=cabinet(2.3,1.02);
    const roll=on?Math.sin(t*5)*9:0;
    at(0,-z,()=>{
      if(n<2){
        poly([P(-.95,-.36),P(.25+(n?0:.55),-.36),P(.25+(n?0:.55),.38),P(-.95,.38)],'#e3aa6a',ink,1.8);
        for(let i=0;i<9;i++)e(-24+i*13%56,-14+i*7%30,1.6,1.1,'#fff8df');
        lump(n?16:4,n?6:1,n?17:21);pin(n?20:9,n?4:-3,roll);
      }
      if(n===0){
        // Bolsita de harina para acompañar.
        at(...P(.92,.02),()=>{path('M-13 2L-14 -24Q-9 -28 -12 -33H12Q9 -28 14 -24L13 2Q0 7 -13 2Z','#fff3d8',ink,2);rect(-8,-20,16,12,'#e9a75b',ink,1.3,2);ln(-9,-28,9,-28,'#c98a55',2)});
      }
      if(n===1)bowlMixer(...P(.72,-.02),.88,'#f08a78',t,on);
      if(n>=2){
        // Laminadora de dos rodillos con cinta.
        at(...P(-.38,0),()=>{
          box(-.68,-.33,1.36,.66,4,7,steel[0],steel[1],steel[2],ink,1.8);
          tile(-.62,-.2,1.24,.42,11.5,'#ffe6a6','#c98a4d',1.5);
          for(let i=0;i<5;i++){const q=((i*.25+(on?t*.35:0))%1.24)-.62;ln(...P(q,-.18,12),...P(q,.2,12),'#f1c77c',2)}
          box(-.17,-.4,.34,.8,11,27,n===3?'#ffd98c':'#c4e4dc',n===3?'#b8793d':'#4e8f86',n===3?'#e3a655':'#75b5a9',ink,2);
          ln(...P(.02,.42,28),...P(.02,.42,28).map((v,i)=>v+(i?-13:11)),ink,3.5);
          const [x,y]=P(.02,.42,28);e(x+11,y-13,4,4,'#e76447',ink,1.4);
        });
        if(n===2)bowlMixer(...P(.8,0),.82,'#8ac7bb',t,on);
        else{
          bowlMixer(...P(.82,0),1.1,'#d95f55',t,on);
          paw(...P(.72,.05,64),12,'#ffe5a3');
        }
      }
    });
    if(n===3){
      // Carrito con medialunas listas.
      at(...P(-1.42,.12),()=>{
        for(const x of [-17,17])ln(x,2,x,-72,ink,4);
        for(let i=0;i<3;i++){
          poly([[-19,-14-i*24],[0,-5-i*24],[19,-14-i*24],[0,-23-i*24]],'#d9e3df',ink,1.8);
          for(let j=0;j<2;j++)e(-7+j*14,-17-i*24,7,4.5,'#eda84c','#99572c',1.6);
        }
      });
    }
  },
  oven(n,t,on){
    const fire=on?.78+.22*Math.sin(t*9):.35;
    const door=(x,y,w,h)=>{
      rect(x,y,w,h,'#4a3a38',ink,2,5);
      rect(x+4,y+4,w-8,h-8,on?'#ff9d3c':'#8a5640',null,0,4);
      c().save();c().globalAlpha*=fire;rect(x+7,y+h*.5,w-14,h*.5-6,'#ffe07a',null,0,4);c().restore();
      ln(x+9,y+7,x+w*.4,y+7,'#fff3',3);
    };
    if(n===0){
      shadow(0,6,56,26,.24);
      box(-.62,-.5,1.24,1,0,74,'#fff4d8','#d1a878','#f5dcb0',ink,2.3);
      plane(-.62,.5,-1,()=>{
        door(11,-48,56,36);rect(13,-54,52,4,'#b9744a',ink,1.4,2);
        for(let i=0;i<3;i++)e(20+i*19,-64,4.4,4.4,'#e76447',ink,1.5);
      });
      at(...P(0,0,75),()=>{e(0,0,25,12,'#58504c',ink,1.8);e(0,0,14,6.5,null,'#8c807a',2)});
      at(...P(0,0,80),()=>{path('M-19 -17V0Q0 10 19 0V-17Z','#dd704f',ink,2);e(0,-17,19,7,'#f5b78a',ink,2);ln(-24,-9,-19,-9,ink,5);ln(19,-9,24,-9,ink,5)});
    }else if(n===1){
      shadow(0,6,66,30,.24);
      box(-.78,-.52,1.56,1.04,0,22,steel[0],'#76908d','#9db3af',ink,2.2);
      box(-.78,-.52,1.56,1.04,22,72,steel[0],steel[1],steel[2],ink,2.3);
      plane(-.78,.52,-1,()=>{
        door(9,-82,61,46);rect(12,-32,54,5,'#8fa6a3',ink,1.4,2);
        rect(75,-84,18,54,'#3f5755',ink,1.7,3);rect(78,-80,12,9,on?'#9ff0b5':'#6f9c8b',null);
        for(let i=0;i<2;i++)e(84,-61+i*16,4,4,'#ffc655',ink,1.4);
        at(39,-59,()=>{for(let i=0;i<4;i++){const a=i*Math.PI/2+(on?t*8:.5);e(Math.cos(a)*7,Math.sin(a)*7,6,3,'#fff1cb99',null,0,a)}});
      });
    }else if(n===2){
      // Horno de barro con boca de arco.
      shadow(0,8,84,37,.26);
      box(-1,-.56,2,1.12,0,36,'#d7a77f','#8c4a38','#b96a4c',ink,2.3);
      plane(-1,.56,-1,()=>{
        for(let j=0;j<3;j++)for(let i=0;i<5;i++)rect(i*25+(j%2?3:0)+1,-34+j*11,22,9,['#c97a58','#bb6749','#d68b64'][(i+j)%3],'#8c4a38',1,2);
        c().save();c().beginPath();c().ellipse(63,0,24,19,0,Math.PI,0);c().closePath();c().fillStyle='#4a302b';c().fill();c().strokeStyle=ink;c().lineWidth=1.8;c().stroke();c().restore();
        for(let i=0;i<3;i++)e(53+i*10,-4-(i%2)*6,5,5,'#c98a55',ink,1.3);
      });
      path('M-71 -31C-78 -112 -30 -128 4 -122C52 -116 74 -72 64 -27Q34 10 0 1Q-46 -2 -71 -31Z','#ef9f72',ink,2.6);
      path('M-58 -50C-57 -92 -33 -113 0 -112','','#ffd0a5',7);
      for(const [x,y] of [[-48,-24],[42,-78],[-14,-102],[50,-49],[24,-104]])rect(x,y,15,7,'#d67f56',null,0,2);
      at(6,-24,()=>{
        path('M-30 6V-22Q-28 -55 3 -55Q33 -52 33 -36V-10Z','#a55a42',ink,2.4);
        path('M-22 2V-21Q-20 -46 4 -46Q25 -44 25 -31V-14Z','#46292a',ink,1.6);
        c().save();c().globalAlpha*=.45+fire*.55;glow(1,-14,29,'#ffb443d0','#ff8a2600');
        for(let i=0;i<3;i++){const h=(on?17:9)+3*Math.sin(t*8+i*2);path('M'+(-13+i*11)+' '+(-2-i*5)+'q-7 -9 1 '+(-h)+'q9 9 6 '+(h-2)+'Z',i%2?'#ffe07a':'#ff8f35')}
        c().restore();
      });
    }else{
      shadow(0,8,92,40,.26);
      box(-1.1,-.56,2.2,1.12,0,14,steel[0],'#5d716f','#7f9895',ink,2.2);
      box(-1.1,-.56,2.2,1.12,14,100,'#f6dfa8',steel[1],steel[2],ink,2.4);
      plane(-1.1,.56,-1,()=>{
        for(let i=0;i<3;i++){door(9,-110+i*32,94,27);rect(20,-112+i*32,72,4,'#e0a24b',ink,1.3,2);
          for(let j=0;j<3;j++)e(33+j*22,-91+i*32,8,4.5,'#e7a04a','#8b4a28',1.4)}
        rect(109,-111,23,92,'#36514e',ink,1.8,4);
        for(let i=0;i<3;i++){rect(113,-105+i*32,15,9,on?'#9ff0b5':'#6f9c8b',null,0,1);e(120,-88+i*32,4,4,'#ffc655',ink,1.4)}
      });
      box(-1.16,-.62,2.32,1.24,114,9,'#ffd18a','#ad6438','#db8d50',ink,2.2);
    }
    if(on)puff(0,[-96,-104,-126,-134][n],t);
  },
  coffee(n,t,on){
    const z=cabinet(2.2,1);
    const drip=(x,y,h)=>{if(on){ln(x,y,x,y+h,'#6a3825',2.6);puff(x,y+h-10,t,2)}};
    const cup=(x,y,s=1)=>at(x,y,()=>{e(8,-6,4.5,4,null,ink,2);path('M-8 -11H8L6 0Q0 4 -6 0Z','#fffaf0',ink,1.7);e(0,-11,8,2.8,'#8a4f33',ink,1.3)},s);
    at(0,-z,()=>{
      if(n===0){
        // Cafetera de filtro con jarra de vidrio.
        at(...P(-.1,0),()=>{
          e(2,5,27,12,'#6f372333');
          path('M-22 2Q0 14 22 2V-5H-22Z','#4f7f76',ink,2.1);rect(8,-52,14,50,'#5b968a',ink,2.1,3);
          path('M-23 -53Q-23 -63 -13 -63H14Q23 -63 23 -53V-42H-18Q-23 -43 -23 -53Z','#72b3a5',ink,2.2);
          path('M-15 -57Q-10 -59 1 -59','','#c4ece0',3);
          path('M-14 -29H4L9 -6Q-4 2 -20 -6Z','#e4f3ee',ink,2);path('M-17 -17H6L8 -7Q-4 0 -18 -7Z','#7c4630');
          rect(-13,-33,16,5,'#4f7f76',ink,1.5,2);path('M-17 -25Q-28 -23 -21 -11',0,ink,3);e(16,-20,3,3,on?'#ff7551':'#ffd16a',ink,1.2);
          drip(-5,-42,14);
        });
        cup(...P(.72,.12),1);cup(...P(-.82,.1),1);
      }else if(n<3){
        const w=n===1?.86:1.42,h=n===1?46:50,tint=n===1?['#ff9b86','#a8463b','#dd6658']:steel;
        at(...P(n===1?-.12:-.2,-.05),()=>{
          box(-w/2,-.36,w,.72,0,9,'#5b6d6a','#384745','#4b5c59',ink,2);
          box(-w/2,-.36,w,.34,9,h-20,tint[0],tint[1],tint[2],ink,2);
          box(-w/2,-.36,w,.72,h-14,17,tint[0],tint[1],tint[2],ink,2.2);
          plane(-w/2,.36,-1,()=>{
            const groups=n===1?[w*31]:[w*17,w*46];
            for(const x of groups){
              rect(x-7,-h+12,14,7,'#4c4440',ink,1.5,2);ln(x,-h+20,x-1,-h+25,ink,4);
              if(on)ln(x,-h+22,x,-20,'#6a3825',2.4);
              at(x,-9,()=>cup(0,0,.82));
              e(x,-h+4,3.4,3.4,'#ffd16a',ink,1.3);
            }
            if(n===2)text('MIGA',w*31,-h+5,9,'#3f6f67',700);
          });
          for(let i=0;i<(n===1?2:4);i++)at(...P(-w/2+.23+i*.31,-.1,h+3),()=>{rect(-6,-9,12,9,i%2?'#fffaf0':'#f6c9a8',ink,1.5,2)});
          if(on)puff(0,-h-8,t);
        });
        if(n===1){cup(...P(.78,.1));cup(...P(-.84,.12))}
        else grinder(...P(.86,0),'#dd6658',t,on);
      }else{
        // Cobre, cúpula y dos molinillos.
        at(...P(-.05,-.04),()=>{
          box(-.7,-.36,1.4,.72,0,9,'#5b6d6a','#384745','#4b5c59',ink,2);
          box(-.7,-.36,1.4,.32,9,30,'#ffbf80','#9c5030','#cf7a48',ink,2);
          box(-.7,-.36,1.4,.72,38,20,'#ffd19a','#a9582f','#e08d52',ink,2.3);
          plane(-.7,.36,-1,()=>{
            for(const x of [18,44,70]){rect(x-6,-39,12,7,'#4c4440',ink,1.5,2);if(on)ln(x,-32,x,-20,'#6a3825',2.4);at(x,-9,()=>cup(0,0,.76));e(x,-49,3.3,3.3,'#fff0b9',ink,1.3)}
          });
          at(0,-59,()=>{
            path('M-27 1V-7C-25 -34 25 -34 27 -7V1Q0 13 -27 1Z','#ef9c60',ink,2.3);path('M-17 -9Q-14 -22 -2 -24','','#ffe0b2',4.5);
            ln(0,-27,0,-34,ink,3);path('M-10 -44L-8 -53L-3 -48H3L8 -53L10 -44Q9 -34 0 -34Q-9 -34 -10 -44Z','#ffd35b',ink,1.9);
          });
          if(on)puff(0,-104,t);
        },.86);
        grinder(...P(.95,.02),'#4a9484',t,on);grinder(...P(-.93,.02),'#4a9484',t+1,on);
      }
    });
  }
};
function grinder(x,y,tint,t,on){
  at(x+(on?Math.sin(t*38)*.7:0),y,()=>{
    e(1,3,14,7,'#6f372333');rect(-10,-31,20,32,tint,ink,2,4);rect(-5,-13,10,9,'#3e3935',ink,1.4,2);
    path('M-14 -52H14L8 -31H-8Z','#dff0eb',ink,2);path('M-11 -44H11L8 -33H-8Z','#8a4f33');rect(-15,-56,30,5,tint,ink,1.8,2);
  },.92);
}
// Equipos con imagen. Las piezas que se mueven van en su propio archivo y el
// fuego, el vapor y el café se dibujan encima. Las medidas salen de las láminas
// guía de assets/referencia/laminas.
const top=50;
const parts={
  dough:[['tabla','harina','palo'],['tabla','batidora','palo'],['laminadora','batidora-1'],['laminadora-1','batidora-2','carrito']],
  oven:[['horno'],['horno-1'],['horno-2'],['horno-3']],
  coffee:[['filtro','taza'],['espresso','taza'],['espresso-1','molinillo'],['espresso-2','molinillo']]
};
const shake=(t,on)=>on?Math.sin(t*38)*.7:0;
function put(name,u,v,z=0,dx=0,dy=0){
  const [x,y]=P(u,v,z);
  MigaSprites.gear(c(),name,x+dx,y+dy,T.style()[0]);
}
// Enciende el vidrio de un horno sin tapar lo que se ve adentro.
function lit(v,from,to,low,high,fire){
  c().save();c().globalCompositeOperation='lighter';c().globalAlpha*=fire*.62;
  poly([P(from,v,low),P(to,v,low),P(to,v,high),P(from,v,high)],'#f08226');
  c().globalAlpha*=.6;
  const mid=(low+high)/2;poly([P(from,v,low),P(to,v,low),P(to,v,mid),P(from,v,mid)],'#d99a30');
  c().restore();
}
const led=(u,v,z)=>{const [x,y]=P(u,v,z);e(x,y,2.8,3,'#9ff0b5',ink,1.2)};
const pour=(u,v,from,to,t)=>{
  const [x,y]=P(u,v);ln(x,y-from,x,y-to,'#6a3825',2.4);puff(x,y-to-4,t+u,2);
};
const drawn={
  dough(n,t,on){
    const roll=on?Math.sin(t*5)*9:0,x=n<2?-.36:-.4;
    if(n===3){shadow(...P(-1.45,.1),30,14,.2);put('carrito',-1.45,.1)}
    shadow(0,8,142,62,.24);put('mueble',0,0);
    if(n<2){
      put('tabla',x,0,top);
      put('palo',x+.06,.12,top+9,roll,roll*.476);
      if(n===0)put('harina',.82,0,top);
    }else{
      put(n===2?'laminadora':'laminadora-1',x,0,top);
      if(on)for(let i=0;i<4;i++){
        const q=.26+(i*.1+t*.12)%.34;
        ln(...P(x+q,-.17,top+11),...P(x+q,.17,top+11),'#dba75c',1.8);
      }
    }
    if(n){
      put(['','batidora','batidora-1','batidora-2'][n],n===3?.72:.76,0,top,shake(t,on));
      // Harina que salta del bol.
      if(on)for(let i=0;i<5;i++){
        const q=(t*1.5+i*.2)%1,[x,y]=P(.9,.02,top+(n===3?42:31));
        c().save();c().globalAlpha*=1-q;
        e(x+(i-2)*(3+q*5),y-Math.sin(q*Math.PI)*11,1.9,1.7,'#fff6d2','#c79a5c',.8);c().restore();
      }
    }
  },
  oven(n,t,on){
    shadow(0,8,[70,84,102,116][n],[32,38,46,54][n],.25);
    put('horno'+(n?'-'+n:''),0,0);
    if(!on)return;
    const fire=.78+.22*Math.sin(t*9);
    if(n===0)lit(.5,-.38,.38,17,46,fire);
    if(n===1){
      lit(.52,-.16,.64,40,78,fire);led(-.52,.52,80);
      const [x,y]=P(.24,.52,59);
      c().save();c().transform(1,-30/63,0,1,x,y);
      for(let i=0;i<4;i++){const a=i*Math.PI/2+t*8;e(Math.cos(a)*8,Math.sin(a)*8,7,3.2,'#fff1cb70',null,0,a)}
      c().restore();
    }
    if(n===2)at(29,-34,()=>{
      glow(0,-14,38,'#ffb443c0','#ff8a2600');
      for(let i=0;i<3;i++){
        const h=19+3*Math.sin(t*8+i*2);
        path('M'+(-13+i*10)+' '+(6-i*5)+'q-7 -9 1 '+(-h)+'q9 9 6 '+(h-2)+'Z',i%2?'#ffe07a':'#ff8f35','#b5522c',1.2);
      }
    });
    if(n===3){for(let i=0;i<3;i++)lit(.56,-.47,.92,23+i*31,43+i*31,.78+.22*Math.sin(t*9+i));led(-.82,.56,84)}
    puff(0,[-104,-104,-122,-132][n],t);
  },
  coffee(n,t,on){
    shadow(0,8,142,62,.24);put('mueble',0,0);
    if(n===0){
      put('taza',-.78,.1,top);put('filtro',0,0,top);put('taza',.72,.1,top);
      if(on)pour(0,.13,top+45,top+33,t);
    }else if(n===1){
      put('taza',-.86,.1,top);put('espresso',-.1,0,top);put('taza',.76,.1,top);
      if(on)pour(-.1,.18,top+27,top+18,t);
    }else if(n===2){
      put('espresso-1',-.26,0,top);
      if(on)for(const u of [-.58,.06])pour(u,.18,top+29,top+18,t);
      put('molinillo',.84,.02,top,shake(t,on));
    }else{
      put('molinillo',-.95,.02,top,shake(t+1,on));put('espresso-2',0,0,top);
      if(on)for(const u of [-.42,0,.42])pour(u,.18,top+29,top+18,t);
      put('molinillo',.95,.02,top,shake(t,on));
    }
    if(on)puff(0,-top-[70,62,66,104][n],t);
  }
};
function station(k,n,t,on){
  const names=parts[k][n].concat(k==='oven'?[]:'mueble');
  (MigaSprites.hasGear(names)?drawn:stations)[k](n,t,on);
}
// Piso y paredes. Quedan en el lienzo fijo junto al jardín.
function room(){
  const s=T.style(),W=depth*63,{U,V,low}=T.size(),wide=U*63;
  // Sombra de contacto, angosta: el local apoya en el suelo.
  for(let i=0;i<4;i++)tile(-.1,-depth-.1,U+.24+i*.07,V+depth+.24+i*.07,-5,'#61352016');
  box(-.14,-depth-.14,U+.28,depth+.14,-5,5,'#cf8548','#edac62','#d08a4e',ink,2.5);
  for(let i=0;i<U*2;i++)for(let j=0;j<6;j++)T.ceramic('cocina',i*.5,-depth+j*.5,.5,(i+j)%2);
  if(low)return;
  // La pared derecha sigue hasta la esquina de la cocina.
  plane(0,0,1,()=>{
    rect(-W,-196,W,196,'#ffedc9',ink,3);
    MigaSprites.pave(c(),'azulejo-crema',-W,-183,W,184);
    MigaSprites.pave(c(),'zocalo',-W,-10,W,10,{color:s[1]});MigaSprites.pave(c(),'viga',-W,-196,W,15,{tall:15});
    rect(-137,-147,96,76,'#6b3f3322',null,0,11);rect(-143,-72,106,12,'#6b3f3330',null,0,4);
  });
  T.seeThrough(-103,-82.5,124,137.7,[[33.7,16.7],[104.7,50],[104.7,107.3],[33.7,75.3]]);
  MigaSprites.hang(c(),'ventanita',-103,-82.5,124);
  plane(0,-depth,-1,()=>{
    rect(0,-196,wide,196,'#ffedc9',ink,3);
    MigaSprites.pave(c(),'azulejo-crema',0,-183,wide,92);MigaSprites.pave(c(),'azulejo-menta',0,-91,wide,92);
    MigaSprites.pave(c(),'zocalo',0,-10,wide,10,{color:s[1]});MigaSprites.pave(c(),'viga',0,-196,wide,15,{tall:15});
    T.post(wide);
  });
  T.decor(depth);
  box(-.18,-depth-.18,U+.31,.21,192,11,'#ffbf74','#c37b49','#965337',ink,2.4);
  box(-.18,-depth-.18,.21,depth,192,11,'#ffcb86','#bb6b42','#d9894c',ink,2.4);
  plane(-.18,.03-depth,-1,()=>MigaSprites.pave(c(),'viga',0,-203,(U+.31)*63,11,{tall:11}));
  plane(.03,-depth-.18,1,()=>MigaSprites.pave(c(),'viga',0,-203,W,11,{tall:11}));
  box(-.05,-depth-.05,.16,.16,0,194,'#cd864a','#bd7744','#93512f',ink,2);
}
// Media pared entre la cocina y el salón, con barra y puerta vaivén.
function counterWall(){
  const s=T.style(),{U,du}=T.size(),wide=U*63,runs=U>10?4:3,run=(U+.31)/runs;
  plane(0,0,-1,()=>{
    rect(0,-58,wide,58,s[1],ink,2.4);
    MigaSprites.pave(c(),'friso',0,-62,wide,62,{color:s[0],tall:62});
    MigaSprites.hang(c(),'puerta',559+63*du,1,70);
  });
  box(-.18,-.2,U+.31,.34,56,8,'#ffcf8e','#b56d42','#d99858',ink,2.4);
  // Tramos espejados, para que la veta siga de uno al otro.
  T.onFloor(64,()=>{c().transform(0,1,1,0,0,0);for(let i=0;i<runs;i++)MigaSprites.lay(c(),'barra',-.18+i*run,-.2,run,.34,{mirror:i%2>0})});
  tile(-.18,-.2,U+.31,.34,64,null,ink,2.4);
  plane(-.18,.14,-1,()=>MigaSprites.pave(c(),'riel',0,-64,(U+.31)*63,8,{tall:8}));
}
return {depth,spots,spot,station,room,counterWall};
};
