// Build an asset-serving Worker without embedding runtime secrets in source.
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve('dist');
const files = {};
async function walk(dir) {
  for (const entry of await readdir(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (entry.name !== 'server') await walk(full); continue; }
    const relative = path.relative(root, full).split(path.sep).join('/');
    files['/' + relative] = (await readFile(full)).toString('base64');
  }
}
await walk(root);
const runtime = await readFile('worker/sites-runtime.mjs', 'utf8');
await mkdir(path.join(root, 'server'), {recursive: true});
await writeFile(path.join(root, 'server/index.js'), `const ASSETS = ${JSON.stringify(files)};\n${runtime}`);
