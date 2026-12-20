import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const distDir = path.resolve('dist');
if (!fs.existsSync(distDir)) {
  throw new Error('dist/ not found. Run `npm run build` first.');
}

const remoteUrl = execSync('git remote get-url origin', { encoding: 'utf8' }).trim();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gh-pages-deploy-'));

try {
  fs.cpSync(distDir, tmpDir, { recursive: true });
  const run = (cmd) => execSync(cmd, { cwd: tmpDir, stdio: 'inherit' });
  run('git init -b gh-pages');
  run('git add -A');
  run('git commit -m "Deploy React build to GitHub Pages"');
  run(`git remote add origin "${remoteUrl}"`);
  run('git push --force origin gh-pages');
  console.log('Successfully deployed dist/ to gh-pages branch.');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
