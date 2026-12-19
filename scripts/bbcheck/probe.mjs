import {chromium} from 'playwright';
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1280, height: 800}});
const logs = []; page.on('pageerror', e => logs.push('pageerror ' + String(e).slice(0, 300)));
await page.goto('http://127.0.0.1:8080/', {waitUntil: 'load'});
await page.waitForTimeout(15000);
out('probe', await page.evaluate(() => {
  const G = globalThis.bbG; if (!G) return 'noG';
  const all = [...G.Wt, ...G.za];
  return {
    base: G.Wt.map(j => j.id + ':' + (j.rank || 1)), promo: G.za.map(j => j.id + '<' + j.base + ':' + j.rank),
    keys: Object.keys(G.za[0]), rc: Object.keys(G.Rc).length, ug: Object.keys(G.ug).length, rcKnight: G.Rc.knight || G.ug.knight,
    skill0: G.we.bash && {name: G.we.bash.name, icon: G.we.bash.icon, kind: G.we.bash.kind},
    mons: Object.keys(G.Xe).length, mvp: Object.values(G.Xe).filter(m => m.boss === 'mvp').length, mini: Object.values(G.Xe).filter(m => m.boss === 'mini').length, other: [...new Set(Object.values(G.Xe).map(m => m.boss).filter(Boolean))],
    drops: Object.keys(G.qi).length, cardMon: Object.values(G.Zt).slice(0, 3).map(c => ({id: c.id, monster: c.monster})), cards: Object.keys(G.Zt).length, gear: Object.keys(G.Ae).length,
    fi: G.Fi.map(f => f.key + ':' + f.soloMax), lang: G.La(G.za[0], 'm'),
  };
}));
out('logs', logs.slice(0, 10));
await browser.close();
