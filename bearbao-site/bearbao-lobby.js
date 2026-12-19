// 熊寶模式：帳號註冊、登入與雲端存檔（只送熊寶自己的 Google 雲端：WebOS／bear-ro）
const AUTH = 'bearbao-auth-v1';
const saveKeys = ['ro-survivors.characters.v1', 'ro-survivors.account.v1', 'ro-survivors.achievements.v1', 'ro-survivors.pets.v1'];
const extraKeys = ['ro-survivors.cosmetics.v1', 'bearbao-game.v1'];
const allKeys = [...saveKeys, ...extraKeys];
const saveOwnerKey = 'ro-cloud-save-owner-v1';
const baseKey = 'bearbao-save-baseline-v1';
const reg = document.querySelector('#sp-register'), login = document.querySelector('#sp-login');
const notice = document.createElement('p'); notice.setAttribute('role', 'status'); notice.style.cssText = 'padding:8px;color:#7a4520;overflow-wrap:anywhere';
document.querySelector('#splash .sp-logo')?.after(notice);

// 電腦版：完全單機，帳號、存檔都只在這台電腦，不連熊寶雲端
const DESKTOP = /BearRODesktop/.test(navigator.userAgent);
let gasUrl = null;
async function gas() {
  if (gasUrl === null) {
    try { gasUrl = (await (await fetch('bearbao-cloud.json?t=' + Date.now(), {cache: 'no-store'})).json()).gasUrl || ''; } catch { gasUrl = ''; }
  }
  return gasUrl;
}
async function call(op, data = {}) {
  const url = await gas();
  if (!url) throw Error('帳號伺服器尚未設定');
  let r;
  try { r = await fetch(url, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify({op, ...data}), redirect: 'follow'}); }
  catch { throw Error('連不上帳號伺服器，請檢查網路'); }
  const o = await r.json().catch(() => null);
  if (!o) throw Error('帳號伺服器回應異常');
  return o;
}
const session = () => { try { return JSON.parse(localStorage.getItem(AUTH) || 'null'); } catch { return null; } };
const setSession = s => s ? localStorage.setItem(AUTH, JSON.stringify(s)) : localStorage.removeItem(AUTH);
const msg = (form, s) => { const e = form?.querySelector('.sp-error'); if (e) e.textContent = s; };

// ---- 表單：繁中、帳號名稱＋密碼 ----
const label = (input, text) => { const l = input?.closest('label'); if (l && l.firstChild && l.firstChild.nodeType === 3) l.firstChild.textContent = text + ' '; };
function dress() {
  for (const form of [reg, login]) {
    if (!form) continue;
    const u = form.elements.username; if (u) { u.type = 'text'; u.removeAttribute('maxlength'); u.maxLength = 16; u.autocomplete = 'username'; u.placeholder = '3至16個英數字或底線'; label(u, '帳號名稱'); }
    label(form.elements.password, '密碼'); if (form.elements.password2) label(form.elements.password2, '再輸入一次密碼');
    const fs = form.querySelector('fieldset'); if (fs && fs.disabled) fs.disabled = false;
    for (const i of form.querySelectorAll('input')) { i.style.userSelect = 'text'; i.style.webkitUserSelect = 'text'; i.style.pointerEvents = 'auto'; i.style.touchAction = 'auto'; }
  }
  login?.querySelectorAll('.sp-note').forEach(n => n.textContent = '使用帳號名稱及密碼登入');
  reg?.querySelectorAll(':scope > .sp-note').forEach(n => n.textContent = '建立熊寶倖存者帳號');
  if (reg?.elements.questions) reg.elements.questions.checked = false;
  if (reg?.elements.upload) reg.elements.upload.checked = true;
}
dress();
new MutationObserver(dress).observe(document.querySelector('#splash') || document.body, {subtree: true, attributes: true, attributeFilter: ['disabled']});
for (const form of [reg, login]) if (form) for (const i of form.querySelectorAll('input')) for (const ev of ['keydown', 'keyup', 'keypress']) i.addEventListener(ev, e => e.stopPropagation());

// ---- 存檔 ----
function localSnapshot() { const o = Object.fromEntries(saveKeys.map(k => [k, localStorage.getItem(k)])); for (const k of extraKeys) { const v = localStorage.getItem(k); if (v !== null) o[k] = v; } return o; }
function validSnapshot(p) { return p && saveKeys.every(k => Object.hasOwn(p, k) && (p[k] === null || typeof p[k] === 'string')) && extraKeys.every(k => p[k] == null || typeof p[k] === 'string'); }
function applySnapshot(p) { for (const k of allKeys) { const v = p[k]; if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } }
const baseline = () => { try { return JSON.parse(localStorage.getItem(baseKey) || 'null'); } catch { return null; } };
const remember = (userId, rev, payload) => localStorage.setItem(baseKey, JSON.stringify({userId, rev, payload}));
const backupLocal = owner => localStorage.setItem('ro-local-recovery-' + Date.now(), JSON.stringify({owner, payload: localSnapshot()}));

async function enter(s, fromRegister) {
  const me = await call('me', {token: s.token});
  if (!me.ok) { setSession(null); throw Error(me.error || '登入已過期'); }
  const user = me.user, local = localSnapshot(), owner = localStorage.getItem(saveOwnerKey);
  const got = await call('load', {token: s.token});
  if (!got.ok) throw Error(got.error);
  const row = got.save;
  if (row && !validSnapshot(row.payload)) throw Error('雲端存檔格式異常');
  if (row) {
    const b = baseline();
    if (JSON.stringify(local) !== JSON.stringify(row.payload) && (owner !== user.id || b?.userId !== user.id || b?.rev !== row.rev)) {
      backupLocal(owner); applySnapshot(row.payload); localStorage.setItem(saveOwnerKey, user.id); remember(user.id, row.rev, row.payload); location.reload(); return;
    }
    localStorage.setItem(saveOwnerKey, user.id); if (b?.userId !== user.id || b?.rev !== row.rev) remember(user.id, row.rev, row.payload);
  } else {
    // 新帳號：註冊時把這台裝置的角色帶進帳號；其他裝置的別人角色不帶
    const keep = owner === user.id || (fromRegister && !owner);
    const payload = keep ? local : Object.fromEntries(saveKeys.map(k => [k, null]));
    if (!keep) { backupLocal(owner); for (const k of allKeys) localStorage.removeItem(k); }
    const put = await call('save', {token: s.token, payload, rev: null});
    if (!put.ok) throw Error(put.error);
    localStorage.setItem(saveOwnerKey, user.id); remember(user.id, put.rev, payload);
    if (!keep && saveKeys.some(k => local[k] !== null)) { location.reload(); return; }
  }
  window.roAuthenticatedName = user.name;
  document.documentElement.classList.add('ro-authenticated');
  window.dispatchEvent(new Event('ro-account'));
  showBox(user.name);
  showPane('guest');
}

// ---- 關掉訪客：沒登入只能用帳號進入 ----
const authed = () => document.documentElement.classList.contains('ro-authenticated');
function showPane(name) {
  const tab = document.querySelector('[data-sp-tab="' + name + '"]');
  if (tab && !tab.classList.contains('active')) tab.click();
  document.querySelectorAll('[data-sp-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.spPane !== name));
  document.querySelectorAll('[data-sp-tab]').forEach(b => b.classList.toggle('active', b.dataset.spTab === name));
}
document.addEventListener('click', e => {
  if (authed()) return;
  if (e.target.closest?.('#sp-play,[data-sp-tab="guest"]')) { e.preventDefault(); e.stopImmediatePropagation(); showPane('login'); }
}, true);
let guardTries = 0;
const guard = setInterval(() => {
  if (authed() || ++guardTries > 120) { clearInterval(guard); return; }
  if (!session() && document.querySelector('[data-sp-pane="guest"]:not(.hidden)')) showPane('login');
}, 250);

let busy = false;
document.addEventListener('submit', async e => {
  const form = e.target; if (form !== reg && form !== login) return;
  e.preventDefault(); e.stopImmediatePropagation(); if (busy) return; busy = true;
  const button = form.querySelector('button[type=submit]'); if (button) button.disabled = true;
  try {
    const name = form.elements.username.value.trim(), p = form.elements.password.value;
    let r;
    if (form === reg) {
      if (!/^\w{3,16}$/.test(name)) throw Error('帳號名稱須為3至16個英數字或底線');
      if (p.length < 8 || p !== form.elements.password2.value) throw Error('密碼至少8字元，兩次輸入須一致');
      r = await call('register', {username: name, password: p});
    } else r = await call('login', {username: name, password: p});
    if (!r.ok) throw Error(r.error || '失敗');
    const s = {token: r.token, id: r.user.id, name: r.user.name}; setSession(s);
    msg(form, form === reg ? '註冊成功' : '登入成功');
    await enter(s, form === reg);
  } catch (err) { msg(form, err.message || '帳號服務連線失敗'); }
  finally { busy = false; if (button) button.disabled = false; }
}, true);

// ---- 登入狀態框 ----
const box = document.createElement('div'); box.className = 'bb-account'; box.hidden = true;
const boxText = document.createElement('div'); const saveStatus = document.createElement('div');
const out = document.createElement('button'); out.type = 'button'; out.className = 'ro-btn small'; out.textContent = '登出';
out.onclick = () => window.roAccountLogout();
box.append(boxText, saveStatus, out);
document.querySelector('[data-sp-pane="guest"]')?.append(box);
function showBox(name) { boxText.textContent = '已登入：' + name + '（進度自動存到熊寶雲端）'; box.hidden = false; }

window.roAccountLogout = async () => { await window.roFlushSave?.(); setSession(null); window.roAuthenticatedName = null; document.documentElement.classList.remove('ro-authenticated'); location.reload(); };

// ---- 自動存檔：只同步綁定這個帳號的存檔，有衝突就停，不覆蓋 ----
let saving = false;
async function autoSave() {
  if (DESKTOP) return;
  const s = session();
  if (saving || !s || !document.documentElement.classList.contains('ro-authenticated') || !navigator.onLine) return;
  saving = true;
  try {
    const b = baseline(); if (!b || b.userId !== s.id || localStorage.getItem(saveOwnerKey) !== s.id) return;
    const payload = localSnapshot();
    if (!payload[saveKeys[0]] || !validSnapshot(payload) || JSON.stringify(payload) === JSON.stringify(b.payload)) return;
    const r = await call('save', {token: s.token, payload, rev: b.rev});
    if (r.code === 'conflict') { saveStatus.textContent = '雲端進度已在其他裝置變更，自動存檔暫停，請重新登入。'; return; }
    if (r.code === 'auth') { saveStatus.textContent = '登入已過期，請重新登入。'; return; }
    if (!r.ok) throw Error(r.error);
    remember(s.id, r.rev, payload); saveStatus.textContent = '已自動存檔 ' + new Date().toLocaleTimeString('zh-TW', {hour12: false});
  } catch (e) { saveStatus.textContent = '自動存檔等待重試：' + e.message; }
  finally { saving = false; }
}
window.roFlushSave = async () => { try { for (let i = 0; i < 25 && saving; i++) await new Promise(r => setTimeout(r, 200)); await autoSave(); const b = baseline(); return !!b && JSON.stringify(localSnapshot()) === JSON.stringify(b.payload); } catch { return false; } };
setInterval(() => void autoSave(), 30000);
window.addEventListener('online', () => void autoSave());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void autoSave(); });

// ---- 電腦版單機：直接進入，進度存在電腦裡 ----
if (DESKTOP) {
  window.roFlushSave = async () => true;
  window.roAccountLogout = () => {};
  const offline = () => {
    const s = session(); const name = (s && s.name) || '熊寶';
    window.roAuthenticatedName = name;
    document.documentElement.classList.add('ro-authenticated');
    for (const t of document.querySelectorAll('[data-sp-tab="login"],[data-sp-tab="register"]')) t.style.display = 'none';
    boxText.textContent = '單機模式：' + name + '（進度存在這台電腦）'; saveStatus.textContent = ''; out.hidden = true; box.hidden = false;
    showPane('guest');
    window.dispatchEvent(new Event('ro-account'));
  };
  queueMicrotask(offline);
}

// ---- 開啟時恢復登入 ----
queueMicrotask(async () => { if (DESKTOP) return; const s = session(); if (!s) return; try { await enter(s, false); notice.textContent = ''; } catch (e) { notice.textContent = '帳號狀態確認失敗：' + e.message; if (!session()) showPane('login'); } });
