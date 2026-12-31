// Módulos del salón. El origen de cada pieza es el centro de su baldosa.
// Los giros 0, 1, 2 y 3 apuntan a +v, +u, -v y -u, respectivamente.
(() => {
  'use strict';
  const ink = '#693f31', gold = '#ffcf75', cream = '#fff5d8', wood = '#d8894d';
  const themes = [
    ['#569987','#34796b','#226052','#fae6bd','#e76447','#fff5d9','#b8533c'],
    ['#e67a76','#c8565e','#9c4755','#ffe9de','#e57b92','#fff4ee','#b45172'],
    ['#7d99c9','#5574af','#3d5785','#eae9fe','#9282cb','#feffff','#5e56a0'],
    ['#eda058','#ce6938','#9a522d','#fff1bb','#f19631','#fff5cf','#ac5521']
  ];
  const paths = new Map(), pens = new WeakMap();
  function makePen(c) {
    let palette, style, cloth, rotation, rear, time;
    const slope = 30 / 63;
    function paint(fill, border, width = 2) {
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (border) { c.lineWidth = width; c.strokeStyle = border; c.stroke(); }
    }
    function rect(x,y,w,h,f,b,l=2,r=0) {
      c.beginPath(); c.roundRect(x,y,w,h,r); paint(f,b,l);
    }
    function oval(x,y,rx,ry,f,b,l=2,a=0) {
      c.beginPath(); c.ellipse(x,y,rx,ry,a,0,Math.PI*2); paint(f,b,l);
    }
    function line(x,y,u,v,b,l=2) {
      c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); paint(null,b,l);
    }
    function shape(d,f,b,l=2) {
      if (!paths.has(d)) paths.set(d,new Path2D(d));
      const p=paths.get(d);
      if (f) { c.fillStyle=f; c.fill(p); }
      if (b) { c.strokeStyle=b; c.lineWidth=l; c.stroke(p); }
    }
    function at(x,y,fn,sx=1,sy=sx) {
      c.save(); c.translate(x,y); c.scale(sx,sy); fn(); c.restore();
    }
    function shadow(x,y,w,h,alpha=.3) {
      at(x,y,()=>{
        const g=c.createRadialGradient(0,0,.08,0,0,1);
        g.addColorStop(0,'#53261a');g.addColorStop(.57,'#53261a99');g.addColorStop(1,'#53261a00');
        c.globalAlpha*=alpha;
        oval(0,0,1,1,g);
      },w,h);
    }
    function paw(x,y,s,f) {
      at(x,y,()=>{
        shape('M-9 4Q-4 -4 0 -4Q5 -4 10 5Q13 13 3 10Q0 9 -4 10Q-14 13 -9 4Z',f);
        for (let i=0; i<4; i++) oval((i-1.5)*7.4,Math.abs(1.5-i)*6-12,3,4.3,f,null,0,(i-1.5)*.36);
      },s);
    }
    function seatBack() {
      // El respaldo sigue la línea de la baldosa, con una ligera curva hacia afuera.
      c.save();
      c.translate(rear?14:-14,rear?7:-7);
      c.transform(1,-.27,0,1,0,0);
      const [mint,dark,,pale,red,,wine]=palette;
      for (const x of [-23,23]) {
        line(x,-24,x,-52,ink,7);
        line(x,-24,x,-52,style===2?'#a86444':wood,3.5);
      }
      if (style===0) {
        rect(-29,-63,58,34,wine,ink,2.3,11);
        rect(-28,-63,56,29,red,ink,2.1,10);
        shape('M-22 -53 Q-21 -58 -15 -58 H14',null,'#fff6c67d',2.7);
        for (const x of [-10,10]) oval(x,-46,2,2,wine);
      } else if (style===1) {
        rect(-28,-59,56,28,'#d2904b',ink,2.2,6);
        rect(-27,-60,54,24,'#f2bd7b',ink,2,5);
        for (let j=0; j<3; j++) {
          rect(-20,-54+j*6,40,3.2,'#bc754b',ink,1,1.6);
          line(-17,-50+j*6,16,-50+j*6,'#ffda95',1.35);
        }
      } else {
        shape('M-23 -24L-29 -53Q-32 -67 -21 -67Q-13 -78 -4 -73L0 -70Q11 -81 22 -68Q32 -66 28 -51L23 -24Z','#a4633f',ink,2.4);
        shape('M-18 -29L-23 -54Q-24 -64 -14 -63Q-12 -71 0 -66Q13 -73 16 -63Q26 -63 23 -54L18 -29Z',dark,ink,1.8);
        shape('M-19 -51 Q-19 -61 -10 -59 Q-6 -65 0 -61 Q6 -65 10 -59 Q19 -61 19 -51',null,gold,2);
        paw(0,-46,.8,pale);
      }
      c.restore();
    }
    function seat() {
      shadow(4,3,46,21);
      const [mint,dark,,,red]=palette;
      for (const [x,y] of [[0,-11],[-26,0],[26,0],[0,11]]) {
        const width=style===1?5.2:7;
        line(x,y-23,x*1.1,y+1,ink,width);
        line(x,y-22,x*1.1,y,style===1?'#698582':wood,width-3.5);
        if(style===2)oval(x*1.1,y-1,2.3,2,gold);
      }
      if(!rear)seatBack();
      if(style===1) {
        shape('M-36 -26L0 -41L36 -26V-19L0 -5L-36 -19Z','#b47446',ink,2);
        shape('M-34 -28L-5 -42Q0 -44 5 -42L34 -28Q39 -25 34 -22L5 -8Q0 -6 -5 -8L-34 -22Q-39 -25 -34 -28Z',mint,ink,2.2);
        shape('M-26 -25L0 -37L26 -25L0 -13Z',null,'#ffffff80',1.5);
      } else {
        oval(0,-20,32,14,style===2?'#984c34':'#c97844',ink,2.3);
        oval(0,-25,32,14,style===2?dark:red,ink,2.2);
        oval(0,-25,27,10,null,style===2?gold:'#ffe3bf93',1.5);
      }
      if(rear)seatBack();
    }
    function vase() {
      oval(0,0,10,4,'#92452442');
      if(style===1) {
        for(let j=-2;j<=2;j++){
          const a=j*.48;
          oval(Math.sin(a)*8,-12-Math.cos(a)*10,3.7,9,j%2?'#96bd59':'#5d9d68','#456e48',1.3,a);
        }
        shape('M-8 -13L8 -13L6 -1Q0 2 -6 -1Z','#ef9e72',ink,1.6);
        rect(-9,-15,18,5,cream,ink,1.5,2);
      } else if(style===2){
        for(const d of [-1,1]){
          const x=d*5,y=-21+d*3;
          line(0,-3,x,y,'#567442',2);
          oval(x,y,5.4,5.5,palette[4],ink,1.4);
          oval(x+1,y-1,2.3,2.3,palette[6]);
          line(x-3,y-2,x,y-4,'#fff6d9',1.6);
        }
        shape('M-4 -14L4 -14V-10Q12 -5 6 0Q0 3 -6 0Q-12 -5 -4 -10Z','#dea443',ink,1.7);
        line(-4,-6,-3,-3,cream,2);
      } else {
        line(0,-5,2,-23,'#648544',2.2);
        oval(-3,-17,5,2.7,'#81ae55','#567342',1.2,.5);
        for(let j=0;j<5;j++){
          const a=j*Math.PI*.4;
          oval(2+Math.cos(a)*3.6,-24+Math.sin(a)*3.6,3.2,3.1,'#ffffff','#ae7944',.72);
        }
        oval(2,-24,2.3,2.3,'#ffc033');
        shape('M-5 -13L5 -13Q3 -10 7 -6Q9 1 0 2Q-9 1 -7 -6Q-3 -10 -5 -13Z',palette[0],ink,1.7);
        line(-3,-5,-2,-3,cream,1.7);
      }
    }
    // Dejar el trazado del mantel activo para poder recortar los estampados.
    function placeMat(radius,fill,edge,width) {
      if(style!==1)oval(0,0,radius,radius*slope,fill,edge,width);
      else{
        c.save();c.scale(1,slope);c.rotate(Math.PI/4);
        const s=radius*Math.SQRT2;
        rect(-s/2,-s/2,s,s,fill,edge,width*1.4,8);
        c.restore();
      }
    }
    function table(dish){
      shadow(4,3,69,30,.27);
      if(style===1) {
        for(const [x,y] of [[0,-19],[-39,0],[39,0],[0,19]]){
          line(x,y-43,x*1.08,y,ink,8);
          line(x,y-43,x*1.08,y,'#7b9385',4);
        }
        shape('M-58 -51L0 -23L58 -51V-42L0 -14L-58 -42Z','#b5723f',ink,2.4);
      } else {
        oval(0,0,27,11,'#99563e',ink,2.3);
        oval(0,-4,25,9,'#d4844a',ink,2);
        if(style===0){
          rect(-9,-44,18,40,'#bd683d',ink,2,6);
          line(-5,-27,-5,-9,'#de9659',2.4);
        } else {
          shape('M-15 -5Q-17 -8 -10 -11Q-4 -15 -10 -23Q-17 -32 -8 -42H8Q17 -32 10 -23Q5 -15 10 -11Q17 -8 15 -5Q0 1 -15 -5Z','#995a44',ink,2.1);
          oval(0,-12,10,3,gold,ink,1.4);
        }
        oval(0,-40,58,27,style===2?'#a25b3c':'#b66940',ink,2.4);
        rect(-58,-50,116,11,'#ca7d46');
        for(const x of [-58,58])line(x,-40,x,-50,ink,2.4);
        if(style===2) {
          for(let j=0;j<9;j++){
            const a=(j+.5)*Math.PI/9;
            oval(Math.cos(a)*51,-40+Math.sin(a)*22,10,6,palette[5],ink,1.5);
          }
        }
      }
      at(0,-50,()=>{
        placeMat(style===1?63:59,style===2?palette[0]:'#ffdc98',ink,2.3);
        placeMat(54,cloth===2?'#d89255':palette[5],style===2?gold:'#be794b',1.7);
        if(cloth){
          c.save();c.clip();c.scale(1,slope);c.rotate(Math.PI/4);
          for(let i=-3;i<=3;i++){
            if(cloth===1){
              rect(i*17,-64,8,128,palette[4]+'64');
              rect(-64,i*17,128,8,palette[4]+'64');
            } else {
              line(i*17,-64,i*17,64,'#a75c39',1.5);
              line(i*17+3,-64,i*17+3,64,'#efac6d',2.6);
            }
          }
          c.restore();
        } else placeMat(48,null,style===2?'#d7953e':palette[4],1.2);
        const dir=rear?-1:1;
        at(dir*(style===1?26:37),rear?4:-5,vase);
        const x=-dir*(style===1?5:7);
        if(dish!=null)globalThis.drawDish(c,dish,x,-3,style===1?57:65,time);
        else at(x,-3,()=>{
          oval(0,3,21,10,'#96522d23');
          oval(0,0,19,8.8,'#fffcf0','#a76d47',1.65);
          oval(0,0,13,5.4,'#f7ecd2',palette[0],1.25);
          for(const side of [-1,1]){
            line(23*side,-6,23*side,8,'#887664',2.8);
            line(23*side,-5,23*side,-2,'#fff9ee',1.4);
          }
        });
      });
    }

    function diamond(y,w,fill,border,l=2) {
      c.beginPath();
      c.moveTo(0,y-w*slope);c.lineTo(w,y);c.lineTo(0,y+w*slope);c.lineTo(-w,y);
      c.closePath();paint(fill,border,l);
    }
    function slab(y,w,h,top,left,right,border=ink,l=2) {
      for (const side of [-1,1]){
        c.beginPath();c.moveTo(0,y+w*slope);c.lineTo(side*w,y);
        c.lineTo(side*w,y-h);c.lineTo(0,y-h+w*slope);
        c.closePath();paint(side<0?left:right,border,l);
      }
      diamond(y-h,w,top,border,l);
    }
    function face(side,draw){
      c.save();c.transform(side,-slope,0,1,0,60*slope);draw();c.restore();
    }
    function counter(){
      const [mint,dark,deep]=palette;
      slab(0,60,48,'#da9d50',dark,mint);
      face(-1,()=>{
        rect(0,-6,60,6,'#995733',ink,1.8);
        for(let x=8;x<60;x+=11)line(x,-42,x,-9,deep,1.3);
      });
      face(1,()=>{
        rect(0,-6,60,6,'#b86b40',ink,1.8);
        if(!rear){
          rect(4,-42,52,32,null,deep,1.8,4);
          for(let x=11;x<60;x+=12)line(x,-40,x,-12,dark,1);
          paw(30,-26,.79,'#ffdd8f');
        } else {
          for(let j=0;j<2;j++){
            rect(3,-42+j*18,54,16,mint,deep,1.7,2);
            rect(20,-38+j*18,20,5,gold,ink,1.5,2.5);
          }
        }
      });
      slab(-46,63,9,'#f5bc78','#a6623d','#d98c4c',ink,2.25);
      line(2,-27,60,-54,'#ffebb5',2.4);
      for(const i of [-1,0,1])line(29+10*i,-69+i*5,-29+10*i,-41+i*5,'#bd6b3e62',1.7);
      line(-47,-51,-29,-60,'#fff1b866',2.3);
    }
    function steam(x,y){
      for(let j=0;j<3;j++){
        const t=(time*.76+j/3)%1;
        at(x+Math.sin(t*6+j)*5+j*5-5,y-22*t,()=>{
          c.globalAlpha*=.83*Math.sin(Math.PI*t);
          shape('M0 2Q7 -3 1 -8Q-5 -12 0 -17',null,'#fffcef',3.1);
        },.61+t*.46);
      }
    }
    function hob(){
      slab(0,60,48,'#bc7651','#b56f48','#fff2d7');
      face(-1,()=>{
        rect(3,-44,54,37,'#c8825f','#925232',1.6,2);
        for(let x=9;x<55;x+=7)line(x,-36,x,-26,'#7c432f',2.5);
        line(5,-4,55,-4,ink,2);
      });
      face(1,()=>{
        if(rear){
          rect(4,-44,52,39,'#d88b67',ink,1.6,3);
          for(let i=0;i<4;i++)line(13,-37+i*6,48,-37+i*6,'#824e35',2.6);
        }else{
          for(let j=0;j<4;j++){
            oval(10+j*13,-40,4.2,4.2,j===1?gold:'#e86745',ink,1.6);
            line(10+j*13,-40,10+j*13,-42,cream,1.3);
          }
          rect(6,-31,48,25,'#805046',ink,2,4);
          rect(11,-26,38,15,'#503644','#e6a25c',1.4,3);
          for(let i=0;i<3;i++)oval(20+i*10,-15,4,2.8,'#eb9445');
          rect(9,-33,42,5,'#f4bd76',ink,1.5,2.5);
        }
      });
      slab(-47,63,7,'#ffe9bd','#d2874e','#f5b875');
      for(const s of [-1,1]){
        const x=s*20;
        oval(x,-55,20,11,'#735045',ink,2.2);
        oval(x,-55,16,8,'#51363c','#f1943f',2.5);
      }
      at(rear?19:-19,-55,()=>{
        rect(-17,-17,34,20,palette[0],ink,2.2,[3,3,9,9]);
        line(-22,-13,-16,-13,ink,4);
        line(22,-13,16,-13,ink,4);
        oval(0,-17,18,7,palette[1],ink,2);
        oval(0,-19,14,6,palette[0],ink,1.5);
        oval(0,-25+Math.sin(time*7)*.6,5,4,gold,ink,1.6);
        line(-12,-12,-11,-5,'#ffffff83',2.4);
      });
      at(rear?-18:18,-52,()=>{
        rect(-20,-22,40,25,'#ed6544',ink,2.4,[4,4,10,10]);
        line(-25,-16,-19,-16,ink,5);
        line(25,-16,19,-16,ink,5);
        oval(0,-22,20,8,'#ffba50',ink,2.2);
        for(let i=-2;i<=2;i++){
          const dy=Math.sin(i*3+time*4)*2;
          oval(i*6,-21+dy,3.1,2.3,i%2?'#709a41':'#ef6f30',null,0,i*.45);
        }
        line(-14,-15,-13,-9,'#ffc391',2.4);
        steam(0,-28);
      });
    }
    function till(){
      shadow(0,-52,39,15);
      at(0,-54,()=>{
        rect(-25,-16,52,24,'#af563e',ink,2,5);
        rect(-31,-21,54,24,'#ee9262',ink,2,5);
        rect(-25,-43,42,25,palette[0],ink,2.2,5);
        if(rear){
          rect(-20,-37,32,13,palette[1],ink,1.6,4);
          paw(-4,-30,.47,gold);
          rect(-26,-12,44,9,'#d47549',ink,1.8,3);
          line(-9,-8,2,-8,ink,2);
        }else{
          rect(-21,-39,34,16,'#30493e',ink,2,3);
          // Tres dígitos pintados, independientes de las fuentes y del espejo.
          at(-4,-31,()=>{
            for(const x of [-10,0,10]){
              rect(x-3,-4,6,8,null,'#ffe7aa',1.8,2);
            }
          });
          shape('M17 -17V-40L21 -38L24 -40L28 -38V-17Z',cream,ink,1.5);
          line(21,-32,25,-32,'#c79c70',1.4);
          line(21,-28,25,-28,'#c79c70',1.4);
          for(let j=0;j<4;j++)rect(-25+j*11,-14,8,9,j===3?gold:cream,ink,1.5,2);
        }
      });
    }
    function cups(x,y){
      oval(x+10,y-7,4.4,4,cream,ink,1.6);
      rect(x-9,y-12,18,13,cream,ink,1.6,[1,1,5,5]);
      line(x-7,y-7,x+8,y-7,palette[0],2);
      oval(x,y-12,9,2.5,'#b67b50',ink,1.5);
    }
    function coffee(){
      shadow(0,-52,41,17);
      at(0,-54,()=>{
        rect(-31,-48,66,56,'#b44938',ink,2.3,9);
        rect(-33,-51,61,55,'#ec7050',ink,2.3,9);
        line(-24,-45,17,-45,'#ffb486',2.7);
        if(rear){
          rect(-24,-38,43,32,'#d65a3f',ink,1.7,5);
          for(let j=0;j<4;j++)line(-16,-31+6*j,11,-31+6*j,'#933f2d',2.6);
        }else{
          rect(-29,-29,53,27,'#574438',ink,2.1,5);
          rect(-33,-3,60,8,'#bdc7b2',ink,2,4);
          for(const x of [-15,9]){
            oval(x,-36,4.2,4.2,gold,ink,1.6);
            line(x,-28,x,-19,'#bfbdac',5);
            cups(x,-4);
          }
        }
        for (const x of [-15,9])cups(x,-51);
      });
    }
    function dishes(){
      shadow(0,-54,47,15);
      at(0,-54,()=>{
        for (let i=0;i<4;i++){
          oval(-12,2-i*3,21,9,'#fff8de',ink,1.45);
        }
        oval(-12,-8,15,6,cream,palette[0],1.35);
        cups(17,-6);
        cups(17,-17);
        cups(16,8);
      },rear?-1:1,1);
    }
    function bread(){
      shadow(0,-54,42,16);
      at(0,-58,()=>{
        oval(0,-6,29,12,'#91532f',ink,2.1);
        for(let i=-1;i<=1;i++){
          c.save();c.translate(i*9,-4);c.rotate(i*.39);
          const h=i===0?49:42;
          rect(-7,-h,14,h,'#efad46',ink,1.8,7);
          for(let j=0;j<3;j++){
            line(-4,-h+13+j*8,3,-h+10+j*8,'#bd6834',2.8);
            line(-3,-h+14+j*8,4,-h+11+j*8,'#ffdf85',1.4);
          }
          c.restore();
        }
        shape('M-28 -6Q0 10 28 -6L22 8Q18 19 -17 14Q-25 12 -28 -6Z','#e49145',ink,2.1);
        for (let j=-2;j<=2;j++)line(j*10,3-j*j,j*9,12-j*j,'#aa5d37',1.7);
        shape('M-25 1Q0 11 25 1M-22 6Q0 16 22 6',null,'#ffce6e',2);
        shape('M-28 -8Q0 6 28 -8L26 -3Q0 10 -26 -3Z',gold,ink,1.7);
        shape('M-17 -3L-4 0L-13 10Z',palette[4],ink,1);
      },rear?-1:1,1);
    }
    function pastry(){
      shadow(0,-53,54,20);
      at(0,-55,()=>{
        slab(0,52,6,'#ffedc4','#d88748','#b46b40',ink,1.8);
        line(0,-31,0,-60,ink,2);
        globalThis.drawDish(c,rear?1:0,-14,-12,46);
        globalThis.drawDish(c,rear?0:1,14,-5,44);
        slab(-6,52,30,'#e5fffe47','#c2edf63f','#b9e9e959','#745340',1.8);
        for(let i=0;i<2;i++)line(26+i*6,-15,11+i*6,10,'#ffffffb3',3.2);
        line(-40,-32,-15,-43,'#ffffffac',2.4);
        if(rear)line(-23,4,-23,-25,ink,2);
      });
    }
    return (kind,x,y,opt)=>{
      palette=themes[opt.theme]||themes[0];
      style=opt.style||0;cloth=opt.cloth||0;
      time=opt.time||0;rotation=(opt.rotation||0)&3;rear=rotation>=2;
      c.save();c.translate(x,y);c.lineJoin=c.lineCap='round';
      if(rotation%2)c.scale(-1,1);
      if(kind==='table')table(opt.dish);
      else if(kind==='chair')seat();
      else if(kind==='backrest'){if(rear)seatBack();}
      else if(['hob','counter','till','pastry','coffee'].includes(kind)){
        shadow(3,6,75,35);
        if(kind==='hob')hob();
        else {
          counter();
          if(kind==='till')till();
          if(kind==='coffee')coffee();
          if(kind==='pastry')pastry();
          if(kind==='counter'&&style===1)dishes();
          if(kind==='counter'&&style===2)bread();
        }
      }
      c.restore();
    };
  }
  function draw(ctx,kind,x,y,opt={}){
    if(!pens.has(ctx))pens.set(ctx,makePen(ctx));
    pens.get(ctx)(kind,x,y,opt);
  }
  globalThis.MigaFurniture={draw};
})();

