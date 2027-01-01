// What the game must always do, as pass or fail. Every test uses fixed random numbers and a fixed clock, so a failure is real and repeats.
// Run with `npm test`. When you fix a bug, add the steps that showed it here.
const { describe, it } = require('node:test'), assert = require('node:assert/strict'), { open } = require('./h');

// helpers the tests call inside the page
const helpers = () => {
  const A = __apex, $ = s => document.querySelector(s);
  A.setQ(4); A.renderer.render = () => {};
  const start = () => { for (let k = 0; A.state !== 'wrace'; k++) { if (k > 4000) throw Error('the race did not start, state ' + A.state); if (!$('#gridp').hidden && $('#gridGo')) $('#gridGo').click(); __tick() } };
  Object.assign(window, {
    A, $, start,
    key: code => dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })),
    tap: s => $(s).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })),
    sleep: ms => new Promise(r => setTimeout(r, ms)),
    go: (mode, track, weather, laps, cars, set) => { Object.assign(A.sel, set); A.launch(mode, track, weather, laps, cars); start() },
    // run the race for a number of seconds, or until something is true
    run: (s, until) => { for (let i = 0; i < s * 120; i++) { if (until && until()) return true; if (A.state !== 'wrace') return false; A.wStep(); __adv(1000 / 120) } return false },
    order: () => A.W.bots.filter(b => !b.dnf).sort((a, b) => b.prog - a.prog),
  });
};
// one game per test; the page must not report a single error
const game = (name, options, steps, check) => it(name, async () => {
  const g = await open({ seed: 7, ...options });
  try { await g.p.evaluate(helpers); check(await steps(g.p, g)); assert.deepEqual(g.errs, []) } finally { await g.close() }
});
const inPage = fn => p => p.evaluate(fn);
const sel = { mode: 'race', circuit: 'monza', weather: 'cloud', tire: 'S', liv: 5, bots: 9, laps: 12, start: 4 };
const saved = (opt, more) => ({ bests: {}, ...more, opt: { v7: 1, g20: 1, sel, ...opt } });

describe('game rules', { concurrency: 3 }, () => {
  describe('saved progress', { concurrency: 3 }, () => {
    game('settings survive the day after playing Daily', { save: saved({ sel: { ...sel, mode: 'daily', circuit: 'daily-2026-01-01' } }) },
      inPage(() => [A.sel.laps, A.sel.bots, A.sel.liv]), r => assert.deepEqual(r, [12, 9, 5]));
    game('Low graphics is used after a reload', { save: saved({ gfx: 'low' }) }, async p => p.evaluate(() => { A.applyGfx(); const want = A.QL; return want }).then(async want => {
      await p.reload(); await p.waitForFunction(() => window.__apex); await p.waitForTimeout(200); return [want, await p.evaluate(() => __apex.QL)];
    }), ([want, got]) => assert.equal(got, want));
    game('a damaged save is kept aside, not overwritten', { save: '{"bests":{"monza|sun"' }, inPage(() => { $('#tabWatch').click(); return [A.state, localStorage.getItem('apex30v2.damaged')] }),
      r => assert.deepEqual(r, ['menu', '{"bests":{"monza|sun"']));
    game('when storage is full the oldest ghost goes, never a time', { save: saved({}, { bests: { 'monza|sun': { t: 80, ghost: [1] }, 'spa|sun': { t: 100, ghost: [2] } } }) }, inPage(() => {
      const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (v.split('"ghost"').length > 2) throw new DOMException('full', 'QuotaExceededError'); set.call(this, k, v) };
      $('#tabWatch').click(); const d = JSON.parse(localStorage.getItem('apex30v2')); return [d.opt.sel.mode, d.bests['monza|sun'], d.bests['spa|sun']];
    }), r => assert.deepEqual(r, ['watch', { t: 80 }, { t: 100, ghost: [2] }]));
    game('the driver name cannot carry markup', { save: saved({ name: '<img src=x>Ann' }) }, inPage(() => { go('race', 'monza', 'cloud', 2, 4); return A.W.me.name }), r => assert.doesNotMatch(r, /[<>&"]/));
  });

  describe('menu', { concurrency: 3 }, () => {
    game('typing the number of cars keeps the start position', { save: saved({ sel: { ...sel, bots: 20, start: 10 } }) }, async p => { await p.click('#tabRace'); await p.fill('#nCars', ''); await p.type('#nCars', '15'); return p.evaluate(() => [A.sel.bots, $('#nStart').value]) },
      r => assert.deepEqual(r, [15, '10']));
    game('pausing stops time and resuming continues', {}, inPage(() => { go('race', 'monza', 'cloud', 3, 6); for (let i = 0; i < 60; i++) __tick(); key('Escape'); const t = A.W.t; for (let i = 0; i < 60; i++) __tick(); const same = A.W.t === t; key('Escape'); for (let i = 0; i < 60; i++) __tick(); return [same, A.W.t > t] }),
      r => assert.deepEqual(r, [true, true]));
  });

  describe('championship', { concurrency: 3 }, () => {
    const season = { save: saved({ sel: { ...sel, champ: true, laps: 1, bots: 4, start: 1 } }) };
    game('the next round runs on its own track', season, inPage(() => {
      window.__auto = 1; $('#tabRace').click(); $('[data-ch="1"]').click(); A.sel.laps = 1; A.sel.bots = 4; $('#go').click(); A.qAct('qSkip'); A.qAct('qNext'); start(); run(400);
      A.showClass(); const s = A.DB.season; A.showMenu(); return [s.round, A.sel.circuit, s.trk[1], A.sel.weather, s.wx[1]];
    }), ([round, track, want, wx, wantWx]) => { assert.equal(round, 1); assert.equal(track, want); assert.equal(wx, wantWx) });
    game('a finished season gives no more points', season, inPage(() => {
      window.__auto = 1; $('#tabRace').click(); $('[data-ch="1"]').click(); const s = A.DB.season; s.round = s.trk.length; s.pts = { me: 300 }; s.q = null; $('[data-ch="1"]').click(); A.sel.laps = 1; A.sel.bots = 4; $('#go').click(); start(); run(400); A.showClass(); return [s.round === s.trk.length, s.pts];
    }), r => assert.deepEqual(r, [true, { me: 300 }]));
  });

  describe('pits', { concurrency: 3 }, () => {
    game('the engineer\'s car never stops without an order', {}, inPage(() => { go('eng', 'monza', 'cloud', 8, 8); run(900); return [A.state, A.W.eng.stops || 0] }), r => assert.deepEqual(r, ['wdone', 0]));
    // with this seed the pit entry used to be blocked for the rest of the race
    game('everybody pitting at once gets through', { seed: 31 }, inPage(() => {
      go('watch', 'monza', 'cloud', 5, 20); run(60); for (const b of A.W.bots) if (!b.dnf && !b.ps) { b.wantPit = 'test'; b.next = A.TBY.H }
      const went = A.W.bots.filter(b => b.wantPit), through = b => b.dnf || b.gone || !b.wantPit && !b.ps; run(150, () => went.every(through)); return [went.length > 15, went.filter(b => !through(b)).map(b => b.code + b.ps)];
    }), r => assert.deepEqual(r, [true, []]));
    game('Cancel is gone once the car is turning in', {}, inPage(() => {
      go('race', 'monza', 'sun', 5, 6); window.__auto = 1; const me = A.W.me, T = A.T, left = () => T.pit.ia - (me.c.idx - T.N);
      run(200, () => me.lapsDone === 0 && left() < 85 && left() > 70); key('KeyP'); tap('#pitp button[data-p="H"]'); key('KeyP'); run(5, () => me.ps === 1); const turning = me.ps; tap('#pitNo'); return [turning, me.wantPit, me.next && me.next.id];
    }), r => assert.deepEqual(r, [1, 'me', 'H']));
    game('a stop called too late to brake for waits a lap', {}, inPage(() => {
      go('race', 'monza', 'sun', 5, 2); window.__auto = 1; const me = A.W.me, T = A.T; me.decLap = 0; run(200, () => me.lapsDone === 0 && T.pit.ia - (me.c.idx - T.N) < 4); key('KeyP'); tap('#pitp button[data-p="H"]');
      let drop = 0, v = me.c.v; run(3, () => { drop = Math.max(drop, v - me.c.v); v = me.c.v; return false }); return [drop * 3.6 < 20, me.wantPit];
    }), r => assert.deepEqual(r, [true, 'me']));
  });

  describe('race control', { concurrency: 3 }, () => {
    game('a red flag gives the unused fuel back', {}, inPage(() => {
      go('watch', 'monza', 'sun', 6, 10); const lead = () => order().filter(b => !b.ps)[0]; run(700, () => lead().lapsDone === 3 && lead().c.s > A.T.L * .9);
      A.regrid(); return A.W.bots.filter(b => !b.dnf && b.cs).map(b => b.cs.fuel - (A.W.laps - b.prog / A.T.L)).sort((a, b) => a - b)[0];
    }), spare => assert.ok(spare > -.1, `a car is ${-spare} laps short of fuel`));
    game('serving a drive-through at the last chance is not a disqualification', {}, inPage(() => {
      go('race', 'monza', 'sun', 9, 3); window.__auto = 1; const me = A.W.me, T = A.T; for (const b of A.W.bots) if (b !== me) b.ghost = 1e9;
      run(300, () => me.lapsDone === 1 && me.c.s > T.L * .3); A.givePen(me, 'dt', 'test'); run(400, () => { me.decLap = me.lapsDone; return me.lapsDone === 3 && me.c.s > T.L * .5 }); key('KeyP'); let in_ = 0; run(120, () => { if (me.ps > 1) in_ = 1; return me.dq || in_ && !me.ps }); return [in_, !!me.dq, !!me.order];
    }), r => assert.deepEqual(r, [1, false, false]));
    game('the next virtual safety car is not cut short', {}, inPage(() => {
      go('watch', 'monza', 'sun', 9, 8); const F = A.W.fl; run(40); A.setFlag('vsc'); run(30, () => F.end); A.setFlag('sc'); A.spawnSC(); run(220, () => F.m === 'green'); run(5); const b = order()[0]; b.dnf = true; b.dnfT = A.W.t; A.setFlag('vsc'); const t = A.W.t; run(60, () => F.m !== 'vsc'); return A.W.t - t;
    }), s => assert.ok(s > 5, `it lasted ${s} s`));
    game('a race ends when everybody has retired', {}, inPage(() => { go('watch', 'monza', 'sun', 5, 3); run(20); for (const b of A.W.bots) { b.dnf = true; b.dnfT = A.W.t } run(300); return A.state }), r => assert.equal(r, 'wdone'));
    game('a car that has finished cannot retire', {}, inPage(() => { go('watch', 'monza', 'sun', 1, 4); run(300, () => order()[0].fin != null); const b = A.W.bots.find(b => b.fin != null), c = b.c; A.hurt(b, c.x, c.z, 1, 0, 30); return [!!b.dnf, b.dmg] }), r => assert.deepEqual(r, [false, 0]));
    for (const pen of ['on', 'off']) game(`lapped cars let the leader by with penalties ${pen}`, {}, p => p.evaluate(pen => {
      go('watch', 'monza', 'sun', 9, 6, { pen }); run(60); const T = A.T, s = order(), ld = s[0], z = s[s.length - 1], c = z.c, j = (ld.c.idx + Math.round(40 / T.ds)) % T.N;
      for (const b of s.slice(1)) if (b !== z) b.ghost = 1e9; Object.assign(c, { x: T.X[j] + T.nx[j] * T.lo[j], z: T.Z[j] + T.nz[j] * T.lo[j], h: Math.atan2(T.tx[j], T.tz[j]), idx: j, vx: T.tx[j] * ld.c.v * .8, vz: T.tz[j] * ld.c.v * .8, s: T.S[j] });
      z.prevS = T.S[j]; z.prog = ld.prog + 40 - T.L; z.lapsDone = Math.floor(z.prog / T.L); const t = A.W.t; run(60, () => ld.prog - z.prog > T.L + 5); return A.W.t - t;
    }, pen), s => assert.ok(s < 15, `it took ${s} s`));
  });

  describe('engineer', { concurrency: 3 }, () => {
    game('one all-out lap ends after the lap', {}, inPage(() => { go('eng', 'monza', 'sun', 6, 6); run(5); const b = A.E.b, was = [b.pace, b.ers]; const i = A.TALK.drive[1].findIndex(t => t[0] === 'One all-out lap'); A.engTalk('drive', i); const during = b.pace; run(250, () => !A.E.until); return [was, during, [b.pace, b.ers]] }),
      ([was, during, after]) => { assert.equal(during, 1); assert.deepEqual(after, was) });
    game('"We will swap you" asks the teammate to move over', {}, inPage(() => {
      go('eng', 'monza', 'sun', 6, 2); const E = A.E, b = E.b, m = A.W.bots.find(o => o !== b); // a grid of two is one team
      const asked = run(200, () => { b.skill = m.prog < b.prog + 15 ? .7 : m.skill; m.gap = b.gap - 1; E.last = -99; if (E.ask && E.ask.k !== 'mate') E.ask = null; return E.ask }); key('Digit1'); return [asked, m.yield > A.W.t, m.yieldTo === b];
    }), r => assert.deepEqual(r, [true, true, true]));
  });

  describe('replays', { concurrency: 3 }, () => {
    game('recording starts afresh after fast-forward', {}, inPage(() => {
      go('watch', 'monza', 'sun', 6, 8); run(10); const before = A.W.rec.length; A.W.sp = 4; run(10); const during = A.W.rec; A.W.sp = 1; run(5); let jump = 0; const R = A.W.rec; for (let k = 1; k < R.length; k++) jump = Math.max(jump, R[k].t - R[k - 1].t); return [before > 0, !during, jump < .1];
    }), r => assert.deepEqual(r, [true, true, true]));
    game('leaving a contact replay early leaves no copies behind', {}, inPage(async () => {
      window.__auto = 1; go('watch', 'monza', 'sun', 9, 8); run(25); const W = A.W, [a, b] = order(); a.dmg = b.dmg = 5; W.rpT = -99; W.incident = null; W.ev = { k: 'hit', a: b, b: a, pr: 8, t: W.t }; run(4); W.incident = null; W.shot.t0 = -99; W.shot.max = 0;
      for (let i = 0; i < 80 && !(W.shot.rp && W.shot.rp.cl.length); i++) { __tick(); await sleep(20) } const rp = W.shot.rp; if (!rp) return ['no replay started'];
      key('ArrowRight'); for (let i = 0; i < 5; i++) __tick(); return [rp.cl.length, rp.cl.filter(([, m]) => A.scene.children.includes(m.g)).length, rp.cl.every(([b]) => b.m.g.visible || b.gone)];
    }), r => assert.deepEqual(r, [2, 0, true]));
  });

  describe('everything else', { concurrency: 3 }, () => {
    it('the same seed gives the same race', async () => {
      const race = async () => { const g = await open({ seed: 5 }); try { await g.p.evaluate(helpers); return await g.p.evaluate(() => { go('watch', 'spa', 'heavy', 3, 12); run(40); return A.W.bots.map(b => b.prog) }) } finally { await g.close() } };
      const [a, b] = await Promise.all([race(), race()]); assert.deepEqual(a, b);
    });
    game('no lighter graphics level draws more than the one before', {}, inPage(() => [1, 1.5, 2, 3].map(d => { Object.defineProperty(window, 'devicePixelRatio', { value: d, configurable: true }); return [0, 1, 2, 3, 4].map(l => (A.setQ(l), A.renderer.getPixelRatio())) })), r => { for (const L of r) assert.deepEqual(L, L.slice().sort((a, b) => b - a)) });
    game('a frame rate cap does not cost sharpness', {}, inPage(() => { Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true }); A.DB.opt.gfx = 'auto'; A.setRef(4.17); A.applyGfx(); for (let t = 0; t < 40000; t += 33.3) A.autoQ(33.3); return A.QL }), r => assert.equal(r, 0));
  });
});
