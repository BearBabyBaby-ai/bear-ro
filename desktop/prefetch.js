// 熊寶倖存者單機版：背景執行緒把全部素材下載到電腦（不占用視窗，下載中照樣能玩）
const {parentPort, workerData} = require('node:worker_threads');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const {Readable} = require('node:stream');
const {pipeline} = require('node:stream/promises');
const {list, dir, base} = workerData;
const fileOf = rel => path.join(dir, ...rel.split('/'));
const url = (rel, part) => base + (part + 1) + '/' + rel.split('/').map(encodeURIComponent).join('/');
(async () => {
  const need = [];
  let have = 0;
  for (const [rel, size, part] of list) {
    try { const st = await fsp.stat(fileOf(rel)); if (!size || st.size === size) { have++; continue; } } catch {}
    need.push([rel, part]);
  }
  const total = list.length;
  parentPort.postMessage({have, total, fail: 0, bytes: 0, need: need.length});
  let i = 0, fail = 0, bytes = 0, need0 = need.length;
  const one = async () => {
    while (i < need.length) {
      const [rel, part] = need[i++];
      const file = fileOf(rel);
      try {
        const r = await fetch(url(rel, part));
        if (!r.ok || !r.body) throw Error(String(r.status));
        await fsp.mkdir(path.dirname(file), {recursive: true});
        const tmp = file + '.part' + Math.random().toString(36).slice(2);
        await pipeline(Readable.fromWeb(r.body), fs.createWriteStream(tmp));
        await fsp.rename(tmp, file);
        have++; try { bytes += (await fsp.stat(file)).size; } catch {}
      } catch { fail++; }
      if ((have + fail) % 10 === 0) parentPort.postMessage({have, total, fail, bytes, need: need0});
    }
  };
  await Promise.all(Array.from({length: 6}, one));
  parentPort.postMessage({have, total, done: true, fail, bytes, need: need0});
})();
