// Crea la carpeta distribuible. Requiere Windows x64, .NET Framework y WebView2.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
process.chdir(root);
if(process.platform!=='win32')throw Error('Compilá la aplicación de escritorio en Windows x64.');
const out='dist/Miga-Bistro',app=out+'/juego',exe=out+'/Miga-Bistro.exe';
const sdk='.work/webview',zip=sdk+'.zip',version='1.0.2903.40';
const run=(cmd,args)=>execFileSync(cmd,args,{stdio:'inherit',windowsHide:true});
require('./catalog.cjs').compileCatalog(root);
fs.mkdirSync('.work',{recursive:true});
if(!fs.existsSync(zip)){
  const url='https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/'+version+'/microsoft.web.webview2.'+version+'.nupkg';
  run('curl.exe',['--fail','--location','--output',zip,url]);
}
const digest=createHash('sha256').update(fs.readFileSync(zip)).digest('hex');
if(digest!=='ef128016dd1e51c59178c827ed5b8aa3322c57afa8675d930f8109505542ad74'){
  throw Error('El SDK descargado no coincide con la versión esperada. Revisá .work/webview.zip.');
}
const core='Microsoft.Web.WebView2.Core.dll',forms='Microsoft.Web.WebView2.WinForms.dll';
fs.mkdirSync(sdk,{recursive:true});
if(!fs.existsSync(sdk+'/lib/net462/'+forms)){
  run('tar.exe',['-xf',zip,'-C',sdk,'lib/net462','runtimes/win-x64/native','LICENSE.txt','NOTICE.txt']);
}
function copy(source,target){
  fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(source,target);
}
function same(source,target){
  return fs.existsSync(target)&&fs.readFileSync(source).equals(fs.readFileSync(target));
}
const index=fs.readFileSync('index.html','utf8');
const files=['index.html',...Array.from(index.matchAll(/(?:src|href)="([\w/.-]+\.(?:css|js|png))"/g),m=>m[1]),
  ...fs.readdirSync('fonts').map(f=>'fonts/'+f),'audio/miga.mp3'];
for(const file of files)copy(file,app+'/'+file);
fs.writeFileSync(out+'/VERSION.txt','Miga Bistró v'+require('../package.json').version+'\r\n');
for(const file of [core,forms,'WebView2Loader.dll','LICENSE.txt','NOTICE.txt']){
  const from=file.endsWith('.txt')?file:file==='WebView2Loader.dll'?'runtimes/win-x64/native/'+file:'lib/net462/'+file;
  const source=sdk+'/'+from,target=out+'/'+file;
  if(!same(source,target))copy(source,target);
}
if(!process.argv.includes('--content')||!fs.existsSync(exe)){
  const csc=path.join(process.env.WINDIR,'Microsoft.NET/Framework64/v4.0.30319/csc.exe');
  run(csc,['/nologo','/target:winexe','/platform:x64','/optimize+','/codepage:65001','/win32icon:'+path.resolve('desktop/Miga.ico'),
    '/out:'+path.resolve(exe),'/reference:System.Drawing.dll','/reference:System.Windows.Forms.dll',
    '/reference:'+path.resolve(out,core),'/reference:'+path.resolve(out,forms),path.resolve('desktop','Program.cs')]);
}
console.log('Listo · '+path.resolve(exe));
