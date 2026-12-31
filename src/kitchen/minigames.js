// Cocina de Miga. Cada receta instala un reto con tres rondas y un único resultado.
// Dibujamos sobre una mesada de 400 × 236, independiente de la escala de pantalla.
(() => {
  'use strict';
  const PI=Math.PI, TAU=2*PI;
  const ink='#613927', cream='#fff9e6', teal='#41917c', mint='#abdb9d',
    gold='#ffc43f', shadow='#6f37232e', paper='#fdf0d0';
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
  // Dibujos hechos con la estética del árbol. Están en assets/sprites/minijuegos.
  function picture(name,x,y,a,h){
    const img=globalThis.MigaSprites?.prop(name);
    if(!img)return;
    c.imageSmoothingQuality='high';c.drawImage(img,x,y,a,h);
  }
  // Lugar de cada pieza respecto de su centro: x, y, ancho y alto.
  const pieces={
    'plato':[-108.5,-48.1,217,100],'platito':[-56.2,-30.3,112,63.5],
    'tostado-pan':[-68.6,-34.3,137,75.5],'tostado-tapa':[-68.6,-34.3,137,75.5],
    'tostado-queso':[-50.9,-25.5,104.8,56.4],'tostado-jamon':[-51.6,-20.7,103.2,41.6],'tostado-tomate':[-49.6,-23.8,99.2,47.6],
    'cafe-taza':[113.4,25.8,196,179.5],'cafe-jarrita':[-54.5,-33.3,113,71.5],'cafe-plato':[-129,-37.4,258,79.5],
    'plato-grande':[-182.5,-78,365,161],'plato-bajo':[-167.5,-47.6,335,102],
    'flan':[99.3,61.7,186,125.5],'flan-cuchara':[-41.6,-19.9,120,40],
    'empanada':[32.9,24.9,331,160],'noquis-noqui':[-39.5,-26,79,52],
    'noquis-olla':[5.5,9.8,389,194.5],'milanesa-bandeja':[22.5,5.1,355,190],
    'milanesa-cruda':[41.1,21.1,316,155.5],'milanesa-lista':[41.3,21.1,316,155.5],
    'torta':[59.6,83,282,132],'torta-frutilla':[-21.6,-25.8,43.1,46.5]
  };
  const piece=name=>picture(name,...pieces[name]);
  const flat=(name,x,y,a=1,h=1)=>at(x,y,()=>{c.scale(a,h);piece(name)});
  function scene(name){
    c.save();c.beginPath();c.roundRect(1.6,1.6,396.8,232.8,20);c.clip();
    picture(name,0,0,400,236);c.restore();
    rect(1.6,1.6,396.8,232.8,20,null,ink,3.2);
  }
  // Ensancha un dibujo sin deformar sus puntas, que miden end cada una.
  function stretch(name,x,y,a,h,end){
    const img=globalThis.MigaSprites?.prop(name);
    if(!img)return;
    const W=img.naturalWidth,H=img.naturalHeight,left=x-a/2,top=y-h/2,inner=a-end*2;
    c.imageSmoothingQuality='high';
    if(inner>0)c.drawImage(img,W/2-1,0,2,H,left+end-.5,top,inner+1,h);
    c.drawImage(img,0,0,W/2,H,left,top,end,h);
    c.drawImage(img,W/2,0,W/2,H,left+a-end,top,end,h);
  }
  function clock(left){
    rect(36,208,328,16,8,'#7a4a2c',ink,2.6);
    if(left>.02)rect(38,210,324*left,12,6,left<.2?'#ee7352':'#8fce8a',null);
    if(left>.05)line(43,213.5,33+324*left,213.5,'#ffffff66',2);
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
        // El palo viene acostado, con la luz arriba. Al pararlo, la luz queda a la izquierda.
        at(0,0,()=>picture('medialunas-palo',-105,-23,210,46),-PI/2);
        c.save();c.beginPath();c.roundRect(-18.5,-72,37,144,12);c.clip();
        // Las vetas recorren el cilindro según la distancia rodada y se afinan en los bordes.
        const angle=(shown-64)/20;
        for(let i=0;i<7;i++){
          const a=angle+i*TAU/7,face=Math.cos(a);
          if(face<=.08)continue;
          const X=Math.sin(a)*18,y=-60+i*37%50,h=46+i*23%42;
          line(X,y,X,Math.min(60,y+h),'#b4692f',2.4*face);
          if(i%3===0)oval(X,y+h*.55,3.4*face,6.5,'#c9803f','#a65f2b',1.8*face);
        }
        c.restore();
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
        // Mesada, repasador y tabla con harina.
        scene('medialunas-mesada');
        animate();
        const width=72+(shown-64)*.8,cx=60+width/2;
        // La masa cede un poco al apretar y hace una onda junto al palo.
        const tall=55+press*2-(calm?0:cap(Math.abs(speed)/150,0,3));
        // Los bordes redondos conservan su forma. Solo se estira el centro.
        const end=Math.min(width/2,tall);
        rect(cx-width/2,119-tall,width,tall*2,end,shadow,null);
        stretch('medialunas-masa',cx,114,width,tall*2,end);
        c.save();c.beginPath();c.roundRect(cx-width/2+3,117-tall,width-6,tall*2-6,end-3);c.clip();
        const wave=cap(speed/26,-9,9);
        if(Math.abs(wave)>.6)oval(shown+Math.sign(wave)*20,114,Math.abs(wave)+3,tall*.82,'#fff0b899',null);
        c.restore();
        if(width>95)catFace(58+width*.46,115,.86);
        // Franja donde hay que soltar.
        rect(goal-radius,24,radius*2,179,11,'#7cc98a80','#2f6b4f',3.4);
        rect(goal-radius+4.5,28.5,radius*2-9,170,7,null,'#e9f7c9cc',2);
        c.setLineDash([5,7]);line(goal,38,goal,190,cream,3);c.setLineDash([]);
        pin();
        for(const f of puffs){
          c.globalAlpha=Math.max(0,1-f.t/.55);dot(f.x,f.y,f.r*(1+f.t*1.8),'#fffdf0');
        }
        c.globalAlpha=1;
      }
    };
  }
  const toppings=['tostado-queso','tostado-jamon','tostado-tomate'];
  const topping=(i,x,y,s=1)=>at(x,y,()=>piece(toppings[i]),0,s);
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
      [[-34,12,9],[-14,21,15],[17,22,11],[37,12,13]].forEach(([X,Y,long],i)=>{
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
        scene('mesada');
        oval(204,128,110,46,shadow,null);at(202,117,()=>piece('plato'));
        squash(200,113+push(.4)-hop,jolt(top)*.02,0,()=>piece('tostado-pan'));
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
            shut>0?jolt(shut)*.1:0,calm?0:.09*(1-fall),()=>piece('tostado-tapa'));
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
          squash(X,196,press,0,()=>{oval(1,7,55,27,shadow,null);piece('platito')});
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
        scene('mesada');
        oval(203,200,130,35,shadow,null);at(201,191,()=>piece('cafe-plato'));
        // El interior de la taza, por dentro de su contorno.
        const cup='M119 43H267L254.3 176Q252 200.4 193 200.4Q134 200.4 131.8 176Z';
        piece('cafe-taza');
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
        // Sombra y brillo de la taza, también sobre el café.
        {c.save();c.beginPath();c.rect(116,top+8,157,184);c.clip();
          shape('M250 40L238 160Q232 188 206 201H262L272 40Z','#5a2e1a26',null);c.restore()}
        line(134,66,142,160,'#fffad67a',6);
        c.restore();
        // El café puede tapar el borde de adelante. Se vuelve a marcar.
        oval(193,42.9,76,13.9,null,'#5a2e1a',3);
        steam();
        milk(top);
        for(const f of drops){c.globalAlpha=1-f.t/.42;dot(f.x,f.y,f.r,cream,'#d9a878',1)}
        c.globalAlpha=1;
        spill();
        // La regla a la derecha deja leer el borde del café incluso con el dedo sobre la taza.
        rect(316,36,32,161,12,shadow,null);rect(313,32,32,161,12,'#fdf0d0',ink,2.8);rect(337,36,5,153,2.5,'#efd9ab',null);
        rect(315,y(goal+radius),28,286*radius,4,mint,'#31775c',2.5);
        for(let i=0;i<=10;i++)line(343,y(i/10),i%5?336:329,y(i/10),ink,1.8);
        c.setLineDash([6,6]);line(179,y(goal),314,y(goal),teal,3);c.setLineDash([]);
        shape('M274 '+(y(level)-9)+'h39l14 9-14 9h-39Z',gold,null);
        shape('M275 '+(y(level)+3)+'h47l-9 6h-38Z','#e79a2c',null);
        shape('M274 '+(y(level)-9)+'h39l14 9-14 9h-39Z',null);
        const bob=calm||g.locked?0:(1-tip)*1.8*Math.sin(g.age*3);
        at(70+34*tip,48-6*tip+bob,()=>{
          piece('cafe-jarrita');
          catFace(2,8,.65);
        },.38*tip+(pouring&&!calm?.015*Math.sin(g.age*19):0),.83);
        if(level>.08)catFace(193,166-joy,.75);
      }
    };
  }
  const berry=(x,y,s=1)=>at(x,y,()=>piece('torta-frutilla'),0,s);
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
        scene('mesada');
        oval(196,176,150,53,shadow,null);flat('plato-grande',192,164,.81,.68);
        oval(192,163,99+Math.min(sum,12),30,'#a24e27',ink,2.6);
        oval(192,161,94+Math.min(sum,12),26,'#c4662f',null);
        piece('flan');
        if(sum){
          const r=Math.min(sum/target,1);
          const k=Math.sqrt(r);
          if(r>.8){
            // Chorrea por el frente cuando casi llega a la medida.
            shape('M123 97C121 108 121 143 132 139C141 134 134 118 152 117Q160 116 161 129Q166 145 173 128L178 112Z','#b4562a',ink,2.4);
            line(128,112,128,128,'#dc8032',3);
          }
          oval(192,91.5,70*k,24*k,'#b4562a',ink,2.4);
          if(r>.8)oval(150,104,25,8,'#b4562a',null,1,.18);
          oval(188,87,56*k,14*k,'#cf6f34',null);
          oval(170-14*(1-k),83,17*k,3.4*k,'#f0a463',null,1,-.2);
          if(r>=1)berry(225,79,.94);
        }
        catFace(201,149,.83);
        const pouring=cap((g.age-lastPour)/.32,0,1);
        at(298-40*Math.sin(pouring*PI),83-33*Math.sin(pouring*PI),()=>{
          piece('flan-cuchara');
        },-.66);
        if(pouring>.36&&pouring<.85)oval(244,72+(pouring-.36)*46,5,7,'#b4562a',ink,1.8);
        rect(35,18,172,43,14,shadow,null);rect(33,14,172,43,14,paper,ink,2.8);
        label(sum+' / '+target+' ml',119,35,24);
        for(let i=0;i<count;i++){
          dot(230+i*32,35,14,i<used?mint:paper,ink,2.6);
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
        scene('mesada');
        oval(204,152,182,77,shadow,null);flat('plato-grande',200,141);
        piece('empanada');
        catFace(200,139,1.08);
        points.forEach(([x,y],i)=>{
          const active=time>=0&&time%1<.88&&order[Math.floor(time)]===i;
          const pressed=order.slice(0,index).includes(i);
          if(active){dot(x,y,38,'#fffcbb99');shine(x-24,y-27,10);shine(x+24,y+27,9)}
          dot(x,y+4,active?31:26,shadow);
          dot(x,y,active?31:26,active?gold:pressed?mint:paper,ink,3.2);
          dot(x,y,active?26:21,null,active?'#fff6b4':'#e2bb83',2);
          label(i+1,x,y,25);
        });
        for(let j=0;j<order.length;j++){
          const x=200+(j-(order.length-1)/2)*29;
          dot(x,198,10,!g.locked&&time>=j&&time<j+1?gold:j<index?mint:paper,ink,2.6);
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
        scene('mesada');
        oval(206,126,160,84,shadow,null);piece('noquis-olla');
        for(let i=0;i<21;i++){
          const a=2.4*i,r=Math.sqrt((i+1)/21);
          dot(200+127*r*Math.cos(a),109+60*r*Math.sin(a),6+(playing?3:1)*Math.sin(i+g.age*5),'#d9f8de66','#ebfbe6',1.8);
        }
        nums.forEach(v=>{
          const i=lanes.indexOf(v);
          const [x,y]=point(i);
          at(x,y,()=>{
            oval(2,7,35,25,'#3a938ca6',null);
            piece('noquis-noqui');
            dot(0,0,14.5,paper,ink,2.4);label(v,0,1,21);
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
        scene('mesada');
        rect(20,24,370,182,44,shadow,null);flat('milanesa-bandeja',-14,-3,1.07,1.06);
        const cut='M48 105C76 43 150 34 219 25Q342 16 353 92C366 172 236 140 178 157Q81 196 51 142Q40 126 48 105Z';
        piece('milanesa-cruda');
        // Donde ya pasó el dedo se descubre la misma pieza, empanada.
        if(covered.size===zones.length)piece('milanesa-lista');
        else if(covered.size){
          c.save();c.beginPath();
          for(const i of covered){const [x,y]=zones[i];c.moveTo(x+50,y);c.arc(x,y,50,0,TAU)}
          c.clip();piece('milanesa-lista');c.restore();
          c.save();c.clip(new Path2D(cut));
          for(const i of covered)for(let j=0;j<16;j++){
            const a=j*TAU/16+i,r=47+(j*7+i*3)%9;
            oval(zones[i][0]+r*Math.cos(a),zones[i][1]+r*Math.sin(a),2.4+j%3*.8,2.2,['#ffe7ae','#e0a143','#b9712f'][j%3],null,0,a);
          }
          c.restore();
        }
        zones.forEach(([x,y],i)=>{
          if(covered.has(i))return;
          dot(x+1,y+3,17,shadow);dot(x,y,17,paper,ink,2.6);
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
        scene('mesada');
        oval(204,198,166,34,shadow,null);flat('plato-bajo',200,188,1,.82);piece('torta');
        slots.forEach((X,i)=>{
          const previous=[1,0,2].indexOf(i),placed=previous<n&&g.marks[previous];
          if(X===atX){
            oval(X,116,radius+2,17,mint,'#277256',3.4);
            oval(X,116,radius-4,12,null,cream,2);
          }else oval(X,116,26,11,paper,'#c88960',2);
          if(placed){oval(X,115,17,5,shadow,null);berry(X,98,1.1)}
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
      round.draw();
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

