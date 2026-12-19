/**
 * Gera o instalador Windows (NSIS) com o Electron Builder.
 *
 * No Windows o processo é o padrão. Em Linux/macOS, o electron-builder normalmente
 * executa um instalador temporário via Wine apenas para extrair o desinstalador.
 * Ele já possui um extrator em JavaScript puro (UninstallerReader), usado no macOS
 * moderno; aqui ativamos esse mesmo caminho fora do Windows, dispensando o Wine.
 */
const path = require('node:path');

if (process.platform !== 'win32') {
  const macosVersion = require('app-builder-lib/out/util/macosVersion');
  macosVersion.isMacOsCatalina = () => true;
}

const builder = require('electron-builder');

const extraArgs = process.argv.slice(2);
const target = extraArgs.includes('--dir') ? 'dir' : 'nsis';

builder
  .build({
    projectDir: path.resolve(__dirname, '..'),
    targets: builder.Platform.WINDOWS.createTarget(target, builder.Arch.x64),
    publish: 'never',
  })
  .then((files) => {
    console.log('\nArquivos gerados:');
    for (const f of files) console.log('  ' + f);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
