// Genera una carpeta por versión. Solo se copia a una unidad sincronizada si se
// indica su ruta de forma explícita. No se guardan credenciales en el proyecto.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const driveUrl = 'https://drive.google.com/drive/folders/1UpGKhebb9w6vDN1UXSJu09IriyZuqLkP';

function nextVersion(current, bump = 'patch') {
  const part = ['major','minor','patch'].indexOf(bump);
  if (!versionPattern.test(current) || (part < 0 && bump !== '--actual')) {
    throw Error('Usá una versión como 2.0.0 y elegí patch, minor, major o --actual.');
  }
  if (bump === '--actual') return current;
  const numbers = current.split('.').map(Number);
  numbers[part]++;
  return numbers.map((v,i) => i > part ? 0 : v).join('.');
}

function checkDestination(folder, version) {
  const name = 'v' + version;
  const existing = fs.readdirSync(folder).filter(n => n[0] === 'v' && versionPattern.test(n.slice(1)));
  const newest = existing.sort((a,b) => a.localeCompare(b, 'en', {numeric:true})).at(-1);
  if (newest && newest.localeCompare(name, 'en', {numeric:true}) >= 0) {
    throw Error('Ya existe ' + newest + ' en ' + folder + '. Revisá la última entrega antes de continuar.');
  }
  return path.join(folder,name);
}

function prepare(args) {
  process.chdir(root);
  const remoteFlag = args.indexOf('--drive');
  let sync;
  if (remoteFlag >= 0) {
    const [flag, folder] = args.splice(remoteFlag,2);
    if (!folder || !path.isAbsolute(folder) || !fs.statSync(folder).isDirectory()) {
      throw Error(flag + ' requiere la ruta completa de la carpeta sincronizada de Miga Bistró.');
    }
    sync = fs.realpathSync(folder);
  }
  if (args.length > 1) throw Error('Indicá un solo tipo de incremento.');
  const original = fs.readFileSync('package.json','utf8');
  const pkg = JSON.parse(original);
  const version = nextVersion(pkg.version,args[0]);
  const tag = 'v' + version;
  const base = path.resolve('dist','entregas');
  fs.mkdirSync(base,{recursive:true});
  const destination = checkDestination(base, version);
  if (sync) checkDestination(sync,version);
  fs.mkdirSync('.work',{recursive:true});
  const stage = fs.mkdtempSync(path.resolve('.work','entrega-'));
  const run = (cmd,params) => execFileSync(cmd,params,{stdio:'inherit',windowsHide:true});
  const changed = pkg.version !== version;
  try {
    if (changed) fs.writeFileSync('package.json', JSON.stringify({...pkg,version},null,2)+'\n');
    run(process.execPath,['tools/catalog.cjs']);
    const tests = fs.readdirSync('tests').filter(f => f.endsWith('.test.cjs')).map(f => 'tests/' + f);
    run(process.execPath,['--test',...tests]);
    run(process.execPath,['tools/windows.cjs']);
    const files = ['Proyecto','Windows-x64'].map(kind => 'Miga-Bistro-'+tag+'-'+kind+'.zip');
    // El tar incluido en Windows crea los ZIP con nombres Unicode. La lista
    // evita empaquetar el repositorio, perfiles, sesiones y cachés de trabajo.
    const pack = (file, base, entries) => run('tar.exe', [
      '-a','-cf',path.join(stage,file),'--options','zip:hdrcharset=UTF-8','-C',base,...entries
    ]);
    pack(files[0],root,[
      '.gitignore','.github','Actualizar y jugar.cmd','Preparar entrega.cmd','Miga.code-workspace','package.json',
      'README.md','DESIGN.md','build.cjs','index.html','src','assets','audio','data','desktop','fonts','generated',
      'tests','tools',...fs.existsSync('dist/Referencias')?['dist/Referencias']:[],
      'Vista-previa.png','Editor.png','Visitas.png'
    ]);
    pack(files[1],path.join(root,'dist'),['Miga-Bistro']);
    const hashes = files.map(f => crypto.createHash('sha256').update(fs.readFileSync(path.join(stage,f))).digest('hex')+'  '+f);
    const note = [
      'Miga Bistró · '+tag, '',
      'Para continuar el desarrollo, extraé '+files[0]+'. Abrí README.md y Miga.code-workspace.',
      'Para jugar en Windows, extraé '+files[1]+' y abrí Miga-Bistro.exe.',
      '',
      'Próxima entrega',
      'Partí de la versión más reciente de Drive. Cerrá el juego y ejecutá Preparar entrega.cmd.',
      'Subí la carpeta vX.Y.Z que se genera en dist/entregas junto a las versiones anteriores.',
      'Si ya hay una versión igual o posterior, integrá primero los cambios de tu compañero.',
      driveUrl,'','SHA-256',...hashes,''
    ];
    fs.writeFileSync(path.join(stage,'LEEME-'+tag+'.txt'),'\uFEFF'+note.join('\r\n'));
    fs.renameSync(stage,destination);
  } catch (err) {
    if (changed) fs.writeFileSync('package.json',original);
    throw err;
  }
  console.log('Entrega creada en '+destination);
  if (sync) {
    const target = checkDestination(sync,version);
    fs.mkdirSync(target);
    for (const file of fs.readdirSync(destination)) {
      fs.copyFileSync(path.join(destination,file),path.join(target,file),fs.constants.COPYFILE_EXCL);
    }
    console.log('Copiada a '+target+'. Verificá que Drive termine de sincronizar.');
  } else console.log('Subí la carpeta completa a '+driveUrl);
}

module.exports = {nextVersion, checkDestination};
if (require.main === module) {
  try { prepare(process.argv.slice(2)); }
  catch (err) { console.error(err.message); process.exitCode = 1; }
}
