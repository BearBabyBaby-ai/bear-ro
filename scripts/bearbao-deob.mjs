// 熊寶：把遊戲主程式的字串表解開（只換字串，不改邏輯），方便後面套用熊寶修改
import vm from 'node:vm';
export function deob(t) {
  const head = t.match(/const (_0x[0-9a-f]+)=(_0x[0-9a-f]+);\(function\((_0x[0-9a-f]+),(_0x[0-9a-f]+)\)\{/);
  if (!head) return {code: t, n: 0};
  const [, ALIAS, DEC] = head;
  const s0 = head.index + head[0].indexOf('(function');
  const tail = /\}\((_0x[0-9a-f]+),(0x[0-9a-f]+)\)\);/g; tail.lastIndex = s0;
  const tm = tail.exec(t); if (!tm) return {code: t, n: 0};
  const ARR = tm[1], s1 = tm.index + tm[0].length;
  const grab = name => { const i = t.indexOf('function ' + name + '('); if (i < 0) return null; let d = 0; for (let k = t.indexOf('{', i); k < t.length; k++) { if (t[k] === '{') d++; else if (t[k] === '}' && !--d) return t.slice(i, k + 1); } };
  const a = grab(ARR), d = grab(DEC); if (!a || !d) return {code: t, n: 0};
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(a + '\n' + d + '\n' + t.slice(s0, s1) + '\nthis.__D=' + DEC + ';', ctx, {timeout: 10000});
  const D = ctx.__D, alias = new Set([DEC, ALIAS]);
  for (let ch = true; ch;) { ch = false; for (const m of t.matchAll(/(_0x[0-9a-f]+)=(_0x[0-9a-f]+)[,;]/g)) if (alias.has(m[2]) && !alias.has(m[1])) { alias.add(m[1]); ch = true; } }
  let n = 0;
  const code = t.replace(/(_0x[0-9a-f]+)\((0x[0-9a-f]+)\)/g, (all, f, x) => { if (!alias.has(f)) return all; try { const v = D(parseInt(x, 16)); if (typeof v !== 'string') return all; n++; return JSON.stringify(v); } catch { return all; } });
  return {code, n};
}
