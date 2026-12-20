// 熊寶 Windows 單機版：test（Linux 開程式載入網頁版）、build（打包 Windows 安裝檔並放到 GitHub 下載頁）
import {execSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {existsSync, readdirSync, readFileSync} from 'node:fs';
const run = (cmd, opt = {}) => execSync(cmd, {stdio: 'inherit', ...opt});
const cmd = process.argv[2];
const desk = fileURLToPath(new URL('../desktop/', import.meta.url));
if (cmd === 'test') {
  run('npm install --no-audit --no-fund', {cwd: desk});
  run('sudo apt-get update -qq && sudo apt-get install -y -qq xvfb libnss3 libatk-bridge2.0-0 libgtk-3-0 libgbm1 libasound2t64 >/dev/null');
  const shot = process.env.RUNNER_TEMP + '/desktop-shot.jpg';
  run('xvfb-run -a -s "-screen 0 1366x820x24" npx electron . --no-sandbox', {cwd: desk, env: {...process.env, BEARRO_SHOT: shot}});
  if (existsSync(shot)) console.log('@@img desktop 0 ' + readFileSync(shot).toString('base64'));
} else if (cmd === 'build') {
  const n = process.env.GITHUB_RUN_NUMBER || '0';
  run('npm install --no-audit --no-fund', {cwd: desk});
  run(`npm version --no-git-tag-version 1.1.${n}`, {cwd: desk});
  { const env = {...process.env}; delete env.GH_TOKEN; delete env.GITHUB_TOKEN; run('npx electron-builder --win nsis --publish never', {cwd: desk, env}); }
  if (process.env.GITHUB_REF_NAME !== 'main') { console.log('不是 main，不放下載頁'); process.exit(0); }
  const f = readdirSync(join(desk, 'dist')).find(x => x.endsWith('.exe'));
  run(`gh release create "desktop-v1.1.${n}" "dist/${f}" -R "${process.env.GITHUB_REPOSITORY}" --title "熊寶倖存者 Windows 單機版 1.1.${n}" --notes "與網頁版相同：開啟就是熊寶RO網頁版最新版本，同一套帳號與存檔。" --latest`, {cwd: desk});
} else { console.error('用法：test | build'); process.exit(1); }
