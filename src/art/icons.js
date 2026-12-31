// Íconos de Miga. Los ilustrados son imágenes de assets/sprites/iconos y los signos van por código.
(()=>{
'use strict';
const pictures=['coin','star','book','chef','sofa','barrio','bell','note','sun','moon','sound','mute','gear','lock','jar','empty','miss','route'];
// Cada imagen se carga una sola vez, en un símbolo oculto, y los botones la reutilizan.
// Así la caja puede cambiar todo el tiempo sin que la moneda parpadee.
const store=document.createElement('div');
store.setAttribute('aria-hidden','true');store.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
store.innerHTML='<svg width="0" height="0">'+pictures.map(name=>'<symbol id="ico-'+name+'" viewBox="0 0 64 64"><image width="64" height="64" href="'+MigaContent.images['assets/sprites/iconos/'+name+'.png']+'"/></symbol>').join('')+'</svg>';
document.body.prepend(store);
const lines={
  cross:'<path d="M16 16L48 48M16 48L48 16" stroke-width="8"/>',
  plus:'<path d="M32 15V49M15 32H49" stroke-width="7"/>',
  minus:'<path d="M15 32H49" stroke-width="7"/>',
  fit:'<path d="M11 24V11H24M40 11H53V24M53 40V53H40M24 53H11V40" stroke-width="6"/>',
  check:'<path d="M10 33L26 48L55 16" stroke-width="8"/>'
};
// La campana lleva unos rayitos claros, que se leen sobre el botón rojo.
const extra={bell:'<path d="M5 17L10 21M2 31H8M59 17L54 21M62 31H56" stroke="#fff3a0" stroke-width="4"/>'};
window.icon=(name,cls='')=>'<svg aria-hidden="true" class="ico '+cls+'" viewBox="0 0 64 64" fill="none" stroke="#583626" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">'+
  (lines[name]||'<use href="#ico-'+name+'" width="64" height="64"/>'+(extra[name]||''))+'</svg>';
})();
