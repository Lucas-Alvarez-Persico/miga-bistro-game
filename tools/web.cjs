// Arma dist/web: la versión que se publica y se instala en el teléfono.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),out=path.join(root,'dist/web');
function buildWeb(){
  require('./catalog.cjs').compileCatalog(root);
  const read=f=>fs.readFileSync(path.join(root,f));
  const source=read('index.html').toString();
  const files=[...Array.from(source.matchAll(/(?:src|href)="([\w/.-]+\.(?:css|js|png))"/g),m=>m[1]),
    ...fs.readdirSync(path.join(root,'fonts')).map(f=>'fonts/'+f),'audio/miga.mp3'];
  const manifest=JSON.stringify({
    id:'./',start_url:'./',scope:'./',name:'Miga Bistró',short_name:'Miga Bistró',lang:'es-AR',display:'standalone',
    description:'Atendé tu propio café de gatos.',background_color:'#a4ce79',theme_color:'#46866e',
    icons:['180','192'].map(n=>({src:'assets/app/icono-'+n+'.png',sizes:n+'x'+n,type:'image/png'}))
  },null,1);
  const index=source.replace('</head>',()=>'<link rel="manifest" href="manifest.webmanifest">\n</head>')
    .replace('</body>',()=>'<script>\nif(\'serviceWorker\' in navigator)addEventListener(\'load\',()=>navigator.serviceWorker.register(\'sw.js\').catch(()=>{}));\n</script>\n</body>');
  const content=new Map([['index.html',Buffer.from(index)],['manifest.webmanifest',Buffer.from(manifest)],...files.map(f=>[f,read(f)])]);
  const worker=read('tools/sw.js').toString(),hash=crypto.createHash('sha256').update(worker);
  for(const [f,data] of content)hash.update(f).update(data);
  const version=hash.digest('hex').slice(0,12);
  // La página se guarda con la dirección de la carpeta, que es la que abre el ícono.
  const list=['./',...[...content.keys()].filter(f=>f!=='index.html')];
  content.set('sw.js',Buffer.from(worker.replace("'@version'",()=>JSON.stringify(version)).replace("['@files']",()=>JSON.stringify(list))));
  fs.rmSync(out,{recursive:true,force:true});
  for(const [f,data] of content){
    const target=path.join(out,f);
    fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,data);
  }
  return {version,files:[...content.keys()],size:[...content.values()].reduce((t,d)=>t+d.length,0)};
}
if(require.main===module){
  const {version,files,size}=buildWeb();
  console.log('dist/web · versión '+version+' · '+files.length+' archivos · '+(size/1e6).toFixed(1)+' MB');
}
module.exports={buildWeb,out};
