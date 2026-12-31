// Adaptador de arte. Los CSV deciden si se pinta una ilustración nativa o un archivo.
(()=>{
'use strict';
const {images,dishes,guests}=MigaContent;
const bitmaps=new Map(Object.entries(images).map(([path,url])=>{
  const img=new Image();img.src=url;return [path,img];
}));
function stamp(c,path,x,y,w,h,base,flip){
  const img=bitmaps.get(path);
  if(!img?.naturalWidth)return false;
  const scale=Math.min(w/img.naturalWidth,h/img.naturalHeight);
  const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);
  c.drawImage(img,-dw/2,-base*dh,dw,dh);c.restore();return true;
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
  if(!stamp(c,path,x,y,size,size,.5))drawDish(c,Number(path.slice(8))||0,x,y,size,t);
};
function piece(c,p,x,y,opt={}){
  const item=MigaInventory.items.get(p.k);
  if(!item)return;
  const path=item.sprite,r=opt.rotation??p.r??0;
  if(stamp(c,path,x,y,...(item.rug?[126,60,.5]:[120,144,5/6]),r===1||r===2)){
    if(p.k==='table'&&opt.dish!=null)window.drawDish(c,opt.dish,x,y-46,56,opt.time);
    return;
  }
  const id=path.startsWith('builtin:')?path.slice(8):p.k;
  if(MigaLayout.catalog.has(id))MigaDecor.draw(c,id,x,y,r,opt.time??0);
  else MigaFurniture.draw(c,id,x,y,{...opt,rotation:r});
}
globalThis.MigaSprites={piece,external:id=>bitmaps.has(MigaInventory.items.get(id)?.sprite)};
})();
