// Construye una edición portátil sin dependencias. Ejecutar con node build.cjs.
const fs=require('node:fs');
const path=require('node:path');
require('./tools/catalog.cjs').compileCatalog(__dirname);
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const base64=(file,type)=>'data:'+type+';base64,'+fs.readFileSync(path.join(__dirname,file)).toString('base64');
const style=read('src/ui/style.css').replace(/url\(\.\.\/\.\.\/(fonts\/[\w-]+\.woff2)\)/g,(_,file)=>'url('+base64(file,'font/woff2')+')');
const licenses=['nunito','fredoka'].map(f=>read('fonts/'+f+'-LICENSE.txt')).join('\n');
const portable=read('index.html')
 // La edición portátil es un solo archivo y ya lleva adentro el ícono de la pestaña.
 .replace(/<link rel="(?:icon|apple-touch-icon)"[^>]*href="assets\/[^>]*>\r?\n/g,'')
 .replace('<link rel="stylesheet" href="src/ui/style.css">',()=>'<style>\n'+style+'\n</style>\n<script type="text/plain" id="font-licenses">\n'+licenses+'\n</script>')
 .replace(/<link rel="stylesheet" href="([\w/-]+\.css)">/g,(_,file)=>'<style>\n'+read(file)+'\n</style>')
 .replace(/<script src="([\w/-]+\.js)"><\/script>/g,(_,file)=>{
   const js=read(file).replace("'audio/miga.mp3'",()=>"'"+base64('audio/miga.mp3','audio/mpeg')+"'");
   return '<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'\n</script>';
 });
const out=path.join(__dirname,'Miga-Bistro.html');
fs.writeFileSync(out,portable);
console.log(out,fs.statSync(out).size,'bytes');

