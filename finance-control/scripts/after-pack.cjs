/**
 * Depois de empacotar (antes de gerar o instalador): grava o ícone e as informações de versão
 * no FinanceControl.exe. Usa resedit (JavaScript puro), então funciona também ao gerar o
 * instalador fora do Windows, sem Wine.
 */
const fs = require('node:fs');
const path = require('node:path');

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== 'win32') return;
  const ResEdit = await import('resedit');
  const PELibrary = await import('pe-library');

  const info = context.packager.appInfo;
  const exeName = fs.readdirSync(context.appOutDir).find((f) => /\.exe$/i.test(f) && !/^(elevate|uninstall)/i.test(f));
  if (!exeName) throw new Error(`Executável não encontrado em ${context.appOutDir}`);
  const exePath = path.join(context.appOutDir, exeName);
  const iconPath = path.join(context.packager.info.buildResourcesDir, 'icon.ico');

  const exe = PELibrary.NtExecutable.from(fs.readFileSync(exePath), { ignoreCert: true });
  const res = PELibrary.NtExecutableResource.from(exe);

  // Ícone: substitui o grupo de ícones padrão do Electron.
  const iconFile = ResEdit.Data.IconFile.from(fs.readFileSync(iconPath));
  const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
  const target = groups[0] ?? { id: 1, lang: 1033 };
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(
    res.entries,
    target.id,
    target.lang,
    iconFile.icons.map((i) => i.data),
  );

  // Informações de versão (Propriedades > Detalhes no Windows).
  const [major = 0, minor = 0, patch = 0] = String(info.version).split('.').map((n) => Number.parseInt(n, 10) || 0);
  const versions = ResEdit.Resource.VersionInfo.fromEntries(res.entries);
  const vi = versions[0] ?? ResEdit.Resource.VersionInfo.createEmpty();
  vi.setFileVersion(major, minor, patch, 0);
  vi.setProductVersion(major, minor, patch, 0);
  const langs = vi.getAllLanguagesForStringValues();
  const targets = langs.length ? langs : [{ lang: 1046, codepage: 1200 }];
  for (const lang of targets) {
    vi.setStringValues(lang, {
      CompanyName: info.companyName || 'Finance Control',
      FileDescription: info.productName,
      ProductName: info.productName,
      InternalName: info.productName,
      OriginalFilename: exeName,
      LegalCopyright: info.copyright || '',
      FileVersion: `${major}.${minor}.${patch}.0`,
      ProductVersion: info.version,
    });
  }
  vi.outputToResourceEntries(res.entries);

  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate()));
  console.log(`  • ícone e versão gravados em ${exeName}`);
};
