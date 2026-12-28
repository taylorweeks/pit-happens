// Opens the game in headless Chromium, waits for it to boot, then hands the page to the test.
// GF=/path/to/index.html runs the same test against another copy, which is how to compare before and after.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
module.exports = async (viewport, fn) => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport }), errs = [];
  p.on('pageerror', e => errs.push((e.stack || e.message).slice(0, 600)));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_|fonts/.test(m.text())) errs.push(m.text().slice(0, 300)) });
  await p.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(require.resolve('three/build/three.min.js')), contentType: 'application/javascript' }));
  await p.route('https://fonts.**', r => r.abort());
  await p.goto(pathToFileURL(process.env.GF || path.join(__dirname, '..', 'index.html')).href);
  try { await p.waitForFunction(() => window.__apex && document.querySelector('#load').hidden, null, { timeout: 60000 }); await fn(p) }
  catch (e) { console.log('FAIL', e.message.slice(0, 400)); process.exitCode = 1 }
  if (errs.length) { console.log('ERR', errs.slice(0, 4).join('\n')); process.exitCode = 1 }
  await b.close();
};
