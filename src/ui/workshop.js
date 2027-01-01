// El inventario se compra al instante. Sólo el plano, el nombre y los acabados
// participan de Deshacer / Rehacer y pasan a la partida al pulsar Guardar.
(()=>{
'use strict';
const L=MigaLayout,$=id=>document.getElementById(id),el=a=>document.querySelector('#design [data-do="'+a+'"]');
const items=MigaContent.items,I=MigaInventory,catalog=I.items;
const groups=[...new Set(items.map(item=>item.group))];
const pretty=n=>Math.round(n).toLocaleString('es-AR');
const priceText=n=>n<1000000?pretty(n):(n/1000000).toLocaleString('es-AR',{maximumFractionDigits:1})+' M';
const rateText=n=>n.toLocaleString('es-AR',{maximumFractionDigits:1});
const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const finishKey=id=>id.replace(/\d+$/,'');
const finishes={floor:'Pisos',cloth:'Manteles',lamps:'Luces',theme:'Temas'};
const freeText=n=>n+(n===1?' libre':' libres');
// Las muestras de acabado representan el salón entero. Los manteles usan la
// mesa real del catálogo para que se vean sus combinaciones con el tema elegido.
function finishPreview(c,key,n){
  const stroke='#633d30';
  c.lineWidth=3;c.strokeStyle=stroke;c.lineJoin=c.lineCap='round';
  function draw(path,fill,edge=stroke){
    const shape=new Path2D(path);
    if(fill){c.fillStyle=fill;c.fill(shape)}
    if(edge){c.strokeStyle=edge;c.stroke(shape)}
  }
  if(key==='floor'){
    const colors=[['#f4c17e','#edaa69'],['#ffedc7','#d39169'],['#fff8dc','#9ac8b3']][n];
    c.translate(92,89);
    draw('M-74 0L0 37 74 0V10L0 47 -74 10Z','#bd7448');
    c.transform(1,.5,-1,.5,0,-37);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      c.save();c.translate(i*24.65,j*24.65);
      draw('M0 0H25V25H0Z',colors[(i+j)%2],'#b27d51');
      if(!n)draw('M4 8H16M14 16H21',null,'#d69257');
      if(n===2&&(i+j)%2)draw('M7 15Q12 5 18 15T7 15M6 10A2 2 0 1 1 7 10M11 7A2 2 0 1 1 12 7M17 9A2 2 0 1 1 18 9','#edf2cf',null);
      c.restore();
    }
    // Encima van las mismas piezas que en el salón. Lo anterior queda de respaldo.
    if(n)for(let i=0;i<3;i++)for(let j=0;j<3;j++)MigaSprites.lay(c,n===1?'mosaico':'huellas',i*24.66,j*24.66,24.66,24.66,{part:[(i+j)%2+(j%2)*2,0],cols:4});
    else for(let j=0;j<4;j++){
      const cut=[.4,.65,.3,.55][j]*74;
      for(const [x,w,row] of [[0,cut,j],[cut,74-cut,(j+3)%6]]){
        if(!MigaSprites.lay(c,'tablas',x,j*18.5,w,18.5,{part:[0,row],rows:6,cut:w/111}))continue;
        c.lineWidth=1;c.strokeStyle='#bd7f49';c.strokeRect(x,j*18.5,w,18.5);c.lineWidth=3;
      }
    }
    draw('M0 0H74V74H0Z');
  }else if(key==='lamps'){
    const palette=[['#ffc659'],['#ffef8a'],['#f08da4','#93ddd8','#ffdb66']][n];
    draw('M17 48Q92 96 167 48');
    const size=n?1:1.6;
    for(let i=n?-2:-1;i<=(n?2:1);i++){
      const x=i*(n?30:48);
      c.save();c.translate(92+x,72-x*x/235);c.scale(size,size);
      draw('M-5 0H5V9H-5Z','#8c664e');
      draw('M0 8C-14 8-14 31 0 31S14 8 0 8',palette[(i+2)%palette.length]);
      draw('M-3 13Q-6 15-5 19',null,'#fffdf5');c.restore();
    }
  }else{
    const [a,b]=[['#569987','#34796b'],['#e67a76','#c8565e'],['#7d99c9','#5574af'],['#eda058','#ce6938']][n];
    draw('M39 79H145V142H39Z','#ffedcc');
    draw('M50 91H91V142H50ZM102 91H133V125H102Z',b);
    draw('M56 96H85V122H56ZM107 96H128V119H107Z','#a4dfe1');
    for(let i=0;i<5;i++){
      c.save();c.translate(27+i*26,71);
      draw('M0 0L'+(15-i*6)+' -32h20L26 0C26 20 0 20 0 0Z',i%2?'#fff6dc':a);c.restore();
    }
  }
}
function preview(canvas,item,{theme,cloth}){
  const c=canvas.getContext('2d'),key=finishKey(item.id),n=Number(item.id.slice(key.length));
  c.resetTransform();c.clearRect(0,0,184,184);
  if(item.kind==='finish'&&key!=='cloth')return finishPreview(c,key,n);
  const k=key==='cloth'?'table':item.id;
  const tall=item.kind==='furniture',size=tall?1.1:1.15;
  c.setTransform(size,0,0,size,92,item.rug?91:tall?141:131);
  MigaSprites.piece(c,{k,r:0,s:0},0,0,{theme,cloth:key==='cloth'?n:cloth,rotation:0,style:0,dish:null,time:1});
}
function setupPanel(){
  if($('shopModes'))return;
  $('workbench').querySelector('.benchHeading h2').outerHTML='<span id="planScore"></span>';
  $('categories').insertAdjacentHTML('beforebegin',`
    <div id="shopModes">
      <button data-do="shop">${icon('barrio')}Tienda</button>
      <button data-do="inventory">${icon('sofa')}Inventario</button>
      <button data-do="room" title="Nombre y diseño del salón">${icon('gear')}Salón</button>
    </div>
    <div id="shopFilters">
      <input id="shopSearch" aria-label="Buscar un artículo" type="search" autocomplete="off" placeholder="Buscar…">
      <select id="shopFilter" aria-label="Disponibilidad"></select>
    </div>`);
  $('catalog').insertAdjacentHTML('afterend',`
    <section id="shopInfo" hidden>
      <canvas id="shopPreview" width="184" height="184" aria-hidden="true"></canvas>
      <div class="shopTitle">
        <b id="shopName"></b><span id="shopPoints"></span>
        <button data-do="dismiss" aria-label="Cerrar ficha">${icon('cross')}</button>
      </div>
      <p id="shopDescription"></p>
      <div id="shopCount"></div>
      <div class="shopActions">
        <button data-do="place"></button>
        <button data-do="buy" class="buy"></button>
      </div>
      <small>Las compras se conservan aunque canceles.</small>
    </section>`);
  $('ambience').querySelectorAll('[data-do=floor],[data-do=lamps],[data-do=cloth]').forEach(b=>b.remove());
  $('ambience').insertAdjacentHTML('beforeend','<p>Los dos diseños devuelven los muebles sobrantes al inventario. Podés deshacer estos cambios.</p>');
  el('clear').textContent='Retirar todo';
  el('remove').title='Devolver al inventario (Supr)';
  // Los grupos, nombres y descripciones pueden venir de un CSV editado a mano.
  for(const group of ['',...groups]){
    const b=document.createElement('button');
    b.dataset.group=group;b.textContent=group||'Todo';$('categories').append(b);
  }
}
class Workshop{
  constructor(game,view,notify,controls){
    this.g=game;this.v=view;this.notify=notify;this.controls=controls;
    const {name,layout,theme,cloth,floor,lamps}=game.s;
    this.draft={name,layout:structuredClone(layout),theme,cloth,floor,lamps};
    this.undo=[];this.redo=[];this.guides=true;this.group='';
    this.original=L.metrics(game.plan,game.speed,game.duration,game.s.help,game.wait).plates;
    this.clearSelection();setupPanel();
    $('design').hidden=false;$('local').value=name;
    this.events=new AbortController();
    const listen=(id,event,fn)=>$(id).addEventListener(event,fn,{signal:this.events.signal});
    listen('local','input',()=>{
      if(!this.typing){this.remember();this.typing=true}
      this.draft.name=$('local').value.trim()||'Miga';
      el('undo').disabled=false;el('redo').disabled=true;
    });
    listen('local','blur',()=>{this.typing=false});
    listen('shopSearch','input',()=>this.filter());
    listen('shopFilter','change',()=>this.filter());
    for(const id of ['categories','catalog'])listen(id,'wheel',e=>{
      const row=$(id);
      if(row.scrollWidth>row.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){
        e.preventDefault();row.scrollLeft+=e.deltaY;
      }
    });
    listen('design','keydown',e=>{
      if(e.key==='Escape'&&(this.detail||e.target===$('shopSearch')||e.target===$('local'))){
        e.stopPropagation();e.preventDefault();e.target.blur();
        if(this.detail)this.command('release');
        else if(e.target===$('shopSearch')){$('shopSearch').value='';this.filter()}
      }
    });
    // El catálogo sólo permite arrastrar existencias. Un gesto de arrastre
    // nunca compra una pieza ni aplica un acabado.
    let pull=null;
    listen('catalog','pointerdown',e=>{
      const b=e.target.closest('[data-item]');
      if(!b||e.pointerType!=='mouse'||e.button!==0)return;
      const a=catalog.get(b.dataset.item);
      if(!this.free(a)||a.kind==='finish')return;
      pull={a,x:e.clientX,y:e.clientY,drag:false,id:e.pointerId};
      b.setPointerCapture(e.pointerId);
    });
    listen('catalog','pointermove',e=>{
      if(!pull||pull.id!==e.pointerId)return;
      if(!pull.drag&&Math.hypot(e.clientX-pull.x,e.clientY-pull.y)>8){
        pull.drag=true;this.clearSelection();this.brush=L.make(pull.a.id,0,0);
      }
      if(pull.drag)this.hover(e.clientX,e.clientY);
    });
    listen('catalog','pointerup',e=>{
      if(!pull||pull.id!==e.pointerId)return;
      if(pull.drag){
        this.ignoreClick=true;setTimeout(()=>{this.ignoreClick=false},0);
        if(this.onScene(e.clientX,e.clientY))this.drop(e.clientX,e.clientY,{},true);
        else{this.clearSelection();this.refresh()}
      }
      pull=null;
    });
    listen('catalog','pointercancel',()=>{if(pull?.drag){this.clearSelection();this.refresh()}pull=null});
    listen('design','click',e=>{
      const b=e.target.closest('button');
      if(!b||b.disabled||this.ignoreClick)return;
      if(b.hasAttribute('data-group'))this.showGroup(b.dataset.group);
      else if(b.dataset.item)this.pick(b.dataset.item);
      else this.command(b.dataset.do);
    });
    this.setMode('shop');
  }
  end(){
    this.events.abort();document.activeElement?.blur();$('design').hidden=true;
  }
  get pieces(){return this.draft.layout}
  get land(){return this.g.s.land}
  stock(a){return this.g.s.stock[a.id]||0}
  // Los gatitos de la suerte están siempre en la barra.
  used(a){return L.lucky(a.id)?this.stock(a):this.count[a.id]||0}
  free(a){return this.stock(a)-this.used(a)}
  limit(a){
    if(L.lucky(a.id)&&this.stock(a))return I.surpassed(this.g.s.stock,a.id)?'Reemplazado':'En la barra';
    if(I.surpassed(this.g.s.stock,a.id))return 'Ya tenés uno mejor';
    if(a.kind==='finish'&&this.stock(a))return this.used(a)?'Aplicado':'En inventario';
    if(this.stock(a)>=I.cap(a.id))return 'Máx. '+I.cap(a.id)+(a.id==='table'?' mesas':' unidades');
    return '';
  }
  remember(){
    this.undo.push(structuredClone(this.draft));if(this.undo.length>80)this.undo.shift();
    this.redo=[];
  }
  // Aporte real a la fama de sumar esta pieza al plano que se está armando.
  gain(a){
    const d=this.draft,next=a.kind==='finish'?{...d,[finishKey(a.id)]:Number(a.id.slice(finishKey(a.id).length))}:
      {...d,layout:[...d.layout,{k:a.id}]};
    return I.fame(next)-I.fame(d);
  }
  benefit(a){
    const luck=MigaBalance.luck[a.id];
    if(luck)return 'Llegadas ×'+luck.toLocaleString('es-AR');
    if(a.kind==='furniture')return 'No da fama';
    if(this.used(a))return 'Ya cuenta como colocado';
    const gain=this.gain(a);
    return gain>0?'+'+gain+' de fama':'No suma fama ahora';
  }
  // Nivel o gatito anterior que falta para poder comprarlo.
  lock(a){
    if(a.level>this.g.level)return 'Nivel '+a.level;
    const last=I.previous(this.g.s.stock,a.id);
    return last?'Primero comprá el '+catalog.get(last).name:'';
  }
  where(a){
    if(L.lucky(a.id)){
      if(I.surpassed(this.g.s.stock,a.id))return 'Lo reemplazó el '+catalog.get(I.lucky(this.g.s.stock)).name;
      return this.stock(a)?'Está en la barra de la cocina':'Reemplaza al anterior en la barra de la cocina';
    }
    return freeText(this.free(a))+' · '+this.used(a)+' en uso';
  }
  clearSelection(){this.selected=this.brush=this.ghost=this.detail=null;this.blocked=false}
  setMode(mode){
    this.mode=mode;
    for(const b of $('shopModes').children)b.setAttribute('aria-pressed',String(b.dataset.do===mode));
    $('ambience').hidden=mode!=='room';
    $('shopFilters').hidden=$('categories').hidden=$('catalog').hidden=mode==='room';
    $('shopFilter').replaceChildren(new Option('Disponibilidad',''),...(mode==='inventory'?
      [new Option('Sin colocar','free'),new Option('En uso','used')]:
      [new Option('Puedo comprar','buy'),new Option('Bloqueados','locked')]));
    $('shopSearch').value='';this.showGroup('');
  }
  showGroup(group){
    this.group=group;
    for(const b of $('categories').children){
      const current=b.dataset.group===group;
      b.classList.toggle('current',current);b.setAttribute('aria-pressed',String(current));
      if(current)b.scrollIntoView({block:'nearest',inline:'nearest'});
    }
    this.filter();
  }
  filter(){
    this.clearSelection();this.refresh();
    $('catalog').scrollLeft=$('catalog').scrollTop=0;
  }
  matches(a){
    if(this.mode==='inventory'&&!this.stock(a))return false;
    const filter=$('shopFilter').value;
    if(filter==='free'&&!this.free(a)||filter==='used'&&!this.used(a))return false;
    if(filter==='buy'&&(this.lock(a)||a.price>this.g.s.cash||this.limit(a)))return false;
    if(filter==='locked'&&(!this.lock(a)||this.limit(a)))return false;
    const finish=a.kind==='finish'?finishes[finishKey(a.id)]:'';
    if(this.group&&a.group!==this.group&&finish!==this.group)return false;
    return normalize(a.name+' '+a.group+' '+finish).includes(normalize($('shopSearch').value.trim()));
  }
  renderShelf(){
    if(this.mode==='room')return;
    const shelf=$('catalog'),list=items.filter(a=>this.matches(a));
    const key=[this.mode,this.draft.theme,this.draft.cloth,...list.map(a=>a.id)].join('|');
    if(this.renderKey!==key){
      const frag=document.createDocumentFragment();
      if(!list.length){
        const empty=document.createElement('p');
        empty.className='shopEmpty';
        empty.textContent=this.mode==='inventory'?'No hay piezas con esos filtros. Probá otra categoría o visitá la tienda.':'No encontramos artículos con esos filtros.';
        frag.append(empty);
      }
      for(const a of list){
        const b=document.createElement('button');b.dataset.item=a.id;
        b.innerHTML='<canvas width="184" height="184"></canvas><b></b><small></small>';
        b.querySelector('b').textContent=a.name;preview(b.firstChild,a,this.draft);
        frag.append(b);
      }
      shelf.replaceChildren(frag);this.renderKey=key;
    }
    const inventory=this.mode==='inventory';
    for(const b of shelf.querySelectorAll('button')){
      const a=catalog.get(b.dataset.item),free=this.free(a),limit=this.limit(a);
      const locked=!inventory&&!limit&&this.lock(a);
      b.classList.toggle('locked',!!locked);
      b.classList.toggle('current',(this.detail?.id||this.brush?.k||this.selected?.k)===a.id);
      b.classList.toggle('movable',free>0&&a.kind!=='finish');
      b.title=a.description+' · '+this.benefit(a)+' · '+this.where(a);
      b.lastElementChild.innerHTML=inventory&&!L.lucky(a.id)?(free?freeText(free):this.used(a)+' en uso'):(limit||(locked?icon('lock')+(a.level>this.g.level?locked:'Falta el previo'):icon('coin')+priceText(a.price)));
    }
  }
  renderDetail(){
    const a=this.detail,g=this.g;
    $('shopInfo').hidden=!a;
    if(!a)return;
    const limit=this.limit(a),lock=!limit&&this.lock(a),free=this.free(a);
    preview($('shopPreview'),a,this.draft);
    $('shopName').textContent=a.name;
    $('shopPoints').innerHTML=icon('star')+this.benefit(a);
    $('shopDescription').textContent=a.description;
    $('shopCount').textContent='Nivel '+a.level+' · '+pretty(a.price)+' monedas · '+this.where(a);
    const place=el('place'),buy=el('buy');
    place.hidden=!this.stock(a)||L.lucky(a.id)||!!(a.kind==='finish'&&this.used(a));
    place.textContent=a.kind==='finish'?'Aplicar':free?'Colocar':'Mover';
    buy.disabled=!!(lock||limit||a.price>g.s.cash);
    buy.innerHTML=limit||(lock?icon('lock')+lock:a.price>g.s.cash?'Faltan '+icon('coin')+pretty(Math.ceil(a.price-g.s.cash)):'Comprar 1 '+icon('coin')+priceText(a.price));
  }
  refresh(){
    const plan=this.plan=L.plan(this.pieces,this.land),g=this.g;
    this.count=I.placed(this.draft);
    const result=L.metrics(plan,g.speed,g.duration,g.s.help,MigaBalance.arrivalWait/I.arrivals(this.draft,g.s.stock)),diff=Math.round((result.plates-this.original)*10)/10;
    $('stats').innerHTML='<b>'+plan.live.length+' / '+plan.tables.length+' mesas</b><span>'+rateText(plan.distance)+' pasos de ida</span><b>'+rateText(result.plates)+' platos/min</b><span class="'+(diff<0?'slower':'')+'">'+(diff===0?rateText(result.roundTrip)+' s por viaje':(diff>0?'+':'')+rateText(diff)+' por min')+'</span>';
    el('guide').classList.toggle('current',this.guides);
    el('undo').disabled=!this.undo.length;el('redo').disabled=!this.redo.length;
    el('apply').disabled=!!plan.error;
    $('wallet').innerHTML=icon('coin')+priceText(Math.floor(g.s.cash));
    const score=I.fame(this.draft),fame=I.fameLevel(score),next=MigaBalance.fame[fame];
    $('planScore').innerHTML=icon('star')+'Fama '+fame+' · '+pretty(score)+(next?' / '+pretty(next):'')+' pts';
    $('planScore').title='Llegadas ×'+I.arrivals(this.draft,g.s.stock).toLocaleString('es-AR',{maximumFractionDigits:2})+'. Cuentan los '+MigaBalance.famePicks+' mejores modelos distintos de cada grupo y los acabados. El gatito de la suerte multiplica el resultado.';
    if(document.activeElement!==$('local'))$('local').value=this.draft.name;
    this.renderShelf();this.renderDetail();
    const p=this.selected||this.brush;
    $('selection').hidden=!p;
    if(p){
      $('pieceName').textContent=catalog.get(p.k).name+(p.n!=null?' '+(p.n+1):'');
      el('style').hidden=!['table','chair','counter'].includes(p.k);
      el('remove').hidden=!this.selected;
      el('rotate').hidden=p.k==='table';
    }
    const issue=plan.problems.find(t=>t.p===this.selected)||plan.problems[0];
    const notice=$('editNotice');
    notice.classList.toggle('danger',!!(plan.error||issue));
    notice.hidden=!!this.detail&&!plan.error&&!issue;
    let hint=this.mode==='inventory'?'Tocá una pieza libre para colocarla o elegí una en uso para moverla.':
      this.mode==='room'?'Guardá para aplicar el nombre y la distribución.':'Elegí un artículo para ver su precio y cuánta fama suma. Arrastrá los muebles del salón para moverlos.';
    if(p){
      hint=p.k==='chair'?'La flecha de la silla debe apuntar a una mesa vecina.':
        p.k==='table'?'Ubicala junto a una silla con acceso desde la entrada.':
        L.rug(p)?'Elegí una baldosa. Podés poner muebles encima.':
        this.brush?'Tocá una baldosa libre para colocar la pieza.':'Tocá el destino o retiralo para devolverlo al inventario.';
    }
    const chosen=plan.live.find(t=>t.p===p||t.chair===p);
    if(chosen&&this.guides)hint='Mozo en verde · '+chosen.distance+' pasos. Cliente en azul · '+(chosen.guestPath.length-1)+' pasos.';
    notice.textContent=plan.error||(issue?'Mesa '+(issue.p.n+1)+' inactiva. '+issue.issue:hint);
  }
  pick(id){
    const a=catalog.get(id);
    if(this.mode==='inventory'&&!L.lucky(id)){this.use(a);return}
    const off=this.detail===a;this.clearSelection();
    if(!off)this.detail=a;
    MigaAudio.play('tap');this.refresh();
  }
  buy(){
    const a=this.detail;
    if(!a||this.limit(a)||this.lock(a)||!this.g.purchase(a.id)){
      this.notify('No se pudo comprar esa pieza.');this.refresh();return;
    }
    if(L.lucky(a.id)){
      MigaAudio.play('buy');this.refresh();
      this.notify(a.name+' ya saluda desde la barra.',1800);return;
    }
    this.use(a,true);
    this.notify(a.kind==='finish'?'Acabado comprado y aplicado.':'+1 unidad · Tocá una baldosa libre',1250);
  }
  use(a,bought=false){
    if(!a||!this.stock(a))return;
    const previous=this.selected;this.clearSelection();
    if(a.kind==='finish'){
      const key=finishKey(a.id);
      if(!this.used(a)){
        this.remember();this.draft[key]=Number(a.id.slice(key.length));
      }else this.notify('Ese acabado ya está aplicado.');
    }else if(this.free(a)>0){
      this.brush=L.make(a.id,0,0);
    }else{
      // Al repetir la selección, recorrer los ejemplares que ya están en uso.
      const placed=this.pieces.filter(p=>p.k===a.id);
      this.selected=placed[(placed.indexOf(previous)+1)%placed.length];
    }
    MigaAudio.play(bought?'buy':'tap');this.refresh();
  }
  // Inversa de la proyección de art.js.
  point(x,y){
    const X=(x-this.v.ox)/this.v.k,Y=(y-this.v.oy)/this.v.k;
    return {u:Math.floor((Y/30-X/63)*.5),v:Math.floor((Y/30+X/63)*.5),X,Y};
  }
  onScene(x,y){
    return document.elementFromPoint(x,y)===$('scene');
  }
  object(q){
    const key=L.key(q),{solids,mats}=this.plan;
    if(L.inside(q,this.land)){
      if(this.group==='Pisos'&&mats.has(key))return mats.get(key);
      if(solids.has(key))return solids.get(key);
    }
    // Los respaldos y la parte superior de la mesa sobresalen de su casilla.
    const above=[...solids.values()].filter(p=>{
      const [x,y]=MigaArt.P(...L.center(p));
      return Math.abs(q.X-x)<(p.k==='table'?49:32)&&q.Y<y-15&&q.Y>y-84;
    }).sort((a,b)=>b.u+b.v-a.u-a.v);
    return above[0]||(L.inside(q,this.land)&&mats.get(key));
  }
  start(x,y){
    const q=this.point(x,y);
    return {item:this.brush?null:this.object(q),q};
  }
  target(p,q){return (L.rug(p)?this.plan.mats:this.plan.solids).get(L.key(q))}
  occupied(p,q){
    const other=this.target(p,q);
    return !!(other&&other!==p)||(!L.rug(p)&&L.key(q)===L.key(L.entry(this.land)));
  }
  hover(x,y,from=null){
    const q=this.point(x,y);
    if(from?.item){this.detail=null;this.selected=from.item}
    const active=this.brush||this.selected;
    if(!active||!L.inside(q,this.land)){
      this.ghost=null;this.blocked=false;return this.object(q)?'pointer':'grab';
    }
    this.blocked=this.occupied(active,q);
    this.ghost=this.target(active,q)===active?null:{...active,u:q.u,v:q.v};
    return this.blocked?'not-allowed':'crosshair';
  }
  drop(x,y,from,drag=false){
    if(!from)return;
    const q=this.point(x,y),inside=L.inside(q,this.land),over=this.object(q),active=this.brush||this.selected;
    this.ghost=null;this.detail=null;
    if(drag&&!this.onScene(x,y)){this.refresh();return}
    if(!drag&&!this.brush&&over&&(!active||inside&&this.target(active,q))){
      this.selected=over===this.selected?null:over;this.refresh();MigaAudio.play('tap');return;
    }
    if(!active||!inside){if(!drag)this.clearSelection();this.refresh();return}
    if(this.target(active,q)===active){this.refresh();return}
    if(this.occupied(active,q)){
      MigaAudio.play('error');this.notify('Esa baldosa está ocupada.');this.refresh();return;
    }
    if(this.brush&&(this.free(catalog.get(active.k))<=0||active.k==='table'&&this.plan.tables.length>=I.cap('table'))){
      this.clearSelection();this.refresh();this.notify('No quedan unidades libres.');return;
    }
    this.remember();
    const p=this.brush?{...active}:active;
    p.u=q.u;p.v=q.v;
    if(this.brush){
      if(p.k==='table'){
        p.n=0;while(this.pieces.some(t=>t.n===p.n))p.n++;
      }
      this.pieces.push(p);
    }
    if(p.k==='chair'){
      const t=this.pieces.find(t=>t.k==='table'&&L.rotation(p,t)===p.r)||this.pieces.find(t=>t.k==='table'&&L.rotation(p,t)>=0);
      if(t)p.r=L.rotation(p,t);
    }
    if(p.k==='table'&&!this.pieces.some(c=>c.k==='chair'&&L.rotation(c,p)===c.r)){
      const free=this.pieces.find(c=>c.k==='chair'&&L.rotation(c,p)>=0&&!this.pieces.some(t=>t.k==='table'&&L.rotation(c,t)===c.r));
      if(free)free.r=L.rotation(free,p);
    }
    this.selected=p;this.brush=null;
    this.refresh();MigaAudio.play('pop');
  }
  command(k){
    if(this.controls(k))return;
    const p=this.selected||this.brush;
    if(['shop','inventory','room'].includes(k)){this.setMode(k);MigaAudio.play('tap');return}
    if(k==='buy'){this.buy();return}
    if(k==='place'){this.use(this.detail);return}
    if(k==='undo'||k==='redo'){
      if(!this[k].length)return;
      this[k==='undo'?'redo':'undo'].push(this.draft);
      this.draft=this[k].pop();this.clearSelection();
    }else if(k==='guide')this.guides=!this.guides;
    else if(k==='release'||k==='dismiss')this.clearSelection();
    else if(k==='clear'||k==='template'){
      const layout=k==='clear'?[]:L.initial();
      for(const [id,n] of Object.entries(I.placed({...this.draft,layout}))){
        if((this.g.s.stock[id]||0)<n){this.notify('Faltan muebles para volver al diseño inicial.');return}
      }
      this.remember();this.clearSelection();this.draft.layout=layout;
    }else if(k==='rotate'&&p&&p.k!=='table'){
      if(this.selected)this.remember();p.r=(p.r+1)%4;
    }else if(k==='style'&&p&&['table','chair','counter'].includes(p.k)){
      if(this.selected)this.remember();p.s=(p.s+1)%3;
    }else if(k==='remove'&&this.selected){
      this.remember();this.pieces.splice(this.pieces.indexOf(p),1);this.clearSelection();
    }else return;
    this.ghost=null;this.refresh();MigaAudio.play('tap');
  }
}
globalThis.MigaWorkshop=Workshop;
})();
