#!/usr/bin/env node
'use strict';

/**
 * Prunes non-Windows, non-Chinese/English, and dev/PWA-only files from the
 * Angular production output (.tmp/angular-dist) before electron-builder packs
 * app.asar. Leaves source files in git untouched so upstream merges and
 * tools/test-lng-files.js stay clean.
 */

const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_DIST_DIR = path.join(__dirname, '..', '.tmp', 'angular-dist');
const KEPT_I18N_FILES = new Set(['en.json', 'zh.json', 'zh-tw.json']);

const PWA_FILES_TO_REMOVE = [
  'ngsw-worker.js',
  'ngsw.json',
  'safety-worker.js',
  'worker-basic.js',
  'sw.js',
  'manifest.json',
];

const EXTRA_ASSETS_TO_REMOVE = [
  'android-oauth-callback.html',
  'test-plugin.zip',
  'create-test-plugin-zip.js',
  'example-plugin-exec-action.js',
];

const EXTRA_ICONS_TO_REMOVE = [
  'apple-touch-icon.png',
  'safari-pinned-tab.svg',
  'mstile-150x150.png',
  'browserconfig.xml',
];

const removeEntry = (targetPath, stats) => {
  if (!fs.existsSync(targetPath)) {
    return;
  }
  const st = fs.statSync(targetPath);
  if (st.isDirectory()) {
    for (const child of fs.readdirSync(targetPath)) {
      removeEntry(path.join(targetPath, child), stats);
    }
    fs.rmdirSync(targetPath);
  } else {
    stats.bytes += st.size;
    stats.files += 1;
    fs.unlinkSync(targetPath);
  }
};

const removeSourceMaps = (dir, stats) => {
  if (!fs.existsSync(dir)) {
    return;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      removeSourceMaps(full, stats);
    } else if (entry.isFile() && entry.name.endsWith('.map')) {
      removeEntry(full, stats);
    }
  }
};

const pruneWinDist = (distDir = DEFAULT_DIST_DIR) => {
  const stats = { files: 0, bytes: 0 };
  if (!fs.existsSync(distDir)) {
    console.warn(`[prune-win-dist] Directory not found: ${distDir}`);
    return stats;
  }

  // 1. Remove all source maps (*.map)
  removeSourceMaps(distDir, stats);

  const browserDir = path.join(distDir, 'browser');
  const assetsDir = path.join(browserDir, 'assets');

  // 2. Keep only English & Chinese i18n JSON files
  const i18nDir = path.join(assetsDir, 'i18n');
  if (fs.existsSync(i18nDir)) {
    for (const entry of fs.readdirSync(i18nDir, { withFileTypes: true })) {
      if (
        entry.isFile() &&
        entry.name.endsWith('.json') &&
        !KEPT_I18N_FILES.has(entry.name)
      ) {
        removeEntry(path.join(i18nDir, entry.name), stats);
      }
    }
  }

  // 3. Remove Electron-unused PWA / Service Worker files
  for (const name of PWA_FILES_TO_REMOVE) {
    removeEntry(path.join(browserDir, name), stats);
  }

  // 4. Remove mobile/dev-only assets & api-test-plugin
  for (const name of EXTRA_ASSETS_TO_REMOVE) {
    removeEntry(path.join(assetsDir, name), stats);
  }
  removeEntry(path.join(assetsDir, 'bundled-plugins', 'api-test-plugin'), stats);

  // 5. Remove non-Windows browser/mobile icons
  const iconsDir = path.join(assetsDir, 'icons');
  for (const name of EXTRA_ICONS_TO_REMOVE) {
    removeEntry(path.join(iconsDir, name), stats);
  }

  const mib = (stats.bytes / (1024 * 1024)).toFixed(2);
  console.log(
    `[prune-win-dist] Removed ${stats.files} unnecessary file(s), reclaimed ${mib} MiB`,
  );
  return stats;
};

if (require.main === module) {
  try {
    pruneWinDist(process.argv[2] || DEFAULT_DIST_DIR);
  } catch (err) {
    console.error(`ERROR: ${err.stack || err.message}`);
    process.exitCode = 1;
  }
}

module.exports = {
  KEPT_I18N_FILES,
  pruneWinDist,
};
