// Cocina de Miga. Cada receta instala un reto con tres rondas y un único resultado.
// Dibujamos sobre una mesada de 400 × 236, independiente de la escala de pantalla.
(() => {
  'use strict';
  const PI=Math.PI, TAU=2*PI;
  const ink='#613927', crust='#b06835', cream='#fff9e6', teal='#41917c', mint='#abdb9d',
    red='#e5563d', gold='#ffc43f', shadow='#6f37232e', yellow='#ffdb7d', green='#609a45';
  const cap=(x,min,max)=>Math.max(min,Math.min(x,max));
  const pick=list=>list[Math.floor(Math.random()*list.length)];
  const shuffle=list=>{
    const out=list.slice();
    for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
    return out;
  };
  const sound=name=>globalThis.MigaAudio?.play(name);
  let c,session;

  function at(x,y,fn,angle=0,scale=1){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);fn();c.restore();
  }
  function fill(f,b,w,path){
    if(f){ c.fillStyle=f; path?c.fill(path):c.fill() }
    if(b){ c.strokeStyle=b;c.lineWidth=w;path?c.stroke(path):c.stroke() }
  }
  const shape=(d,f,b=ink,w=3)=>fill(f,b,w,new Path2D(d));
  function rect(x,y,a,h,r,f,b=ink,w=3){
    c.beginPath();c.roundRect(x,y,a,h,r);fill(f,b,w);
  }
  function oval(x,y,a,h,f,b=ink,w=3,angle=0){
    c.beginPath();c.ellipse(x,y,a,h,angle,0,TAU);fill(f,b,w);
  }
  function line(x,y,x2,y2,b=ink,w=3){
    c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);fill(null,b,w);
  }
  const dot=(x,y,r,f,b=null,w=2)=>oval(x,y,r,r,f,b,w);
  function label(s,x,y,size,f=ink){
    c.fillStyle=f;c.textBaseline='middle';c.textAlign='center';c.font='600 '+size+'px Fredoka,sans-serif';c.fillText(s,x,y);
  }
  function shine(x,y,r,f=cream){
    at(x,y,()=>shape('M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10',f,null),0,r/10);
  }
  function plate(x,y,a,h){
    oval(x,y+h*.18,a+4,h+4,shadow,null);oval(x,y+4,a,h,'#e4b584');
    oval(x,y,a,h,cream);oval(x,y,a-9,h-6,null,teal,2.7);
    oval(x,y,a*.79,h*.68,'#f0e2bd','#dcba90',2);
  }
  function clock(left){
    rect(36,208,328,16,9,'#8b603b',ink,2);
    if(left>.02)rect(38,210,324*left,12,6,left<.2?'#fd7955':'#92de87',null);
  }
  function whiskers(x,y){
    for(const d of [-1,1]){
      dot(x+d*15,y,3,ink);
      oval(x+d*23,y+6,5,3,'#f79b7b',null);
      for(const offset of [-3,4])line(x+d*30,y+offset,x+d*39,y+1.4*offset,ink,2);
    }
    shape('M-9 2 Q-5 10 0 4 Q5 10 9 2',null,ink,2.6);
    shape('M-3 -1L3 -1L0 3Z',ink,ink,1.4);
  }
  function catFace(x,y,s=1){
    at(x,y,()=>whiskers(0,0),0,s);
  }
  function counter(){
    rect(1.6,1.6,396.8,232.8,20,'#f7c688',ink,3.2);c.save();c.clip();
    for(let n=0;n<6;n++){
      const y=n*44;
      rect(2,y+2,396,42,0,n%2?'#efb36d':'#f5bf79',null);
      line(2,y+2,398,y+2,'#cd824e',1.5);line(2,y+4,398,y+4,'#ffe0a1',2);
      for(let i=0;i<5;i++){
        const x=(i*89+n*33)%390;
        line(x,y+18,x+19,y+18,'#d6965488',2);
        line(x+6,y+21,x+34,y+21,'#ffd994',1.5);
      }
    }
    // Repasador de cuadros que asoma en las dos esquinas.
    for(let i=0;i<2;i++){
      at(i?408:-8,i?16:220,()=>{
        rect(-52,-58,104,116,4,cream,'#9b5438',2);
        for(let j=-50;j<52;j+=22){
          rect(j,-57,9,114,0,'#dc6a4766',null);
          rect(-51,j,102,9,0,'#dc6a4766',null);
        }
        rect(-46,-52,92,104,3,null,'#a84c37',1.5);
      },-.41);
    }
    c.restore();
  }
  function star(state){
    const colors=state===true?[gold,'#fff4ae']:state===false?['#ef9473','#ffdac5']:['#edddbf','#fcf3dd'];
    const mark=state===false?'<path d="M13 13L19 19M19 13L13 19" stroke="#8b3929" stroke-width="3"/>':'';
    return '<svg class="'+(state?'mg-earned':'')+'" viewBox="0 0 32 32" stroke-linecap="round" stroke-linejoin="round">'+
      '<path d="M14 4Q16 0 18 4L22 10L29 11Q32 12 29 15L24 20L25 27Q26 31 22 29L16 26L10 29Q6 31 7 27L8 20L3 15Q0 12 3 11L10 10Z" fill="'+colors[0]+'" stroke="'+ink+'" stroke-width="2"/>'+
      '<path d="M15 7L12 12L7 13" stroke="'+colors[1]+'" stroke-width="2.5" fill="none"/>'+mark+'</svg>';
  }

  // La masa se ensancha a medida que pasa el palo. No hay límite de tiempo.
  function medialunas(g,n){
    const goal=[175,305,240][n]+pick([-18,0,18]),radius=31-4*n;
    let x=64,moving=false;
    // Solo para el dibujo. El resultado depende siempre de x.
    let shown=64,speed=0,press=0,drawn=0,lockedAt=null,trail=0;
    const puffs=[],calm=!!globalThis.document?.body?.classList.contains('reduce');
    g.say('Llevá el palo hasta el verde');
    function animate(){
      const dt=cap(g.age-drawn,0,.065);drawn=g.age;
      const before=shown;
      shown+=(x-shown)*(1-Math.exp(-dt*26));
      if(dt)speed+=((shown-before)/dt-speed)*(1-Math.exp(-dt*14));
      press+=((moving?1:0)-press)*(1-Math.exp(-dt*16));
      if(g.locked)lockedAt??=g.age;
      trail+=Math.abs(shown-before);
      if(trail>9){
        trail=0;
        if(!calm)for(let i=0;i<2;i++)puffs.push({x:shown+Math.sign(speed)*20,y:62+Math.random()*106,
          vx:Math.sign(speed)*(18+Math.random()*34),vy:-10-Math.random()*22,r:2.5+Math.random()*3.5,t:0});
      }
      for(const f of puffs){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt}
      while(puffs.length&&(puffs[0].t>.55||puffs.length>40))puffs.shift();
    }
    function pin(){
      const since=lockedAt===null?0:g.age-lockedAt,won=g.marks.at(-1);
      const hop=calm||lockedAt===null||!won?0:Math.abs(Math.sin(since*9))*13*Math.exp(-since*3);
      const shake=calm||lockedAt===null||won?0:Math.sin(since*46)*5*Math.exp(-since*6);
      // Suelto flota apenas sobre la masa. Al agarrarlo, baja y la aplasta.
      const lift=(1-press)*(calm||g.locked?3:4+1.6*Math.sin(g.age*4))+hop;
      const tilt=calm?0:cap(speed/5200,-.07,.07);
      at(shown+shake+lift*.7,116+lift*1.5,()=>{
        rect(-7,-103,14,206,8,shadow,null);rect(-20,-77,42,156,15,shadow,null);
      },tilt);
      at(shown+shake,116-lift,()=>{
        for(const d of [-1,1]){
          rect(-7,d<0?-104:70,14,34,7,'#b36542');
          line(-2.5,d*96,-2.5,d*84,'#dc9465',2.5);
        }
        c.beginPath();c.roundRect(-20,-77,40,152,14);fill('#eaad67');
        c.save();c.clip();
        rect(9,-78,12,154,0,'#c9834c',null);rect(4,-78,6,154,0,'#db9858',null);
        // Las vetas recorren el cilindro según la distancia rodada y se afinan en los bordes.
        const angle=(shown-64)/20;
        for(let i=0;i<7;i++){
          const a=angle+i*TAU/7,face=Math.cos(a);
          if(face<=.08)continue;
          const X=Math.sin(a)*19,y=-66+i*37%50,h=54+i*23%42;
          line(X,y,X,Math.min(66,y+h),'#a8622f',3.3*face);
          if(i%3===0)oval(X,y+h*.55,3.6*face,7,'#bd7440','#96542a',2*face);
        }
        line(-11,-60,-11,50,'#ffdb9bbb',5);
        c.restore();
        c.beginPath();c.roundRect(-20,-77,40,152,14);fill(null,ink,3);
        if(!moving&&!g.locked){
          const nudge=calm?0:4+4*Math.sin(g.age*5);
          at(nudge,0,()=>shape('M23 -7 H38 V-16 L55 0 L38 16 V7 H23Z',cream,ink,2.5));
        }
      },tilt);
    }
    function release(){
      if(!moving)return;
      moving=false;g.judge(Math.abs(x-goal)<=radius,x<goal?'Faltó estirar':'¡Muy finita!');
    }
    return {
      down(X){if(Math.abs(X-x)>54){g.say('Agarrá el palo para moverlo');return}moving=true;x=cap(X,64,349);g.say('Soltá dentro de la franja');sound('tap')},
      move(X){if(moving)x=cap(X,64,349)},
      up(X){if(moving)x=cap(X,64,349);release()},
      cancel(){moving=false;x=64;g.say('Llevá el palo hasta el verde')},
      key(k){
        if(k==='arrowright'||k==='arrowleft'){moving=true;x=cap(x+(k==='arrowright'?6:-6),64,349)}
        if(k===' ')release();
      },
      draw(){
        // Tabla y harina.
        rect(27,42,346,156,22,'#ce8a52');rect(27,36,346,155,22,'#f4dbb0');
        for(let i=0;i<48;i++)dot(46+i*61%309,50+i*47%128,1+i%3,'#fffcdf');
        animate();
        const width=72+(shown-64)*.8,cx=60+width/2;
        // La masa cede un poco al apretar y hace una onda junto al palo.
        const tall=55+press*2-(calm?0:cap(Math.abs(speed)/150,0,3));
        oval(cx,119,width/2,tall,shadow,null);
        oval(cx,114,width/2,tall,yellow,'#b57237',2.8);
        oval(cx,109,width/2-8,tall-12,'#ffe89d',null);
        c.save();c.beginPath();c.ellipse(cx,114,width/2-2,tall-2,0,0,TAU);c.clip();
        const wave=cap(speed/26,-9,9);
        if(Math.abs(wave)>.6)oval(shown+Math.sign(wave)*20,114,Math.abs(wave)+3,tall*.82,'#fff3bf',null);
        c.restore();
        if(width>95)catFace(58+width*.46,115,.86);
        rect(goal-radius,24,radius*2,179,11,'#66c77f88','#2c8061',3);
        c.setLineDash([5,6]);line(goal,32,goal,196,cream,3);c.setLineDash([]);
        pin();
        for(const f of puffs){
          c.globalAlpha=Math.max(0,1-f.t/.55);dot(f.x,f.y,f.r*(1+f.t*1.8),'#fffdf0');
        }
        c.globalAlpha=1;
      }
    };
  }
  function topping(i,x,y,s=1){
    at(x,y,()=>{
      if(i===0){
        shape('M-48 -1L-4 -22Q0 -24 6 -21L51 -2L3 22Z','#ffd046');
        for(const [X,Y,r] of [[-26,-2,4],[10,5,6],[20,-5,3],[-4,-11,4]])oval(X,Y,r,r*.7,'#e39327',null);
      }else if(i===1){
        for(let n=-1;n<=1;n++){
          at(n*23,n*4,()=>{
            oval(0,0,26,14,'#e99b8c',ink,2.6,.14*n);
            oval(0,-2,21,10,'#ffb0a1','#ffe0bf',2,.14*n);dot(6,-3,1.5,'#bf6560');
          });
        }
      }else{
        for(let n=-1;n<=1;n+=2){
          oval(n*19,-n*4,28,17,red,ink,2.6);oval(n*19,-n*4,22,12,'#db4534','#ffa085',2);
          for(let a=0;a<TAU;a+=PI/3)dot(n*19+14*Math.cos(a),-n*4+7*Math.sin(a),2.4,yellow);
        }
      }
    },0,s);
  }
  function bread(x,y,toast=false){
    at(x,y,()=>{
      shape('M-64 -1L-1 -30L64 -1L63 10L0 38L-64 10Z','#ca7c39');
      shape('M-62 -4L-4 -30Q0 -32 6 -30L62 -4Q69 0 61 5L6 30Q0 33 -6 30L-62 4Q-69 0 -62 -4Z',toast?'#e69439':'#ebb569');
      shape('M-54 0L0 -23L54 0L0 23Z',toast?'#fbc561':'#fff2c5',null);
      if(toast)for(let n=-1;n<=1;n++)line(-26+12*n,-10-5*n,26+12*n,10-5*n,'#b56633',5);
    });
  }
  function tostado(g,n){
    const names=['Queso','Jamón','Tomate'];
    const order=shuffle([0,1,2]).slice(0,2+n);
    if(n===2)order.push(pick([0,1,2].filter(a=>a!==order[2])));
    const choices=shuffle([0,1,2]),stack=[];
    // Solo para el dibujo: vuelo, rebotes y migas. El orden elegido decide el resultado.
    const flight=.21,crumbs=[],taps=[-9,-9,-9],calm=!!globalThis.document?.body?.classList.contains('reduce');
    let drawn=0,landed=0,closed=false,reject=null;
    const squash=(x,y,k,angle,fn)=>{c.save();c.translate(x,y);c.rotate(angle);c.scale(1+k,1-k);fn();c.restore()};
    const jolt=t=>calm||t<0?0:Math.cos(t*30)*Math.exp(-t*9);
    function burst(y,count,colors){
      if(calm)return;
      for(let i=0;i<count;i++){
        const side=i%2?1:-1;
        crumbs.push({x:200+side*(34+Math.random()*34),y:y+8+Math.random()*10,vx:side*(30+Math.random()*75),
          vy:-40-Math.random()*70,r:1.4+Math.random()*2,color:pick(colors),t:0});
      }
    }
    function animate(){
      const dt=cap(g.age-drawn,0,.065);drawn=g.age;
      while(landed<stack.length&&g.age>=stack[landed].time+flight){burst(104-landed*8,6,['#f7dfa9','#e9b468']);landed++}
      const last=stack.at(-1);
      if(!closed&&stack.length===order.length&&g.age>=last.time+.37){closed=true;burst(102-stack.length*8,14,['#d98a3c','#f3c46d','#b56633'])}
      for(const f of crumbs){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=360*dt}
      for(let i=crumbs.length-1;i>=0;i--)if(crumbs[i].t>.5)crumbs.splice(i,1);
    }
    function melt(t){
      // El queso se derrite por el borde de adelante cuando se cierra el pan.
      [[-34,9,9],[-14,18,15],[17,19,11],[37,8,13]].forEach(([X,Y,long],i)=>{
        const h=long*cap(t*3-i*.18,0,1);
        if(h>1){rect(X-4,Y-5,8,h+7,4,'#ffd046',ink,2);rect(X-3,Y-6,6,6,0,'#ffd046',null)}
      });
    }
    function steam(t){
      if(calm)return;
      for(let i=0;i<4;i++){
        const u=(t*1.1+i*.27)%1,X=[122,280,136,266][i],Y=104-u*34;
        c.globalAlpha=.85*Math.sin(PI*u)*cap(t*5,0,1);
        c.beginPath();c.moveTo(X,Y);c.bezierCurveTo(X-9,Y-7,X+9,Y-13,X,Y-21);fill(null,cream,4.5);
      }
      c.globalAlpha=1;
    }
    function say(){g.say('Capa '+(stack.length+1)+' de '+order.length+' · '+names[order[stack.length]])}
    function add(j){
      if(g.locked)return;
      taps[j]=g.age;
      if(choices[j]!==order[stack.length]){reject={ingredient:choices[j],start:82+j*118,time:g.age};g.judge(false,'Era '+names[order[stack.length]].toLowerCase());return}
      stack.push({ingredient:choices[j],start:82+j*118,time:g.age});sound('pop');
      if(stack.length===order.length)g.judge(true);else say();
    }
    say();g.controls(choices.map(i=>names[i]));
    return {
      action:add,
      down(x,y){if(y>159)add(cap(Math.floor((x-23)/119),0,2))},
      draw(){
        animate();
        const last=stack.at(-1),elapsed=last?g.age-last.time:0;
        const full=stack.length===order.length,shut=elapsed-.37;
        const top=landed?g.age-stack[landed-1].time-flight:9;
        // Cada golpe hunde la pila y la deja temblando; lo de arriba se mueve más.
        const push=k=>jolt(top)*1.8+(full&&shut>0?jolt(shut)*3:0)*k;
        const lean=calm?0:Math.sin(top*26)*Math.exp(-top*7)*1.6;
        const hop=calm||!full||shut<.1?0:Math.abs(Math.sin((shut-.1)*9))*8*Math.exp(-(shut-.1)*4);
        plate(202,117,105,45);
        squash(200,113+push(.4)-hop,jolt(top)*.02,0,()=>bread(0,0));
        stack.forEach(({ingredient,start,time},i)=>{
          const age=g.age-time,t=cap(age/flight,0,1),down=age>=flight;
          const x=start+(200-start)*t+(down?lean*(i+1):0);
          const y=192-(88+i*8)*t-53*Math.sin(PI*t)+(down?push(.6+i*.15)-hop:0);
          const spin=calm?0:(start<200?-1:1)*.5*Math.sin(PI*t);
          squash(x,y,down?jolt(age-flight)*.16:-.1*Math.sin(PI*t),spin,()=>{
            topping(ingredient,0,0,.89+.36*t);
            if(ingredient===0&&full&&shut>0)melt(calm?1:shut);
          });
        });
        if(full&&elapsed>.20){
          const fall=cap((elapsed-.2)/.17,0,1);
          squash(200+(shut>0?lean*stack.length:0),102-stack.length*8-32*(1-fall*fall)+(shut>0?push(1)-hop:0),
            shut>0?jolt(shut)*.1:0,calm?0:.09*(1-fall),()=>bread(0,0,true));
          if(shut>0)steam(shut);
        }
        if(reject){
          // El equivocado rebota contra la pila y cae de vuelta hacia su lado.
          const t=g.age-reject.time,side=reject.start<200?-1:1;
          if(calm||t<flight){
            const u=calm?0:t/flight;
            topping(reject.ingredient,reject.start+(200-reject.start)*u,192-(88+stack.length*8)*u-53*Math.sin(PI*u),.89+.36*u);
          }else{
            const u=t-flight;
            squash(200+side*u*250,104-stack.length*8-120*u+560*u*u,0,side*u*7,()=>topping(reject.ingredient,0,0,1.25));
          }
        }
        for(const f of crumbs){c.globalAlpha=1-f.t/.5;dot(f.x,f.y,f.r,f.color)}
        c.globalAlpha=1;
        order.forEach((a,i)=>{
          const X=200+(i-(order.length-1)*.5)*73,now=i===stack.length&&!g.locked;
          const beat=calm||!now?0:.035*(1+Math.sin(g.age*6));
          squash(X,29,0,0,()=>{
            c.scale(1+beat,1+beat);
            rect(-33,-21,66,42,12,i<stack.length?mint:cream,stack.length===i?'#236c51':ink,i===stack.length?4:2);
            topping(a,0,0,.56);
            if(i<stack.length){
              const t=cap((g.age-stack[i].time)/.24,0,1),size=calm?1:t+.5*Math.sin(PI*t);
              at(17.5,-7.5,()=>shape('M-5.5 -2.5l5 6 11 -12',null,'#2b795c',4),0,size);
            }
          });
        });
        choices.forEach((a,i)=>{
          const X=82+i*118,t=g.age-taps[i];
          // El hueco del plato se vuelve a llenar enseguida, con un saltito.
          const back=calm?1:cap((t-.12)/.2,0,1),size=back+.18*Math.sin(PI*back);
          const press=calm?0:.07*Math.exp(-t*12),float=calm||g.locked?0:1.3*Math.sin(g.age*2.6+i*1.9);
          squash(X,196,press,0,()=>{oval(0,0,53,27,'#fffdf0');oval(0,-2,49,22,null,'#d89556',2)});
          if(size>.02)topping(a,X,192+float,.89*size);
        });
      }
    };
  }

  // La leche sigue cayendo mientras se sostiene el botón.
  function cafe(g,n){
    let level=0, pouring=false;
    const goal=[.51,.8,.64][n]+pick([-.05,0,.05]),radius=.14-n*.018;
    const y=v=>184-143*v;
    // Solo para el dibujo. El resultado depende siempre de level.
    let drawn=0,tip=0,tilt=0,sway=0,wasPouring=false,began=-9,ended=-9,lockedAt=null,cloud=0;
    const drops=[],clouds=[],calm=!!globalThis.document?.body?.classList.contains('reduce');
    const blend=(a,b,t)=>'rgb('+a.map((v,k)=>Math.round(v+(b[k]-v)*t)).join()+')';
    function animate(){
      const dt=cap(g.age-drawn,0,.065);drawn=g.age;
      if(pouring!==wasPouring){
        wasPouring=pouring;
        if(pouring)began=g.age;else ended=g.age;
        if(!calm)sway+=pouring?.55:-.8;
      }
      if(g.locked)lockedAt??=g.age;
      tip+=((pouring?1:0)-tip)*(1-Math.exp(-dt*20));
      // El líquido se hamaca como un resorte y se va calmando.
      sway+=(-tilt*130-sway*3.6)*dt;tilt=cap(tilt+sway*dt,-.07,.07);
      if(pouring&&!calm){
        cloud+=dt;
        while(cloud>.05){
          cloud-=.05;
          clouds.push({x:154+Math.random()*12,y:y(level)+12,vx:-12+Math.random()*130,vy:4+Math.random()*30,r:3+Math.random()*4,t:0});
          drops.push({x:157,y:y(level)-4,vx:(Math.random()-.5)*90,vy:-45-Math.random()*50,r:1.8+Math.random()*2,t:0});
        }
      }
      for(const f of clouds){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=1-dt;f.vy*=1-2*dt}
      for(const f of drops){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=330*dt}
      while(clouds.length&&clouds[0].t>1.1)clouds.shift();
      while(drops.length&&drops[0].t>.42)drops.shift();
    }
    function milk(surface){
      // La punta del chorro cae al empezar, y la cola termina de caer al soltar.
      const from=46+(pouring?0:(surface-46)*cap((g.age-ended)/.13,0,1));
      const to=46+(surface-46)*cap((g.age-began)/.1,0,1);
      if(began<0||to-from<2)return;
      const side=[[],[]];
      for(let i=0;i<=8;i++){
        const t=i/8,Y=from+(to-from)*t;
        const X=152+5*Math.sqrt(t)+(calm?0:1.8*t*Math.sin(g.age*17-t*7));
        const wide=6.5-2*t+(calm?0:.8*Math.sin(g.age*21-t*11));
        side[0].push([X-wide,Y]);side[1].unshift([X+wide,Y]);
      }
      c.beginPath();for(const [X,Y] of side.flat())c.lineTo(X,Y);c.closePath();fill(cream,'#d9a878',1.6);
    }
    function steam(){
      if(calm)return;
      for(let i=0;i<3;i++){
        const t=(g.age*.42+i/3)%1,X=190+i*24,Y=38-t*14;
        c.globalAlpha=.75*Math.sin(PI*t);
        c.beginPath();c.moveTo(X,Y);
        c.bezierCurveTo(X-8,Y-6,X+8+4*Math.sin(g.age*2+i),Y-11,X,Y-18);fill(null,cream,4);
      }
      c.globalAlpha=1;
    }
    function spill(){
      if(level<1||lockedAt===null)return;
      const t=cap((g.age-lockedAt)/.55,0,1);
      [[126,50],[158,92],[211,118],[251,68]].forEach(([X,long],i)=>{
        const h=8+long*cap(t*1.35-i*.08,0,1);
        rect(X-6,42,12,h,6,'#f7dfb9','#c98d5c',2);
      });
      oval(193,41-3*t,77,13,cream,ink,2.6);
    }
    g.controls(['Servir leche']);
    g.say('Mantené apretado para servir');
    return {
      hold:true,
      down(){pouring=true;g.say('Soltá en la franja verde');sound('tap')},
      up(){
        if(!pouring)return;
        pouring=false;g.judge(Math.abs(level-goal)<=radius,level<goal?'Faltó un poco':'¡Demasiada leche!');
      },
      cancel(){level=0;pouring=false;g.say('Mantené apretado para servir')},
      tick(dt){
        if(!pouring)return;
        level+=dt*(.39+n*.055);
        if(level>=1){pouring=false;level=1;g.judge(false,'¡Se rebalsó!')}
      },
      draw(){
        animate();
        const top=y(level),angle=calm?0:tilt;
        const since=lockedAt===null?0:g.age-lockedAt,won=g.locked&&g.marks.at(-1);
        const joy=won&&!calm?Math.abs(Math.sin(since*10))*5*Math.exp(-since*2.5):0;
        plate(201,191,126,34);
        rect(247,72,59,88,29,cream);
        rect(252,88,39,56,18,'#f0b473');
        const cup='M117 43H269L256 176Q254 202 193 202T130 176Z';
        shape(cup,'#fce4be');
        oval(193,43,75,13,'#efcfa6',null);
        c.save();c.clip(new Path2D(cup));
        // El café se aclara de a poco con la leche.
        rect(116,top,157,184,0,blend([128,70,42],[205,146,97],cap(level*1.15,0,1)),null);
        for(const f of clouds){
          c.globalAlpha=.24*Math.sin(PI*cap(f.t/1.1,0,1));
          if(f.y>top)oval(f.x,f.y,f.r*(1.3+f.t*3),f.r*(.6+f.t*.8),cream,null);
        }
        c.globalAlpha=1;
        at(193,top,()=>{
          oval(0,0,74,13,level>0?'#f7c38e':'#965133',ink,2);
          if(level>.02){
            const grow=cap(level*7,.25,1);
            oval(-1,-2,58*grow,10*grow,cream,null);
            // Dos brazos de espuma giran más rápido mientras cae la leche.
            c.save();c.scale(1,.18);
            const turn=calm?0:g.age*1.1+level*7;
            for(let k=0;k<2;k++){
              c.beginPath();
              for(let i=0;i<=16;i++){
                const a=turn+k*PI+i*.24,R=(6+i*2.7)*grow;
                c.lineTo(Math.cos(a)*R,Math.sin(a)*R-10);
              }
              fill(null,'#dc9a68',7*grow);
            }
            c.restore();
          }
          // Ondas que se abren desde donde cae el chorro.
          if(pouring&&!calm)for(let k=0;k<2;k++){
            const t=(g.age*2.4+k/2)%1;
            c.globalAlpha=1-t;oval(-36,0,7+t*24,2+t*6,null,'#c98350',2);
          }
          c.globalAlpha=1;
        },angle);
        line(135,54,143,162,'#fffad67a',7);
        c.restore();
        shape(cup,null);
        oval(193,43,76,14,null,ink,3.3);
        steam();
        milk(top);
        for(const f of drops){c.globalAlpha=1-f.t/.42;dot(f.x,f.y,f.r,cream,'#d9a878',1)}
        c.globalAlpha=1;
        spill();
        // La regla a la derecha deja leer el borde del café incluso con el dedo sobre la taza.
        rect(313,32,32,161,12,cream,ink,2.5);
        rect(315,y(goal+radius),28,286*radius,4,mint,'#31775c',2.5);
        for(let i=0;i<=10;i++)line(343,y(i/10),i%5?336:329,y(i/10),ink,1.8);
        c.setLineDash([6,6]);line(179,y(goal),314,y(goal),teal,3);c.setLineDash([]);
        shape('M274 '+(y(level)-9)+'h39l14 9-14 9h-39Z',gold);
        const bob=calm||g.locked?0:(1-tip)*1.8*Math.sin(g.age*3);
        at(70+34*tip,48-6*tip+bob,()=>{
          rect(-51,-18,51,46,17,'#7bb9b3');rect(-41,-10,27,25,7,'#edb873');
          shape('M-29 -17Q-35 -29 -16 -29H45L55 -18L37 -13L34 28Q28 39 -18 33Q-33 32 -29 13Z','#89ccbb');
          oval(2,-23,38,8,cream,ink,2);
          catFace(2,8,.65);
        },.38*tip+(pouring&&!calm?.015*Math.sin(g.age*19):0),.83);
        if(level>.08)catFace(193,166-joy,.75);
      }
    };
  }
  function berry(x,y,s=1){
    at(x,y,()=>{
      shape('M0 -14C18 -23 25 -9 14 8Q0 29 -14 8C-25 -9 -18 -23 0 -14Z',red,ink,2.5);
      shape('M0 -16Q-17 -25 -16 -16L-7 -13L-11 -8Q-6 -7 0 -11Q6 -6 11 -9L7 -14L16 -18Q13 -24 2 -18L2 -24L-2 -24Z',mint,ink,2);
      for(const [X,Y] of [[-10,-4],[0,-3],[9,-2],[-5,4],[4,5],[0,12]])dot(X,Y,1.4,'#ffdf80');
    },0,s);
  }
  function flan(g,n){
    // Se genera una cantidad siempre alcanzable con el número exacto de cucharas.
    const spoons=[1,3,5],count=n+2,target=count+2*pick([1+n,2+n,3+n]);
    let sum=0,used=0,lastPour=-1;
    g.controls(['+1 ml','+3 ml','+5 ml']);
    function say(){g.say('Usá '+(count-used)+' cuchara'+(count-used===1?'':'s')+' más') }
    function add(i){
      sum+=spoons[i];used++;lastPour=g.age;
      if(used===count||sum>=target)g.judge(sum===target&&used===count,sum>target?'¡Sobró caramelo!':sum===target?'Te faltaron cucharas':'Faltó caramelo');
      else{sound('pop');say()}
    }
    say();
    return {
      action:add,
      draw(){
        plate(192,164,145,51);
        oval(192,163,99+Math.min(sum,12),30,'#aa5525',ink,2);
        shape('M120 91H264L281 149Q291 184 194 184T103 149Z','#eaa14b');
        shape('M132 94H263L272 144Q272 170 184 174T113 149Z','#ffd571',null);
        shape('M135 112L129 156Q142 163 152 162L156 121Z','#fff0a2',null);
        oval(192,91,72,26,'#ffe18b');
        if(sum){
          const r=Math.min(sum/target,1);
          oval(192,92,71*Math.sqrt(r),25*Math.sqrt(r),'#b95826','#813f22',2);
          oval(194,86,50*Math.sqrt(r),10*Math.sqrt(r),'#dc8032',null);
          if(r>.8)shape('M124 96C122 108 121 143 133 138C141 131 133 115 153 115Q159 114 160 128Q165 144 172 124L177 110Z','#b95826',null);
          if(r>=1)berry(225,79,.94);
        }
        catFace(201,149,.83);
        const pouring=cap((g.age-lastPour)/.32,0,1);
        at(298-40*Math.sin(pouring*PI),83-33*Math.sin(pouring*PI),()=>{
          rect(-8,-6,83,14,7,'#98caca');oval(-12,0,26,17,'#bfdfd2');oval(-15,1,18,11,'#b85a2c',ink,1.7);
        },-.66);
        if(pouring>.36&&pouring<.85)oval(244,72+(pouring-.36)*46,5,7,'#b55324',null);
        rect(33,14,172,43,14,cream);
        label(sum+' / '+target+' ml',119,35,24);
        for(let i=0;i<count;i++){
          dot(230+i*32,35,14,i<used?mint:cream,ink,2);
          if(i<used)shape('M'+(224+i*32)+' 34l5 6 9-11',null,'#2c7151',3);
          else label(i+1,230+i*32,36,16);
        }
      }
    };
  }

  function empanadas(g,n){
    const points=[[66,137],[143,76],[257,76],[334,137]];
    const order=shuffle([0,1,2,3]).slice(0,n+2);
    let time,index;
    function replay(){
      time=-.45;index=0;
      g.say('Mirá el orden del repulgue');
    }
    function press(i){
      if(time<order.length)return;
      if(order[index]!==i){g.judge(false,'Seguía el '+(order[index]+1));return}
      index++;
      if(index===order.length)g.judge(true);
      else{g.say('Pellizco '+(index+1)+' de '+order.length);sound('pop')}
    }
    replay();
    g.controls(['Volver a ver'],true);
    return {
      action:replay,
      key(k){if(k>='1'&&k<='4')press(+k-1)},
      down(x,y){points.forEach(([a,b],j)=>{if(Math.hypot(x-a,y-b)<43)press(j)})},
      tick(dt){
        if(time>=order.length)return;
        const prev=Math.floor(time);time+=dt*1.32;
        if(prev!==Math.floor(time)){
          if(time>=order.length){g.say('¡Ahora vos! · '+order.length+' pellizcos');sound('serve')}
          else sound('pop');
        }
      },
      draw(){
        plate(200,141,179,75);
        shape('M51 154Q106 9 216 34Q294 26 351 154C354 189 53 193 51 154Z','#ee9f4c');
        shape('M74 152Q119 50 202 51Q278 50 327 153C321 178 79 178 74 152Z','#ffd582',null);
        for(let i=0;i<=18;i++){
          const a=(i-9)*.15;
          oval(200+149*Math.sin(a),172-127*Math.cos(a),12,20,'#f2b556','#914c24',2,a-.62);
          oval(198+149*Math.sin(a),169-127*Math.cos(a),6,16,'#ffdb84',null,1,a-.62);
        }
        catFace(200,139,1.08);
        points.forEach(([x,y],i)=>{
          const active=time>=0&&time%1<.88&&order[Math.floor(time)]===i;
          const pressed=order.slice(0,index).includes(i);
          if(active){dot(x,y,38,'#fffcbb99');shine(x-24,y-27,10);shine(x+24,y+27,9)}
          dot(x,y+4,active?31:26,shadow);
          dot(x,y,active?31:26,active?gold:pressed?mint:cream,ink,3.2);
          dot(x,y,active?26:21,null,active?'#fff6b4':'#e2bb83',2);
          label(i+1,x,y,25);
        });
        for(let j=0;j<order.length;j++){
          const x=200+(j-(order.length-1)/2)*29;
          dot(x,198,10,!g.locked&&time>=j&&time<j+1?gold:j<index?mint:cream,ink,2);
        }
      }
    };
  }

  // Cada ñoqui sigue una órbita distinta en el agua. El reloj sólo corre al hervir.
  function noquis(g,n){
    const nums=shuffle([1,2,3,4,5,6]).slice(0,n+1), phase=Math.random()*TAU;
    const lanes=nums.slice();
    const limit=3.3+n*.75;
    let playing=false,time=0;
    function boil(){
      if(playing)return;
      playing=true;g.controls(['Hirviendo…'],true,true);say();sound('tap');
    }
    function say(){g.say('Sacá '+nums.length+' ñoqui'+(nums.length===1?'':'s')+' del agua')}
    function point(i){
      const a=phase+time*(1+n*.22)+i*TAU/(n+1);
      return [200+107*Math.sin(a),102+49*Math.cos(a)];
    }
    function take(i){
      if(!playing)return;
      const j=nums.indexOf(i);
      if(j<0)return;
      nums.splice(j,1);
      if(!nums.length)g.judge(true);
      else{sound('pop');say()}
    }
    g.say('Listo para poner la olla');
    g.controls(['Hervir']);
    return {
      action:boil,
      down(x,y){
        if(!playing){boil();return}
        let best=37,index=-1;
        nums.forEach(v=>{
          const [a,b]=point(lanes.indexOf(v)),d=Math.hypot(a-x,b-y);
          if(d<best){best=d;index=v}
        });
        if(index!==-1)take(index);
      },
      key(k){if(!playing&&k===' ')boil();else take(+k)},
      tick(dt){
        if(!playing)return;
        time+=dt;
        if(time>=limit)g.judge(false,'¡Se pasaron de cocción!');
      },
      draw(){
        for(const x of [9,319]){
          rect(x,83,72,46,13,'#db5736');rect(x+11,95,50,20,6,'#e3a36d');
        }
        oval(200,115,153,86,'#c53927');
        oval(200,102,155,89,'#fc7951');
        oval(200,102,146,83,'#d5efdc');
        oval(200,102,139,77,'#67b9b6',ink,2);
        oval(200,108,136,71,'#91d9cd',null);
        for(let i=0;i<21;i++){
          const a=2.4*i,r=Math.sqrt((i+1)/21);
          dot(200+127*r*Math.cos(a),109+60*r*Math.sin(a),6+(playing?3:1)*Math.sin(i+g.age*5),'#d9f8de66','#ebfbe6',1.8);
        }
        nums.forEach(v=>{
          const i=lanes.indexOf(v);
          const [x,y]=point(i);
          at(x,y,()=>{
            oval(2,7,35,25,'#3a938ca6',null);
            oval(0,0,36,23,'#ffce62');
            oval(-1,-4,33,18,'#ffed9c',null);
            for(let j=-2;j<=2;j++)shape('M'+(j*10-4)+' -15q10 10 4 29',null,'#e4a14e',3);
            dot(0,0,15,cream,ink,2);label(v,0,0,21);
          },.23*Math.sin(i+time*3));
        });
        clock(1-time/limit);
      }
    };
  }

  function milanesa(g,n){
    const zones=[[110,80],[165,63],[220,59],[275,67],[323,95],[280,124],[224,122],[169,121],[114,142],[66,116]];
    const limit=5.5-.65*n;
    let time=0,started=false,last;
    const covered=new Set();
    function brush(x,y){
      if(g.locked)return;
      const before=covered.size;
      zones.forEach(([X,Y],i)=>{if(Math.hypot(X-x,Y-y)<38)covered.add(i)});
      if(!covered.size)return;
      started=true;
      if(covered.size===zones.length)g.judge(true);
      else if(before!==covered.size){
        sound('tap');g.say('Pan rallado · '+covered.size*10+' %');
      }
    }
    function drag(x,y){
      if(last){
        const [a,b]=last;
        const steps=Math.min(60,Math.ceil(Math.hypot(a-x,b-y)/10));
        for(let j=1;j<steps;j++)brush(a+(x-a)*j/steps,b+(y-b)*j/steps);
      }
      brush(x,y);last=[x,y];
    }
    function end(){last=null}
    g.say('El reloj arranca al empanar');
    return {
      down:drag,move:drag,up:end,cancel:end,
      key(k){
        if(/^\d$/.test(k))brush(...zones[(+k+9)%10]);
      },
      tick(dt){
        if(!started)return;
        time+=dt;
        if(time>=limit)g.judge(false,'Quedaron partes sin cubrir');
      },
      draw(){
        rect(26,12,348,180,39,'#db9e60');rect(26,8,348,178,39,cream);
        rect(36,19,328,156,27,'#ffe3a6',crust,2);
        for(let i=0;i<95;i++)dot(47+(i*157)%300,30+(i*257)%131,1+i%3,i%2?'#efb75c':cream);
        const cut='M48 105C76 43 150 34 219 25Q342 16 353 92C366 172 236 140 178 157Q81 196 51 142Q40 126 48 105Z';
        shape(cut,'#ce5942');
        c.save();c.clip(new Path2D(cut));
        shape('M51 102Q117 34 252 34Q335 32 344 96Q352 145 208 136Q53 201 51 102Z','#ff9575',null);
        shape('M43 113Q153 159 182 37M141 154Q213 84 343 110M251 87Q271 67 261 26',null,'#ffc297',6);
        zones.forEach(([x,y],i)=>{
          if(!covered.has(i))return;
          dot(x,y,50,'#f2b54e');
          for(let j=0;j<60;j++){
            const a=2.4*j,r=49*Math.sqrt((j+1)/60);
            oval(x+r*Math.cos(a),y+r*Math.sin(a),2+j%3,2.5,[cream,yellow,'#be7537'][j%3],null,0,a);
          }
        });
        c.restore();shape(cut,null);
        zones.forEach(([x,y],i)=>{
          if(covered.has(i))return;
          dot(x,y,17,'#ffe7c9',ink,2);
          label((i+1)%10,x,y,19);
        });
        clock(1-time/limit);
      }
    };
  }

  function torta(g,n){
    const slots=[112,200,288],atX=slots[[1,0,2][n]],radius=33-4*n;
    let x=51,drop=0,falling=false;
    function release(){if(!falling){falling=true;sound('tap')}}
    g.controls(['Soltar frutilla']);
    g.say('Apuntá al aro verde');
    return {
      action:release,
      down:release,
      tick(dt){
        if(falling){
          drop=Math.min(1,drop+dt*3.5);
          if(drop===1)g.judge(Math.abs(x-atX)<=radius,'¡Casi! Apuntá al centro');
        }else x=200-149*Math.cos(g.age*(1.62+.35*n));
      },
      draw(){
        plate(200,188,164,36);
        shape('M68 119H332V178C332 220 68 220 68 178Z','#b65e32');
        for(const y of [128,151,171]){
          at(200,y,()=>shape('M-132 0C-115 40 115 40 132 0V10C114 52 -114 52 -132 10Z',y===151?'#fb9d85':cream,ink,2));
        }
        shape('M63 118Q62 151 95 144Q108 141 110 157C113 178 138 161 135 151Q181 161 226 154C232 184 254 171 252 151Q285 146 301 143C303 163 326 159 324 138Q342 134 337 116Z',cream);
        oval(200,116,137,30,'#fff8e4');
        oval(200,116,107,20,'#ffdbc0',null);
        slots.forEach((X,i)=>{
          const previous=[1,0,2].indexOf(i),placed=previous<n&&g.marks[previous];
          if(X===atX){
            oval(X,116,radius+2,17,mint,'#277256',3.4);
            oval(X,116,radius-4,12,null,cream,2);
          }else oval(X,116,26,11,cream,'#c88960',2);
          if(placed)berry(X,98,1.1);
        });
        if(!falling){
          c.setLineDash([4,5]);line(x,57,x,115,ink,2);c.setLineDash([]);
          oval(x,115,11,5,shadow,null);
        }
        berry(x,37+64*drop*drop,1.25);
      }
    };
  }

  const games={
    medialunas:[medialunas,'Estirá la masa','Arrastrá el palo de amasar y soltalo en la franja verde.','Flechas para mover · Espacio para soltar'],
    tostado:[tostado,'Armá el tostado','Seguí la receta de arriba, de izquierda a derecha. Tocá cada ingrediente para sumarlo.','Teclas 1, 2 y 3 de izquierda a derecha'],
    cafe:[cafe,'Cortá el café','Mantené apretado para servir leche. Soltá cuando la flecha llegue al verde.','Mantené y soltá la barra espaciadora'],
    flan:[flan,'Bañá el flan','Llegá a la cantidad exacta de caramelo usando todas las cucharas. Podés repetir medidas.','Teclas 1, 2 y 3 de izquierda a derecha'],
    empanadas:[empanadas,'Hacé el repulgue','Mirá qué números se iluminan y después tocalos en el mismo orden.','Teclas del 1 al 4 · Espacio para volver a ver'],
    noquis:[noquis,'Pescá los ñoquis','Herví el agua y tocá todos los ñoquis antes de que se vacíe la barra.','Espacio para hervir · Tecla de cada ñoqui'],
    milanesa:[milanesa,'Empaná la milanesa','Pasá el dedo o arrastrá el mouse por todos los números antes de que se vacíe la barra.','Presioná las teclas de los números visibles'],
    torta:[torta,'Decorá la torta','Cuando la frutilla pase por encima del aro verde, tocá para soltarla.','Espacio para soltar la frutilla']
  };

  function stop(){
    if(!session)return;
    cancelAnimationFrame(session.raf);
    session.controller.abort();
    session=null;c=null;
  }

  function start(container,key,id,done){
    stop();
    const [build,title,instructions,help]=Object.hasOwn(games,key)?games[key]:games.medialunas;
    container.innerHTML='<div class="mg-kitchen"><div class="mg-heading">'+
      '<canvas class="mg-preview" width="156" height="156" aria-hidden="true"></canvas>'+
      '<div class="mg-name"><small></small><h3></h3></div><div class="mg-stars"></div></div>'+
      '<p></p><canvas class="mg-board" width="800" height="472"></canvas>'+
      '<div class="mg-status" role="status"></div><div class="mg-controls"></div>'+
      '<div class="mg-help"></div></div>';
    const get=s=>container.querySelector(s);
    const board=get('.mg-board'),controls=get('.mg-controls'),status=get('.mg-status'),stars=get('.mg-stars');
    const name=globalThis.Miga?.menu?.[id]?.[0]||'Práctica';
    get('.mg-name h3').textContent=title;
    get('.mg-help').textContent=help;
    get('.mg-kitchen p').textContent=instructions;
    board.setAttribute('aria-label',instructions+' '+help);
    const preview=get('.mg-preview');
    if(globalThis.drawDish)globalThis.drawDish(preview.getContext('2d'),id,78,81,146,0);
    else preview.hidden=true;
    container.scrollTop=0;
    c=board.getContext('2d');
    c.setTransform(2,0,0,2,0,0);c.lineJoin='round';c.lineCap='round';
    const controller=new AbortController();
    const own=session={controller,raf:0};
    const marks=[];
    let round,feedback=0,held=null,last=performance.now();
    const g={
      age:0,locked:false,marks,
      say(msg){status.textContent=msg},
      controls(buttons,light=false,disabled=false){
        controls.replaceChildren(...buttons.map((text,i)=>{
          const b=document.createElement('button');
          b.textContent=text;b.type='button';b.dataset.choice=i;b.disabled=disabled;
          if(light)b.className='mg-light';
          return b;
        }));
      },
      judge(ok,fail){
        if(g.locked||session!==own)return;
        g.locked=true;feedback=0;marks.push(ok);held=null;
        for(const b of controls.children){b.disabled=true;b.classList.remove('mg-hold')}
        g.say(ok?pick(['¡Una delicia!','¡Te salió!','¡Justo a punto!']):fail);
        status.dataset.result=ok?'ok':'miss';
        stars.children[marks.length-1].outerHTML=star(ok);
        sound(ok?'combo':'error');
      }
    };
    function next(){
      g.locked=false;g.age=0;g.say('');g.controls([]);status.dataset.result='';
      get('.mg-name small').textContent=name+' · '+(marks.length+1)+'/3';
      round=build(g,marks.length);
      board.style.cursor=round.down?(round.move?'grab':'pointer'):'default';
    }
    stars.innerHTML=star()+star()+star();
    next();
    const listen=(node,event,fn)=>node.addEventListener(event,fn,{signal:controller.signal});
    function position(e){
      const r=board.getBoundingClientRect();
      return [(e.clientX-r.x)*400/r.width,(e.clientY-r.y)*236/r.height];
    }
    function hold(e){
      if(g.locked||held!==null||e.button!==0)return;
      const target=e.currentTarget===board?board:e.target;
      if(target!==board&&(!round.hold||target.tagName!=='BUTTON'))return;
      held=e.pointerId;target.setPointerCapture(e.pointerId);
      if(round.hold)controls.firstElementChild.classList.add('mg-hold');
      round.down?.(...position(e));
    }
    function release(e){
      if(g.locked||held!==e.pointerId)return;
      held=null;
      if(round.hold)controls.firstElementChild.classList.remove('mg-hold');
      if(e.type==='pointerup')round.up?.(...position(e));else round.cancel?.();
    }
    for(const node of [board,controls]){
      listen(node,'pointerdown',hold);
      listen(node,'pointerup',release);
      listen(node,'pointercancel',release);
      listen(node,'lostpointercapture',release);
    }
    listen(board,'pointermove',e=>{if(!g.locked&&held===e.pointerId)round.move?.(...position(e))});
    listen(controls,'click',e=>{
      const b=e.target.closest('button');
      if(b&&!b.disabled&&!g.locked&&!round.hold)round.action?.(+b.dataset.choice);
    });
    listen(window,'keydown',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey)return;
      const k=e.key.toLowerCase();
      if(!['arrowright','arrowleft',' '].includes(k)&&!/^\d$/.test(k))return;
      e.preventDefault();
      if(g.locked||held!==null||(e.repeat&&!k.startsWith('arrow')))return;
      if(round.hold&&k===' '){
        held='space';controls.firstElementChild.classList.add('mg-hold');round.down();return;
      }
      if(round.key&&!(k===' '&&round.action)){round.key(k);return}
      const i=k===' '&&controls.children.length===1?0:+k-1;
      if(controls.children[i]&&!controls.children[i].disabled)round.action?.(i);
    });
    listen(window,'keyup',e=>{
      if(e.key!==' '||held!=='space')return;
      held=null;controls.firstElementChild.classList.remove('mg-hold');round.up();
    });
    listen(window,'blur',()=>{
      if(held===null)return;
      held=null;controls.firstElementChild?.classList.remove('mg-hold');round.cancel?.();
    });
    function frame(now){
      if(session!==own)return;
      if(!container.contains(board)){stop();return}
      const dt=document.hidden?0:cap((now-last)/1000,0,.065);
      last=now;
      g.age+=dt;
      if(!g.locked){
        round.tick?.(dt);
      }else{
        feedback+=dt;
        if(feedback>.89){
          if(marks.length===3){stop();done(marks.filter(Boolean).length);return}
          next();
        }
      }
      c.clearRect(0,0,400,236);
      counter();round.draw();
      if(g.locked&&marks.at(-1)){
        for(let j=0;j<12;j++){
          const a=j*TAU/12;
          const r=75+feedback*144;
          shine(200+Math.cos(a)*r,118+Math.sin(a)*r*.59,Math.max(0,15-feedback*16),j%2?'#fff7cc':'#ffe543');
        }
      }
      own.raf=requestAnimationFrame(frame);
    }
    frame(last);
  }
  globalThis.MigaMinis={start,stop};
})();

