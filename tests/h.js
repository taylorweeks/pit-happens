// Opens the game in headless Chromium and waits for it to boot.
// GF=/path/to/index.html opens another copy instead, which is how to compare before and after.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const ROOT = path.join(__dirname, '..'), THREE = fs.readFileSync(path.join(ROOT, 'lib/three.min.js'), 'utf8');
// seed: fixed random numbers and a clock that only moves when told to, so every run is the same. __tick() draws one frame, __adv(ms) moves the clock.
const fixed = seed => {
  let now = 1e5, q = [], calls = 0, s = seed >>> 0, u = 7; window.__pn = performance.now.bind(performance);
  performance.now = () => { if (++calls > 20000) now++; return now }; // loops that wait for time to pass still end
  Date.now = () => 1.8e12 + now; window.requestAnimationFrame = f => q.push(f);
  Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  window.__ur = () => (u = Math.imul(u, 48271) + 11 | 0, (u >>> 0) / 4294967296); window.__rs = () => s >>> 0;
  window.__adv = d => { calls = 0; now += d }; window.__tick = () => { __adv(1000 / 60); const L = q; q = []; for (const f of L) f(now) };
  if (window.speechSynthesis) speechSynthesis.speak = () => {};
};
// errs collects everything the page reports as an error
const open = async ({ viewport = { width: 400, height: 260 }, seed, save } = {}) => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport }), errs = [];
  p.on('pageerror', e => errs.push((e.stack || e.message).slice(0, 600)));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_|fonts/.test(m.text())) errs.push(m.text().slice(0, 300)) });
  // Three.js names its objects with random numbers, which must not use up the fixed ones. Older copies load it from the web
  await p.route('**/three.min.js', r => r.fulfill({ body: seed ? THREE.replace(/4294967295\*Math\.random\(\)/g, '4294967295*__ur()') : THREE, contentType: 'application/javascript' }));
  await p.route('https://fonts.**', r => r.abort());
  if (save !== undefined) await p.addInitScript(s => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem('apex30v2', s) } }, typeof save === 'string' ? save : JSON.stringify(save));
  if (seed) await p.addInitScript(fixed, seed);
  await p.goto(pathToFileURL(process.env.GF || path.join(ROOT, 'index.html')).href);
  const ready = async () => { await p.waitForFunction(() => window.__apex); if (seed) { await p.waitForTimeout(150); await p.evaluate(() => { for (let i = 0; i < 60; i++) __tick() }) } await p.waitForFunction(() => document.querySelector('#load').hidden, null, { timeout: 60000, polling: 50 }) };
  try { await ready() } catch (e) { await b.close(); throw Error('the game did not start: ' + (errs[0] || e.message)) }
  return { p, errs, ready, close: () => b.close() };
};
module.exports = async (viewport, fn) => {
  const g = await open({ viewport });
  try { await fn(g.p) } catch (e) { console.log('FAIL', e.message.slice(0, 400)); process.exitCode = 1 }
  if (g.errs.length) { console.log('ERR', g.errs.slice(0, 4).join('\n')); process.exitCode = 1 }
  await g.close();
};
module.exports.open = open;
