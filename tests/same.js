// Proves a cleanup changed nothing. Runs a race with fixed random numbers and a fixed clock, then prints one hash each for the cars, the camera, everything on screen, the draw calls and the picture.
// Run it with and without GF=/path/to/old/index.html: the lines must match up to the bar. After the bar is the time per step and per frame, which will differ.
// node tests/same.js mode:track:weather:cars:steps:seed[,...]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const three = fs.readFileSync(require.resolve('three/build/three.min.js'), 'utf8').replace(/4294967295\*Math\.random\(\)/g, '4294967295*__ur()'); // object names must not use up the race's random numbers
const CASES = 'race:monza:cloud:20:1200:1,eng:monaco:mixed:26:1200:2,watch:spa:heavy:20:1200:3,race:daytona:sun:20:900:4,watch:nordschleife:light:20:600:5,eng:suzuka:cloud:20:900:6';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const cs of (process.argv[2] || CASES).split(',')) {
    const [m, c, w, n, steps, seed] = cs.split(':'), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1 });
    await p.route('**/three.min.js', r => r.fulfill({ body: three, contentType: 'application/javascript' })); await p.route('https://fonts.**', r => r.abort());
    await p.addInitScript(seed => {
      let now = 1e5, q = [], calls = 0, s = seed >>> 0, u = 7; window.__pn = performance.now.bind(performance);
      performance.now = () => { if (++calls > 20000) now++; return now }; // loops that wait for time to pass still end
      Date.now = () => 1.8e12 + now; window.requestAnimationFrame = f => q.push(f);
      Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
      window.__ur = () => (u = Math.imul(u, 48271) + 11 | 0, (u >>> 0) / 4294967296); window.__rs = () => s >>> 0;
      window.__adv = d => { calls = 0; now += d }; window.__tick = () => { __adv(1000 / 60); const L = q; q = []; for (const f of L) f(now) };
      if (window.speechSynthesis) speechSynthesis.speak = () => {};
    }, +seed || 1);
    await p.goto(pathToFileURL(process.env.GF || path.join(__dirname, '..', 'index.html')).href); await p.waitForFunction(() => window.__apex); await p.waitForTimeout(300);
    console.log(cs, await p.evaluate(([m, c, w, n, steps]) => {
      const A = __apex, gl = A.renderer.getContext(), real = {}, f = new Float64Array(1), v = new Uint32Array(f.buffer), H = { cars: 1, camera: 1, screen: 1, draws: 1, picture: 1 };
      const add = (k, x) => { H[k] = Math.imul(H[k] ^ x, 16777619) >>> 0 }, num = (k, x) => { f[0] = x; add(k, v[0]); add(k, v[1]) }, text = (k, s) => { for (let i = 0; i < s.length; i++) add(k, s.charCodeAt(i)) };
      for (let i = 0; i < 60; i++) __tick();
      // drawing is recorded, not done; points are left out because empty particle layers may be skipped
      for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { real[k] = gl[k]; gl[k] = (...a) => { if (a[0]) for (const x of a) add('draws', x | 0) } }
      A.applyGfx(); window.__auto = 1; let t = __pn(), ts = 0, tr = 0; A.launch(m, c, w, 5, +n); const load = __pn() - t;
      for (let k = 0; A.state !== 'wrace' && k < 3000; k++) { const g = document.querySelector('#gridGo'); if (g && !document.querySelector('#gridp').hidden) g.click(); __tick() }
      for (let k = 0; k < steps && A.state === 'wrace'; k++) {
        t = __pn(); A.wStep(); ts += __pn() - t; __adv(1000 / 120); if (k % 2) { t = __pn(); A.wRender(1 / 60); tr += __pn() - t }
        if (k % 60 === 0) { for (const { c, prog, gap, ps } of A.W.bots) for (const x of [c.x, c.z, c.h, c.v, c.T, c.wear || 0, prog, gap || 0, ps || 0]) num('cars', x); for (const x of A.camera.matrixWorld.elements) num('camera', x); add('cars', __rs()) }
        if (k % 480 === 0) text('screen', document.body.innerHTML)
      }
      Object.assign(gl, real); A.wRender(1 / 60); text('picture', A.renderer.domElement.toDataURL());
      return Object.entries(H).map(([k, h]) => k + ' ' + h.toString(16)).join(' ') + ` | step ${(ts / steps * 1000).toFixed(0)} us, frame ${(tr / steps * 2000).toFixed(0)} us, load ${load.toFixed(0)} ms`;
    }, [m, c, w, n, +steps])); await p.close();
  }
  await b.close();
})();
