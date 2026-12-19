// 熊寶模式：把私服程式（privserver-code 分支）＋熊寶覆蓋檔組成要發布的網站
// 用法：node scripts/bearbao-build-site.mjs <私服程式資料夾> <輸出資料夾>
import {readFile, writeFile, cp, rm, mkdir, readdir} from 'node:fs/promises';
import {join} from 'node:path';
const [SRC, OUT] = process.argv.slice(2);
if (!SRC || !OUT) throw Error('用法：node scripts/bearbao-build-site.mjs <私服程式資料夾> <輸出資料夾>');
const OVERLAY = new URL('../bearbao-site/', import.meta.url).pathname;
const V = Date.now().toString(36);
const SKIP = new Set(['mirror-files.tsv', 'mirror-report.md', 'bearbao-split.mjs', 'online-lobby.js', 'manifest.json', 'maps-packed.json', 'field-data.json', 'mobdefs-extra.json', '.git']);
await rm(OUT, {recursive: true, force: true}); await mkdir(OUT, {recursive: true});
for (const e of await readdir(SRC)) if (!SKIP.has(e)) await cp(join(SRC, e), join(OUT, e), {recursive: true});
await cp(OVERLAY, OUT, {recursive: true});
const map = JSON.parse(await readFile(join(SRC, 'bearbao-assets-map.json'), 'utf8'));
const fail = m => { console.error('組網站失敗：' + m); process.exit(1); };

// ---- index.html ----
let html = await readFile(join(SRC, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/g)].map(m => m[0]);
let removed = 0;
for (const s of scripts) {
  const inline = !/\ssrc=/.test(s.slice(0, s.indexOf('>')));
  // 會清掉存檔的程式、紅色錯誤框、連私服自己伺服器的大廳
  if ((inline && /localStorage\.removeItem/.test(s) && /reset|removeItem\(k\)/.test(s)) || (inline && /addEventListener\('error'/.test(s) && /2147483647/.test(s))) { html = html.replace(s, ''); removed++; }
  else if (/online-lobby\.js/.test(s)) { html = html.replace(s, `<script type="module" src="./bearbao-lobby.js?v=${V}"></script>`); removed++; }
}
if (!html.includes('bearbao-lobby.js')) fail('找不到原本的大廳程式位置');
if (/ro-player-reset|online-lobby/.test(html)) fail('還有清存檔或私服大廳程式');
// 只允許連熊寶自己的素材網站與熊寶的 Google 雲端程式，其他伺服器一律擋掉
const ASSET = 'https://bearbabybaby-ai.github.io';
const csp = ["default-src 'self'", "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com", `img-src 'self' data: blob: ${ASSET}`, `media-src 'self' data: blob: ${ASSET}`,
  `connect-src 'self' data: blob: ${ASSET} https://script.google.com https://script.googleusercontent.com https://fonts.googleapis.com https://fonts.gstatic.com`,
  "worker-src 'self' blob:", "frame-src 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join('; ');
const head = `<meta http-equiv="Content-Security-Policy" content="${csp}" />\n    <script src="./bearbao-mode.js?v=${V}"></script>\n    <script src="./bearbao-game.js?v=${V}"></script>`;
html = html.replace(/<meta charset="UTF-8"\s*\/?>/i, m => m + '\n    ' + head);
if (!html.includes('Content-Security-Policy')) fail('沒有加到連線限制');
html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>熊寶倖存者</title>');
html = html.replace(/<meta (name|property)="(description|og:[a-z]+|twitter:[a-z]+)"[^>]*>\s*/g, '');
html = html.replace('</head>', `  <link rel="stylesheet" href="./bearbao-mode.css?v=${V}">\n  </head>`);
const logo = `<div class="sp-logo bb-logo"><div class="bb-logo-row"><img class="bb-bear" src="app-icons/bearbao.png" alt="熊寶" /><div class="bb-title"><span class="bb-big">熊寶</span><b class="bb-ribbon">倖存者</b></div></div><small class="bb-sub">熊寶模式・RO Survivors</small></div>`;
const before = html;
html = html.replace(/<div class="sp-logo">[\s\S]*?<div class="sp-tags">[\s\S]*?<\/div>\s*<\/div>/, logo);
if (html === before) fail('找不到首頁標題');
html = html.replace(/[\u200b-\u200d\u2060\ufeff]/g, '');
await writeFile(join(OUT, 'index.html'), html);

// ---- 熊寶：解開主程式字串，套用熊寶的遊戲修改（找不到就跳過並記下，不讓網站壞掉） ----
import {deob} from './bearbao-deob.mjs';
const bbLog = [];
async function bbPatchFile(match, fn) {
  for (const f of await readdir(join(OUT, 'build'))) {
    if (!match.test(f)) continue;
    const file = join(OUT, 'build', f);
    let js = await readFile(file, 'utf8');
    const d = deob(js); if (!d.n) continue; js = d.code;
    js = fn(js, f);
    await writeFile(file, js);
    bbLog.push(f + ' 解開字串 ' + d.n);
  }
}
function bbRep(js, name, re, to) {
  const before = js; js = js.replace(re, to);
  bbLog.push((js === before ? '✗ ' : '✓ ') + name);
  return js;
}
await bbPatchFile(/^soul_linker-.*\.js$/, js => {
  // 底下技能格預設 6 格（二轉以上 7 格）
  { const jm = js.match(/if\(!(\w+)\["some"\]\(\w+=>\w+\['id'\]==="guillotine_cross"\)\)/); js = bbRep(js, '職業資料', jm ? /(\}catch\(\w+\)\{console\[["']error["']\]\('三轉職業登錄失敗')/ : /@@none@@/, jm ? 'globalThis.bbJobs=()=>' + jm[1] + ';$1' : ''); }
  js = bbRep(js, '技能格 6', /const (\w+)=0x4;function (\w+)\((\w+)=0x1\)\{return \3>=0x2\?\1\+0x1:\1;\}/, (m, a, f, r) => `const ${a}=0x6;function ${f}(${r}=0x1){return ${r}>=0x2?${a}+0x1:${a};}`);
  // 卡片資料給卡片合成師用
  js = bbRep(js, '卡片資料', /(,(\w+)=\{\};)(function (\w+)\(\w+,\w+,\w+,\w+,\w+\)\{\2\[\w+\]=\{'id':)/, '$1globalThis.bbCardDefs=$2;globalThis.bbCardDe=(...a)=>$4(...a);$3');
  // 素質上限改為無上限（熊寶 12/19）
  js = bbRep(js, '素質無上限', /const (\w+)=0x1,(\w+)=0x63,(\w+)=0x30;/, 'const $1=0x1,$2=0x3b9aca00,$3=0x30;');
  // 轉生額外素質點
  js = bbRep(js, '轉生素質點', /function (\w+)\((\w+),(\w+)\)\{return (\w+)\(\2\)-(\w+)\['reduce'\]/, (m, f, l, s, d, h) => `function ${f}(${l},${s}){return ${d}(${l})+(globalThis.bbStatBonus?globalThis.bbStatBonus():0)-${h}['reduce']`);
  return js;
});
await bbPatchFile(/^main-.*\.js$/, js => {
  // 周目：怪物強度依周目加成
  js = bbRep(js, '周目強度', /(this\[["']mobDmg["']\]=this\[["']difficulty["']\]\[["']easy["']\]===0x1\?this\[["']difficulty["']\]\[["']damage["']\]\*\w+:this\[["']difficulty["']\]\[["']damage["']\]),/, '$1,this.bbLap=(globalThis.bbLapPick?globalThis.bbLapPick(this["stageId"]):1)||1,this["mobHp"]*=globalThis.bbLapHp?globalThis.bbLapHp(this.bbLap):1,this["mobDmg"]*=globalThis.bbLapDmg?globalThis.bbLapDmg(this.bbLap):1,');
  // 周目：過關記錄
  js = bbRep(js, '周目過關', /(\(this\["closeAt"\]=this\['lootUntil'\]=this\['time'\]\+\w+,)/, '$1(globalThis.bbLapWin&&globalThis.bbLapWin(this)),');
  // 周目：記下難度視窗是哪一關
  js = bbRep(js, '周目選關', /const (\w+)=!(\w+),(\w+)=!!\(\((\w+)=(\w+)\[(\w+)\]\)!=null&&\4\["season"\]\)/, (m, ...g) => `globalThis.bbDiffStage=${g[5]};` + m);
  // 轉生：每局放逐、重抽、專注次數
  js = bbRep(js, '轉生次數', /(W\["perksLeft"\]=\w+\?\{[^}]*\}:(\w+)==="training"\?[^:]*?\]\)\):)(\w+)\(\),W\["perksMax"\]/, (m, a, st, f) => `${a}(globalThis.bbPerks?globalThis.bbPerks(${f}(),${st}):${f}()),W["perksMax"]`);
  js = bbRep(js, '關卡角色', /(\w+)\((\w+),(\w+)\["job"\]\),W\["perksLeft"\]=/, (m, f, s, c) => `${f}(${s},${c}["job"]),globalThis.bbRunChar=${c}&&${c}.id,W["perksLeft"]=`);
  // 所有裝備、卡片預設顯示 GS（背包格、卡片格、卡冊）
  js = bbRep(js, '背包顯示GS', /(return Jn\((\w+),(\w+)\["uid"\]\)[\s\S]{0,900}?\[["']concat["']\]\(TM\(\3\)),"<\/div>"\);\}\)/, (m, a, c, it) => `${a},"<span class=\\"bb-gs\\">GS "+Xo(${it},${c}["job"])+"</span></div>");})`);
  js = bbRep(js, '卡片顯示GS', /(\(\{id:(\w+),n:(\w+)\}\)=>"<div class=\\"item-cell card-cell"[\s\S]{0,400}?)\["concat"\]\(\3,"<\/span><\/div>"\)/, (m, a, id, n) => { const job = (js.slice(Math.max(0, js.indexOf(m) - 500), js.indexOf(m)).match(/Wl\(\w+\['id'\],(\w+)\["job"\]\)/) || [])[1]; return job ? `${a}["concat"](${n},"</span><span class=\\"bb-gs\\">GS "+U5(${id},${job}["job"])+"</span></div>")` : m; });
  js = bbRep(js, '卡冊顯示GS', /(\w+)\?"<span class=\\"gs\\">GS <b>"\["concat"\]\((U5\(\w+\['id'\],\w+\["job"\]\)),"<\/b><\/span>"\):''/, (m, f, g) => `"<span class=\\"gs\\">GS <b>"["concat"](${g},"</b></span>")`);
  // 給熊寶功能用的帳號存取
  js = bbRep(js, '帳號存取', "window['roCharById']=st;", "window['roCharById']=st;window.bbAcc={get:()=>Pt(),set:a=>Yo(a),fresh:c=>{try{YI(c);}catch(e){}return c;},save:c=>io(c)};window.bbTip={item:(i,x)=>typeof gl=='function'?gl(i,x||''):'',card:(c,x)=>typeof rd=='function'?rd(c,x||''):''};");
  const mk = js.match(/\{\.\.\.(\w+)\((\w+)\[0x0\],(\w+)\[\2\[0x0\]\]\["cardSlots"\]\|\|0x0\)/);
  js = bbRep(js, '物品產生', 'window["roGMGive"]=', mk ? `window.bbMk=(id,o)=>({...${mk[1]}(id,(${mk[3]}[id]||{})["cardSlots"]||0x0),...(o||{})}),window.bbItems=${mk[3]},window["roGMGive"]=` : 'window["roGMGive"]=');
  // 切到背景也繼續跑：背景計時不再限連線模式、切走不自動暫停
  js = bbRep(js, '背景執行', /if\(!document\['hidden'\]\|\|!W\|\|!Ot\|\|(\w+)\|\|(\w+)\)return;try\{W\["advance"\]\((\w+)\*(\w+)\),Ot\["update"\]\(\3\);\}/, 'if(!document[\'hidden\']||!W||$1||$2)return;try{W["advance"]($3*$4),Ot&&Ot["update"]($3);}');
  js = bbRep(js, '背景不暫停', /document\["hidden"\]&&(\w+)\["autoPause"\]&&/, 'document["hidden"]&&!1&&$1["autoPause"]&&');
  // 戰利品倍率：滑桿超過原上限也照比例加，不再封頂
  js = bbRep(js, '戰利品倍率', /Math\["min"\]\((\w+),(\w+)\["soloMax"\]\)-\2\["max"\]\)/, '$1-$2["max"])');
  // 倍速不被每格上限卡住（原本每格最多 5 步，x3 會反而變慢）
  js = bbRep(js, '倍速每格上限', /(this\["stepAcc"\]=Math\["min"\]\(this\["stepAcc"\]\+\w+,(\w+)\['STEP'\]\*)0x5\)/, '$10x5*Math["max"](0x1,globalThis.bbSpeedGet?globalThis.bbSpeedGet():0x1))');
  // 物品掉落頻道：撿到東西也記到左下角
  js = bbRep(js, '掉落頻道', /'onLoot':\((\w+),(\w+)\)=>/, "'onLoot':($1,$2)=>void(globalThis.bbDrop&&globalThis.bbDrop($1,$2))||");
  // 撿到東西的提示拿掉西班牙文的「¡…!」
  js = js.split("'¡'[\"concat\"](").join("''[\"concat\"](");
  js = js.replace(/''\["concat"\]\((\w+(?:\(\w+\["ref"\]\))?),'!'\)/g, "''[\"concat\"]($1)");
  // 章別解鎖：打過前一章的第六周目，就能進下一章
  js = bbRep(js, '章別解鎖', /(\w+)=window\.roIsGM===true,(\w+)=\1\|\|!(\w+)\|\|Xm\((\w+),\3\.mvp\.id\),(\w+)=\1\|\|(\w+)>=(\w+)\["gsMin"\]/, (m, gm, a, b, c, d, e, st) => m.replace(gm + '=window.roIsGM===true,', gm + '=window.roIsGM===true||!!(globalThis.bbStageOk&&globalThis.bbStageOk(' + st + ',We)),'));
  // 局內速度倍率 x1 也顯示
  js = bbRep(js, '速度倍率顯示', /(\w+)!==0x1&&\((\w+)\(!0x0\),(document\['getElementById'\]\("speed-label"\))/, '($1!==0x1&&$2(!0x0),$3');
  {
    const sm = js.match(/\((\w+)!==0x1&&(\w+)\(!0x0\),document\['getElementById'\]\("speed-label"\)/);
    js = bbRep(js, '速度手動條', sm ? 'let ' + sm[1] + '=0x1;' : '@@none@@', sm ? `let ${sm[1]}=0x1;globalThis.bbSpeed=v=>{v=Math.max(1,Math.min(3,+v||1));${sm[1]}=v;try{${sm[2]}(v>1);}catch(e){}return v;};globalThis.bbSpeedGet=()=>${sm[1]};` : '');
  }
  return js;
});
console.log('熊寶遊戲修改：\n  ' + bbLog.join('\n  '));

// ---- 難度滑桿（數量、傷害、HP、速度、事件）上限調到 5000（熊寶 12/19 要求）；獎勵算法不變 ----
const DIFF_MAX = 5000;
let diffPatched = 0;
for (const f of await readdir(join(OUT, 'build'))) {
  if (!f.endsWith('.js')) continue;
  const file = join(OUT, 'build', f);
  let js = await readFile(file, 'utf8');
  const at = js.indexOf("{'key':'count','name':'N\\xfamero\\x20de\\x20enemigos'") >= 0 ? js.indexOf("{'key':'count','name':'N\\xfamero\\x20de\\x20enemigos'") : js.indexOf("{'key':'count','name':'Número\\x20de\\x20enemigos'");
  if (at < 0) continue;
  const seg = js.slice(at, at + 1500);
  const m = /=\((\w+),(\w+)\)=>\2\?\1\[[^\]]+\]:\1\[[^\]]+\]/.exec(seg);
  if (!m) continue;
  js = js.slice(0, at) + seg.replace(m[0], `=(${m[1]},${m[2]})=>${DIFF_MAX}`) + js.slice(at + 1500);
  await writeFile(file, js); diffPatched++;
}
if (!diffPatched) console.warn('注意：找不到難度滑桿上限，這次沒調');

// ---- sw.js：素材改向熊寶的三個素材網站拿 ----
let sw = await readFile(join(SRC, 'sw.js'), 'utf8');
const patch = `// 熊寶模式：assets/ 底下的檔案改向熊寶的素材網站拿（${map.parts} 份）
const BEARBAO = ${JSON.stringify({salt: map.salt, parts: map.parts, base: map.base})};
const bbScope = new URL(self.registration.scope);
function bbPart(path) { let h = 2166136261 >>> 0; const s = BEARBAO.salt + ':' + path; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h % BEARBAO.parts; }
function bbRemote(u) {
  const url = new URL(u, bbScope);
  if (url.origin !== bbScope.origin || !url.pathname.startsWith(bbScope.pathname + 'assets/')) return null;
  const rel = decodeURIComponent(url.pathname.slice(bbScope.pathname.length));
  return BEARBAO.base + (bbPart(rel) + 1) + '/' + rel.split('/').map(encodeURIComponent).join('/') + url.search;
}
const bbFetch = self.fetch.bind(self);
self.fetch = (input, init) => {
  const u = typeof input === 'string' ? input : input && input.url;
  const r = u && bbRemote(u);
  if (!r) return bbFetch(input, init);
  const opt = {cache: (init && init.cache) || (typeof input !== 'string' && input.cache) || 'default', signal: init && init.signal};
  const range = typeof input !== 'string' && input.headers && input.headers.get('range');
  if (range) opt.headers = {range};
  return bbFetch(r, opt);
};
// 音樂（Range 分段）原本直接走網路，這裡也轉去素材網站
self.addEventListener('fetch', (e) => { if (e.request.method === 'GET' && e.request.headers.has('range') && bbRemote(e.request.url)) e.respondWith(self.fetch(e.request)); });
`;
const nl = sw.indexOf('\n');
sw = sw.slice(0, nl + 1) + patch + sw.slice(nl + 1);
sw = sw.replace(/'ro-(assets-[^']+)'/, (m, a) => `'ro-${a}-bearbao'`);
sw = sw.replace("if (url.pathname === SCOPE.pathname + 'online-lobby.js') { e.respondWith(networkFirst(req, SHELL)); return; }", '');
await writeFile(join(OUT, 'sw.js'), sw);

// ---- 安裝名稱 ----
try { const m = JSON.parse(await readFile(join(OUT, 'app-manifest.json'), 'utf8')); m.name = '熊寶倖存者'; m.short_name = '熊寶倖存者'; delete m.description; await writeFile(join(OUT, 'app-manifest.json'), JSON.stringify(m, null, 1)); } catch {}
await writeFile(join(OUT, '.nojekyll'), '');
console.log(`網站組好：難度上限調整 ${diffPatched} 個檔，拿掉 ${removed} 段程式，素材分 ${map.parts} 份（salt ${map.salt}）`);
