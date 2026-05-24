import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { spawn } from 'node:child_process';

const foldersToCheck = ['scripts', 'src'];

async function collectJavaScriptFiles(folder) {
  const entries = await readdir(folder, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const path = join(folder, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await collectJavaScriptFiles(path)));
    } else if (path.endsWith('.js') || path.endsWith('.mjs')) {
      files.push(path);
    }
  }

  return files;
}

async function checkFile(file) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['--check', file], { stdio: 'inherit' });
    child.on('exit', (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`Syntax check failed for ${file}`));
    });
  });
}

const files = [];

for (const folder of foldersToCheck) {
  files.push(...(await collectJavaScriptFiles(folder)));
}

for (const file of files) {
  await checkFile(file);
}

console.log(`Checked ${files.length} JavaScript files.`);
