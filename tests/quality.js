// Runs the real Auto graphics code against made-up screens and graphics cards. Each line shows every level it picked (level@pixels per point) and the fps it ends on.
require('./h')({ width: 1280, height: 720 }, async p => console.log(await p.evaluate(() => {
  const A = __apex, o = [], pr = () => A.renderer.getPixelRatio(); A.DB.opt.gfx = 'auto';
  const screen = d => Object.defineProperty(window, 'devicePixelRatio', { value: d, configurable: true });
  // name, pixels per point, ms per screen refresh, ms per frame at a given pixel ratio
  for (const [name, dpr, ref, cost] of [
    ['240 Hz normal, 3 ms', 1, 4.17, x => 3 * x * x], ['240 Hz normal, 8 ms', 1, 4.17, x => 8 * x * x], ['240 Hz normal, 14 ms', 1, 4.17, x => 14 * x * x],
    ['240 Hz retina, 3 ms', 2, 4.17, x => 3 * x * x / 4], ['240 Hz retina, 12 ms', 2, 4.17, x => 12 * x * x / 4], ['240 Hz retina, 12 ms, refresh misread as 30', 2, 33.3, x => Math.max(4.17, 12 * x * x / 4)],
    ['capped at 30 fps by the browser', 2, 33.3, () => 33.3], ['capped at 30 fps after loading', 2, 4.17, () => 33.3],
    ['60 Hz retina, 5 ms', 2, 16.7, () => 5], ['60 Hz retina, 45 ms', 2, 16.7, x => 45 * x * x / 4], ['60 Hz normal, 30 ms', 1, 16.7, x => 30 * x * x]]) {
    screen(dpr); A.setRef(ref); A.applyGfx(); const tr = []; let l = '', fast = Math.min(ref, cost(pr()) < ref && ref > 30 ? 4.17 : ref), ms;
    for (let t = 0; t < 60000;) { ms = Math.max(fast, cost(pr())); t += ms; A.autoQ(ms); const s = A.QL + '@' + pr().toFixed(2); if (s !== l) { tr.push((t / 1000 | 0) + 's ' + s); l = s } }
    o.push(name.padEnd(46) + tr.join(', ').padEnd(56) + (1000 / ms | 0) + ' fps')
  }
  for (const d of [1, 1.5, 2, 3]) { screen(d); const L = [0, 1, 2, 3, 4].map(l => (A.setQ(l), pr())); o.push(`levels at ${d} pixels per point: ${L.map(x => x.toFixed(2)).join(' ')} ${L.every((x, i) => !i || x <= L[i - 1]) ? 'ok' : 'WRONG ORDER'}`) }
  screen(2); A.setQ(0); const a = pr(); screen(1); dispatchEvent(new Event('resize')); o.push(`moved from a retina to a normal screen: ${a} to ${pr()}`);
  return o.join('\n')
})));
