'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const ROOT = join(__dirname, '..');
const readRoot = (...pathParts) =>
  readFileSync(join(ROOT, ...pathParts), 'utf8').replace(/\r\n/g, '\n');

const BUILDER_YAML = readRoot('electron-builder.yaml');
const RELEASE_WORKFLOW = readRoot('.github', 'workflows', 'build.yml');

const sectionValue = (sectionName, key) => {
  const lines = BUILDER_YAML.split('\n');
  const sectionStart = lines.indexOf(`${sectionName}:`);
  assert.notEqual(sectionStart, -1, `${sectionName} section not found`);

  for (let index = sectionStart + 1; index < lines.length; index++) {
    const line = lines[index];
    if (/^\S/.test(line)) {
      break;
    }
    const match = line.match(new RegExp(`^  ${key}:\\s*(\\S+)\\s*$`));
    if (match) {
      return match[1];
    }
  }

  assert.fail(`${key} not found in ${sectionName}`);
};

test('Windows release builds x64 portable artifact', () => {
  assert.equal(
    sectionValue('portable', 'artifactName'),
    'Super-Productivity-Portable-x64.${ext}',
  );
});

test('Windows workflow builds x64 portable exe and zip layout', () => {
  assert.match(RELEASE_WORKFLOW, /electron-builder --win --x64 --publish never/);
  assert.match(RELEASE_WORKFLOW, /node tools\/build-windows-portable\.js \.tmp\/app-builds/);
  assert.match(RELEASE_WORKFLOW, /Super-Productivity-Portable-x64\.zip/);
  assert.match(RELEASE_WORKFLOW, /Super-Productivity-Portable-x64\.exe/);
});

test('build-windows-portable.js exports expected helpers and builds valid ICO header', () => {
  const { buildIcoFromPngs, buildWindowsPortableLayout } = require('./build-windows-portable.js');
  assert.equal(typeof buildWindowsPortableLayout, 'function');
  const ico = buildIcoFromPngs([
    join(ROOT, 'build', 'icons', '16x16.png'),
    join(ROOT, 'build', 'icons', '32x32.png'),
    join(ROOT, 'build', 'icons', '256x256.png'),
  ]);
  assert.equal(ico.readUInt16LE(0), 0);
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 3);
});

const { mkdtempSync, mkdirSync, existsSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');

test('Windows workflow prunes non-zh/en dist files and verifies app.asar requires', () => {
  assert.match(RELEASE_WORKFLOW, /node tools\/prune-win-dist\.js \.tmp\/angular-dist/);
  assert.match(
    RELEASE_WORKFLOW,
    /node tools\/verify-electron-requires\.js \.tmp\/app-builds\/win-unpacked\/resources\/app\.asar/,
  );
});

test('pruneWinDist keeps en/zh/zh-tw i18n and removes maps, other locales, and PWA assets', (t) => {
  const { pruneWinDist } = require('./prune-win-dist.js');
  const distDir = mkdtempSync(join(tmpdir(), 'sp-prune-dist-'));
  t.after(() => rmSync(distDir, { recursive: true, force: true }));

  const browserDir = join(distDir, 'browser');
  const i18nDir = join(browserDir, 'assets', 'i18n');
  mkdirSync(i18nDir, { recursive: true });
  writeFileSync(join(browserDir, 'main.js'), 'ok');
  writeFileSync(join(browserDir, 'main.js.map'), 'map');
  writeFileSync(join(browserDir, 'ngsw.json'), '{}');
  writeFileSync(join(i18nDir, 'en.json'), '{}');
  writeFileSync(join(i18nDir, 'zh.json'), '{}');
  writeFileSync(join(i18nDir, 'zh-tw.json'), '{}');
  writeFileSync(join(i18nDir, 'de.json'), '{}');

  pruneWinDist(distDir);

  assert.equal(existsSync(join(browserDir, 'main.js')), true);
  assert.equal(existsSync(join(browserDir, 'main.js.map')), false);
  assert.equal(existsSync(join(browserDir, 'ngsw.json')), false);
  assert.equal(existsSync(join(i18nDir, 'en.json')), true);
  assert.equal(existsSync(join(i18nDir, 'zh.json')), true);
  assert.equal(existsSync(join(i18nDir, 'zh-tw.json')), true);
  assert.equal(existsSync(join(i18nDir, 'de.json')), false);
});

test('afterPack.pruneWindowsUnpacked keeps en-US/zh-CN/zh-TW paks and removes licenses', async (t) => {
  const { pruneWindowsUnpacked } = require('./afterPack.js');
  const appOutDir = mkdtempSync(join(tmpdir(), 'sp-prune-win-'));
  t.after(() => rmSync(appOutDir, { recursive: true, force: true }));

  const localesDir = join(appOutDir, 'locales');
  mkdirSync(localesDir, { recursive: true });
  writeFileSync(join(localesDir, 'en-US.pak'), 'pak');
  writeFileSync(join(localesDir, 'zh-CN.pak'), 'pak');
  writeFileSync(join(localesDir, 'zh-TW.pak'), 'pak');
  writeFileSync(join(localesDir, 'fr.pak'), 'pak');
  writeFileSync(join(appOutDir, 'LICENSES.chromium.html'), 'license');

  await pruneWindowsUnpacked(appOutDir);

  assert.equal(existsSync(join(localesDir, 'en-US.pak')), true);
  assert.equal(existsSync(join(localesDir, 'zh-CN.pak')), true);
  assert.equal(existsSync(join(localesDir, 'zh-TW.pak')), true);
  assert.equal(existsSync(join(localesDir, 'fr.pak')), false);
  assert.equal(existsSync(join(appOutDir, 'LICENSES.chromium.html')), false);
});
