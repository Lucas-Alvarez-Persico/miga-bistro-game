// Adaptador de arte. Los CSV deciden si se pinta una ilustración nativa o un archivo.
(()=>{
'use strict';
const {images,dishes,guests}=MigaContent;
const bitmaps=new Map(Object.entries(images).map(([path,url])=>{
  const img=new Image();
  // El jardín se pinta una sola vez. Hay que repetirlo cuando llega la imagen.
  img.onload=()=>globalThis.MigaArt?.refresh();
  img.src=url;return [path,img];
}));
const ready=Promise.all([...bitmaps.values()].map(img=>img.complete||new Promise(done=>{
  img.addEventListener('load',done);img.addEventListener('error',done);
})));
function stamp(c,path,x,y,w,h,base,flip){
  const img=bitmaps.get(path);
  if(!img?.naturalWidth)return false;
  const scale=Math.min(w/img.naturalWidth,h/img.naturalHeight);
  const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);
  c.imageSmoothingQuality='high';c.drawImage(img,-dw/2,-base*dh,dw,dh);c.restore();return true;
}
const drawCat=window.drawCat,drawDish=window.drawDish;
window.drawCat=(c,x,y,opt)=>{
  if(opt.role!=='guest')return drawCat(c,x,y,opt);
  const path=guests[opt.variant]?.sprite||'builtin:0',w=90*(opt.scale||1);
  const dy=opt.action==='walk'?Math.sin(opt.time*14)*2:0;
  if(stamp(c,path,x,y+dy,w,w,1,opt.facing===-1))return;
  drawCat(c,x,y,{...opt,variant:Number(path.slice(8))||0});
};
window.drawDish=(c,id,x,y,size,t)=>{
  const path=dishes[id]?.sprite||'builtin:0';
  if(!stamp(c,path,x,y,size,size,.5))return drawDish(c,Number(path.slice(8))||0,x,y,size,t);
  c.save();c.translate(x,y);c.scale(size/100,size/100);window.drawSteam(c,id,t);c.restore();
};
// Vistas de un mueble. Junto a silla.png pueden estar silla-atras.png, con la
// espalda, silla-1.png y silla-2.png, con sus estilos, y silla-1-atras.png.
const views=new Map();
function view(path,style,part=''){
  const key=path+'|'+style+part;
  if(!views.has(key)){
    const dot=path.lastIndexOf('.'),stem=path.slice(0,dot),end=part+path.slice(dot);
    views.set(key,[stem+'-'+style+end,stem+end].find(name=>bitmaps.has(name)));
  }
  return views.get(key);
}
// El tapizado se genera en verde azulado y toma el color de cada ambiente.
// Los números son la posición del color en la paleta, según el estilo.
const dyes={chair:[4,0,1],vase:[0,0,4]};
const dyed=new Map();
// mid es la luz del verde que se convierte en el color pedido, sin aclarar ni oscurecer.
function dye(path,color,mid=163){
  const id=path+color,img=bitmaps.get(path);
  if(dyed.has(id)||!img?.naturalWidth)return dyed.get(id);
  const copy=document.createElement('canvas');
  copy.width=img.naturalWidth;copy.height=img.naturalHeight;
  const p=copy.getContext('2d',{willReadFrequently:true});p.drawImage(img,0,0);
  const pixels=p.getImageData(0,0,copy.width,copy.height),d=pixels.data;
  const tone=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
  for(let i=0;i<d.length;i+=4){
    const r=d[i],g=d[i+1],b=d[i+2],span=g-Math.min(r,b);
    // Entra solo el verde azulado: las hojas tienen menos azul y la madera, más rojo.
    if(!d[i+3]||g<r+8||g<b||b<r-4||span<8)continue;
    const light=(r*.3+g*.59+b*.11)/mid;
    for(let k=0;k<3;k++)d[i+k]=light<1?tone[k]*light:tone[k]+(255-tone[k])*Math.min(1,(light-1)*1.8);
  }
  p.putImageData(pixels,0,0);dyed.set(id,copy);
  return copy;
}
function furniture(c,path,x,y,flip,color,h){
  const img=color?dye(path,color):bitmaps.get(path);
  if(!img)return;
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);
  // Dos píxeles de la imagen por unidad del juego. La base va a 5/6 del alto.
  h??=img.height/2;const w=h*img.width/img.height;
  c.imageSmoothingQuality='high';c.drawImage(img,-w/2,-h*5/6,w,h);c.restore();
}
function drawViews(c,p,path,x,y,r,opt){
  const style=opt.style??p.s??0,palette=MigaFurniture.themes[opt.theme||0];
  const back=view(path,style,'-atras'),vase=view(path,style,'-florero');
  if(p.k==='table'&&vase){
    MigaDecor.ground(c,p.k,x,y,60);
    furniture(c,view(path,style),x,y);
    MigaFurniture.draw(c,'table',x,y,{...opt,style,rotation:0,sprite:{
      vase:()=>furniture(c,vase,0,0,false,palette[dyes.vase[style]],48)}});
    return true;
  }
  if(!back)return false;
  MigaDecor.ground(c,p.k,x,y,p.k==='chair'?40:66);
  furniture(c,r>=2?back:view(path,style),x,y,r%2,palette[dyes[p.k]?.[style]??0]);
  return true;
}
// El respaldo va delante del cliente que se sienta de espaldas.
function backrest(c,x,y,opt){
  const path=MigaInventory.items.get('chair').sprite,r=opt.rotation;
  if(path.startsWith('builtin:'))return MigaFurniture.draw(c,'backrest',x,y,opt);
  const back=r>=2&&view(path,opt.style,'-atras');
  if(!back)return;
  c.save();c.translate(x,y);if(r%2)c.scale(-1,1);
  // Deja afuera el asiento: el respaldo entero y los dos parantes hasta el asiento.
  c.beginPath();
  c.moveTo(-9,-100);c.lineTo(44,-100);c.lineTo(44,-22);c.lineTo(30,-14);c.lineTo(30,-34);
  c.lineTo(4,-20);c.lineTo(4,-2);c.lineTo(-9,-8);c.closePath();c.clip();
  furniture(c,back,0,0,false,MigaFurniture.themes[opt.theme||0][dyes.chair[opt.style||0]]);
  c.restore();
}
// El gatito dormido respira: de la fila 200 para arriba, la imagen se estira apenas.
function breathe(c,path,x,y,flip,time){
  const img=bitmaps.get(path);
  if(!img?.naturalWidth)return false;
  const cut=200,w=img.naturalWidth,rest=img.naturalHeight-cut,tall=cut*(1+.012*Math.sin(time*2));
  c.save();c.translate(x,y);c.scale(flip?-.5:.5,.5);c.imageSmoothingQuality='high';
  c.drawImage(img,0,cut-1,w,rest+1,-w/2,cut-241,w,rest+1);
  c.drawImage(img,0,0,w,cut,-w/2,cut-240-tall,w,tall);c.restore();
  MigaDecor.animate(c,'cama',x,y,flip,time);return true;
}
// Una parte móvil de un adorno. Gira y se agranda desde el centro de su imagen.
function part(c,name){
  const img=bitmaps.get('assets/sprites/adornos/partes/'+name+'.png');
  if(!img?.naturalWidth)return false;
  const w=img.naturalWidth/2,h=img.naturalHeight/2;
  c.imageSmoothingQuality='high';c.drawImage(img,-w/2,-h/2,w,h);return true;
}
// Una alfombra cuadrada viene vista desde arriba. El juego la acuesta en su casilla y la gira.
function spread(c,img,x,y,r){
  c.save();c.translate(x,y);c.transform(1,30/63,-1,30/63,0,0);c.rotate(r*Math.PI/2);
  c.imageSmoothingQuality='high';c.drawImage(img,-31.6,-31.6,63.2,63.2);c.restore();
}
function piece(c,p,x,y,opt={}){
  const item=MigaInventory.items.get(p.k);
  if(!item)return;
  const path=item.sprite,r=opt.rotation??p.r??0;
  if(item.kind==='furniture'&&!path.startsWith('builtin:')&&drawViews(c,p,path,x,y,r,opt))return;
  const mat=item.rug&&bitmaps.get(path);
  if(mat?.naturalWidth&&mat.naturalWidth===mat.naturalHeight)return spread(c,mat,x,y,r);
  if(MigaLayout.catalog.has(p.k)&&!item.rug&&bitmaps.get(path)?.naturalWidth)MigaDecor.ground(c,p.k,x,y,36);
  const flip=r===1||r===2;
  if(bitmaps.get(path)?.naturalWidth)MigaDecor.animate(c,p.k,x,y,flip,opt.time??0,true);
  if(p.k==='cama'&&breathe(c,path,x,y,flip,opt.time??0))return;
  if(stamp(c,path,x,y,...(item.rug?[126,60,.5]:[120,144,5/6]),flip)){
    MigaDecor.animate(c,p.k,x,y,flip,opt.time??0);
    if(p.k==='table'&&opt.dish!=null)window.drawDish(c,opt.dish,x,y-46,56,opt.time);
    return;
  }
  const id=path.startsWith('builtin:')?path.slice(8):p.k;
  if(MigaLayout.catalog.has(id))MigaDecor.draw(c,id,x,y,r,opt.time??0);
  else MigaFurniture.draw(c,id,x,y,{...opt,rotation:r});
}
// Cambia el matiz del follaje y conserva la madera, las frutas y las flores.
const tinted=new Map();
function tint(img,name,tone,snow=0){
  const id=name+tone+snow;
  if(tinted.has(id))return tinted.get(id);
  const [from,range,to,spread,strength,lift=0]=tone||[0,-1,0,0,0];
  const copy=document.createElement('canvas');
  copy.width=img.naturalWidth;copy.height=img.naturalHeight;
  const p=copy.getContext('2d',{willReadFrequently:true});p.drawImage(img,0,0);
  const pixels=p.getImageData(0,0,copy.width,copy.height),d=pixels.data;
  for(let i=0;i<d.length;i+=4){
    const r=d[i],g=d[i+1],b=d[i+2],max=Math.max(r,g,b),min=Math.min(r,g,b),span=max-min;
    if(!d[i+3]||span<14)continue;
    const hue=60*(max===r?(g-b)/span:max===g?2+(b-r)/span:4+(r-g)/span);
    const off=((hue-from)%360+540)%360-180;
    if(Math.abs(off)>range)continue;
    // Mantiene la luminosidad de cada tono para no perder luz, sombra ni contorno.
    const h=(to+off*spread+360)%360/60,mid=(max+min)/2*(1+lift),k=Math.min(span/2*strength,mid,255-mid);
    const x=k*(1-Math.abs(h%2-1)*2);
    const [R,G,B]=[[k,x,-k],[x,k,-k],[-k,k,x],[-k,x,k],[x,-k,k],[k,-k,x]][Math.floor(h)%6];
    d[i]=mid+R;d[i+1]=mid+G;d[i+2]=mid+B;
  }
  if(snow)cover(d,copy.width,copy.height,snow);
  p.putImageData(pixels,0,0);tinted.set(id,copy);
  return copy;
}
// Nieve: una capa despareja debajo de cada contorno que mira para arriba.
// Con 1 cubre cada copa y deja la madera; con 2, solo lo que está más arriba.
function cover(d,w,h,mode){
  const deep=h*(mode===2?.055:.062),line=i=>d[i+3]<128||d[i]*.3+d[i+1]*.59+d[i+2]*.11<82;
  for(let x=0;x<w;x++){
    const most=deep*(.8+.34*Math.sin(x*.055+h)+.22*Math.sin(x*.131));
    let run=0,first=false;
    for(let y=0;y<h;y++){
      const i=(y*w+x)*4;
      if(line(i)){if(run>2&&mode===2)first=true;run=0;continue}
      if(first)break;
      run++;
      const wood=d[i]>d[i+1]*1.18&&d[i+1]>d[i+2]*1.15&&d[i]<215;
      if(run>most||mode===1&&wood)continue;
      const [r,g,b]=run>most-h*.011?[190,211,230]:[246,250,254];
      d[i]=r;d[i+1]=g;d[i+2]=b;
    }
  }
}
// Paisaje. El punto de apoyo queda al 96 % del alto del lienzo.
function scene(c,name,h,flip,tone,snow){
  const img=bitmaps.get('assets/sprites/'+(name.startsWith('../')?name.slice(3):'escenario/'+name)+'.png');
  if(!img?.naturalWidth)return;
  const w=h*img.naturalWidth/img.naturalHeight;
  c.save();c.imageSmoothingQuality='high';if(flip)c.scale(-1,1);
  c.drawImage(tone||snow?tint(img,name,tone,snow):img,-w/2,-.96*h,w,h);c.restore();
}
// Equipos de la cocina. El punto de apoyo queda a 5/6 del alto, como en los muebles.
const gearPath=name=>'assets/sprites/cocina/'+name+'.png';
const hasGear=names=>names.every(name=>bitmaps.get(gearPath(name))?.naturalWidth);
const gear=(c,name,x,y,color)=>furniture(c,gearPath(name),x,y,false,color);
// Lo que cuelga de las paredes. Se dibuja de frente y la pared lo inclina.
// El punto de apoyo es el centro del borde de abajo.
const enamel={letrero:80,lampara:87,cuadro:92,friso:133,zocalo:110,empapelado:177};
const wallPath=name=>'assets/sprites/pared/'+name+'.png';
function hang(c,name,x,y,w,color){
  const path=wallPath(name),img=bitmaps.get(path);
  if(!img?.naturalWidth)return;
  const h=w*img.naturalHeight/img.naturalWidth;
  c.save();c.translate(x,y);
  // La pared de la cocina está espejada. Se corrige para que la luz venga siempre de la izquierda.
  const {a,b}=c.getTransform();if(a<0&&b)c.scale(-1,1);
  c.imageSmoothingQuality='high';c.drawImage(color?dye(path,color,enamel[name]):img,-w/2,-h,w,h);c.restore();
}
// Cubre un rectángulo con una textura que se repite. tall es el alto de una repetición.
function pave(c,name,x,y,w,h,{color,tall}={}){
  const path=wallPath(name),img=bitmaps.get(path);
  if(!img?.naturalWidth)return;
  const paint=c.createPattern(color?dye(path,color,enamel[name]):img,'repeat');
  paint.setTransform(new DOMMatrix([.5,0,0,tall?tall/img.naturalHeight:.5,x,y]));
  c.save();c.imageSmoothingQuality='high';c.fillStyle=paint;c.fillRect(x,y,w,h);c.restore();
}
// Pisos, felpudo y tapa de la barra. Se dibujan en el plano del piso, donde 1 es una casilla.
// Cada archivo reúne piezas iguales. part es la columna y la fila, y cols y rows, cuántas hay.
// cut recorta el largo, para las tablas cortas, y mirror las espeja.
function lay(c,name,x,y,w,h,{part=[0,0],cols=1,rows=1,cut=1,mirror=false,color}={}){
  const path='assets/sprites/pisos/'+name+'.png',img=bitmaps.get(path);
  if(!img?.naturalWidth)return false;
  const W=img.naturalWidth/cols,H=img.naturalHeight/rows;
  c.save();c.imageSmoothingQuality='high';c.translate(x+w/2,y+h/2);if(mirror)c.scale(-1,1);
  c.drawImage(color?dye(path,color,133):img,part[0]*W+.5,part[1]*H+.5,W*cut-1,H-1,-w/2,-h/2,w,h);
  c.restore();return true;
}
// Dibujos de los minijuegos. Devuelve la imagen, o nada si todavía no cargó.
function prop(name){
  const img=bitmaps.get('assets/sprites/minijuegos/'+name+'.png');
  return img?.naturalWidth?img:null;
}
// El mismo ícono del lienzo, como imagen para la interfaz.
const picture=name=>{const img=bitmaps.get('assets/sprites/iconos/'+name+'.png');return img?'<img class="ico" alt="" src="'+img.src+'">':''};
// Un ícono centrado en el punto. size es su lado.
function badge(c,name,x,y,size){
  const img=bitmaps.get('assets/sprites/iconos/'+name+'.png');
  if(!img?.naturalWidth)return;
  c.save();c.imageSmoothingQuality='high';c.drawImage(img,x-size/2,y-size/2,size,size);c.restore();
}
// Personajes por partes. Tres píxeles por unidad y la articulación a 5/6 del alto.
const limbs=['cabeza','guino','cuerpo','cola','brazo','pata'],behind=['nuca','espalda'];
const troupe={coco:[...limbs,'cuchara'],tito:[...limbs,...behind,'bandeja'],lola:[...limbs,...behind,'bandeja'],olivia:[...limbs,...behind]};
// Los clientes suman la cabeza feliz, para comer y festejar, y comparten el cubierto.
for(const name of ['coco','olivia','tito','frida','mochi','simon','mora','pepo','lola','pancho','nina','churro'])troupe['cliente-'+name]=[...limbs,...behind,'feliz','cubierto'];
// Olivia, Tito y Lola vienen de civil: cambian la ropa y conservan su cabeza, su cola y sus patas.
const shared=['bandeja','cubierto'],outfit=['feliz','cuerpo','espalda','brazo'],offDuty=/^cliente-(?=olivia|tito|lola)/;
function limb(name,part){
  const file=shared.includes(part)?part:(outfit.includes(part)?name:name.replace(offDuty,''))+'-'+part;
  return 'assets/sprites/gatos/'+file+'.png';
}
const puppets=new Map();
function puppet(name){
  if(puppets.has(name))return puppets.get(name);
  if(!troupe[name].every(part=>bitmaps.get(limb(name,part))?.naturalWidth))return null;
  const draw=(c,part)=>furniture(c,limb(name,part),0,0,false,null,bitmaps.get(limb(name,part)).height/3);
  draw.happy=troupe[name].includes('feliz');
  puppets.set(name,draw);return draw;
}
globalThis.MigaSprites={piece,scene,backrest,hang,pave,lay,part,prop,picture,badge,gear,hasGear,puppet,ready};
})();
