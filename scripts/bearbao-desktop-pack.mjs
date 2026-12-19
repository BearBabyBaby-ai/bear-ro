// 熊寶倖存者單機版：在網站裡放 desktop/version.json、素材清單、程式更新包 site.zip
// 用法：node scripts/bearbao-desktop-pack.mjs <網站資料夾>
import {mkdir, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const site = process.argv[2];
if (!site) throw Error('缺網站資料夾');
const dir = join(site, 'desktop');
await mkdir(dir, {recursive: true});
const v = (process.env.GITHUB_SHA || 'local').slice(0, 7) + '-' + new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
await writeFile(join(dir, 'version.json'), JSON.stringify({v}));
// 素材清單（三個素材網站）
const list = [];
for (let p = 0; p < 3; p++) {
  const r = await fetch(`https://api.github.com/repos/BearBabyBaby-ai/bear-ro-assets${p + 1}/git/trees/main?recursive=1`, {headers: process.env.GH_TOKEN ? {authorization: 'Bearer ' + process.env.GH_TOKEN} : {}});
  if (!r.ok) { console.warn('素材清單讀不到', p + 1, r.status); continue; }
  const j = await r.json();
  for (const t of j.tree) if (t.type === 'blob' && t.path.startsWith('assets/')) list.push([t.path, t.size, p]);
}
await writeFile(join(dir, 'assets-list.json'), JSON.stringify(list));
// 程式更新包（不含素材、不含自己）
execFileSync('zip', ['-qr', join('desktop', 'site.zip'), '.', '-x', 'desktop/site.zip', 'assets/*'], {cwd: site});
console.log('單機版更新包', v, '素材', list.length, '個');
