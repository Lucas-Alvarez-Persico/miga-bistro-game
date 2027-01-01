// Estaciones y clima. Salen del reloj de la partida, así que no se guardan ni cambian la economía.
(root=>{
'use strict';
const dayLength=300,span=4,seasons=['primavera','verano','otoño','invierno'];
const labels=['Primavera','Verano','Otoño','Invierno'],arrivals=['Llegó la primavera','Llegó el verano','Llegó el otoño','Llegó el invierno'];
// Cuántos días de cada cien llueve o nieva, según la estación.
const odds=[30,25,45,55];
const dice=(day,salt)=>{let n=Math.imul(day*31+salt,374761393);n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296};
// Estaciones en uso, en orden. Por ahora el bistró vive siempre en primavera; las otras están listas.
const active=[0];
const season=day=>active[Math.floor((day-1)/span)%active.length];
// El primer día siempre está despejado.
function read(clock){
  const day=1+Math.floor(clock/dayLength),now=season(day),wet=day>1&&dice(day,377)*100<odds[now];
  let strength=0;
  if(wet){
    // Cada lluvia dura entre media y casi toda la jornada, y entra y se va de a poco.
    const from=dice(day,11)*90,length=130+dice(day,13)*70,t=clock%dayLength-from;
    strength=Math.max(0,Math.min(1,t/14,(length-t)/14));
  }
  return {day,season:now,name:seasons[now],label:labels[now],kind:strength?now===3?'nieve':'lluvia':'',strength};
}
// El aviso sale el primer día de la estación.
const arrival=day=>active.length>1&&day>1&&(day-1)%span===0?arrivals[season(day)]:'';
root.MigaClimate={read,season,arrival,span,seasons,active};
if(typeof module!=='undefined')module.exports=root.MigaClimate;
})(typeof window==='undefined'?globalThis:window);
