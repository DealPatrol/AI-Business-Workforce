import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const extensionDir = path.join(root, 'chrome-extension');
const distDir = path.join(extensionDir, 'dist');
const zipPath = path.join(distDir, 'are-you-the-answer.zip');

/** Files that belong in the Chrome Web Store package. Paths are relative to chrome-extension/. */
export const EXTENSION_ZIP_FILES = [
  'manifest.json',
  'popup.html',
  'popup.css',
  'popup.js',
  'check.mjs',
  'privacy.html',
  'icons/icon16.png',
  'icons/icon32.png',
  'icons/icon48.png',
  'icons/icon128.png',
];

const isDirect = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirect) {
  for (const file of EXTENSION_ZIP_FILES) {
    if (!existsSync(path.join(extensionDir, file))) {
      console.error(`Missing chrome-extension/${file}`);
      process.exit(1);
    }
  }

  mkdirSync(distDir, { recursive: true });
  rmSync(zipPath, { force: true });

  const zip = spawnSync('zip', ['-X', '-q', zipPath, ...EXTENSION_ZIP_FILES], { cwd: extensionDir });
  if (zip.status !== 0) {
    const detail = zip.stderr?.toString() || zip.error?.message || 'zip failed';
    console.error(detail);
    process.exit(zip.status || 1);
  }

  console.log(zipPath);
}
