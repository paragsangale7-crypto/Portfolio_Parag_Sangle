// Data Run: collect samples, hop over outlier bugs, reach the deploy flag.
const Game = (() => {
  const c = document.getElementById('game'), g = c.getContext('2d'), VW = 960, VH = 510, GY = 420, END = 3700;
  const gaps = [[760, 860], [1500, 1610], [2240, 2350], [2960, 3070]];
  const plats = [[420, 330, 4], [600, 250, 3], [960, 330, 3], [1180, 330, 4], [1360, 245, 3], [1720, 330, 4], [1930, 250, 4], [2440, 330, 3], [2620, 245, 4], [3150, 330, 4]];
  const bugs0 = [[1080, 900, 1300], [1800, 1660, 2060], [2560, 2400, 2800], [3280, 3120, 3440]];
  const keys = { left: 0, right: 0, jump: 0 }; let p, bugs, gems, st, score, lives, cam, raf = 0, auto = false, last, acc, t, inv, buf, coy, held;
  const solid = x => !gaps.some(q => x > q[0] && x < q[1]);
  function reset() {
    p = { x: 80, y: GY - 34, vx: 0, vy: 0, face: 1, ground: true }; cam = 0; score = 0; lives = 3; st = 'play'; t = inv = buf = coy = 0; held = false;
    bugs = bugs0.map(b => ({ x: b[0], a: b[1], b: b[2], d: -1, dead: 0 }));
    gems = []; plats.forEach(q => { for (let i = 0; i < q[2]; i++) gems.push({ x: q[0] + 18 + i * 36, y: q[1] - 28 }); });
    gaps.forEach(q => gems.push({ x: (q[0] + q[1]) / 2, y: GY - 120 }));
  }
  function hurt(fall) { if (inv > 0 && !fall) return; lives--; inv = 1.6; if (lives <= 0) { st = 'over'; return; } if (fall) { const q = gaps.filter(q => q[0] < p.x + 40).pop(); p.x = (q ? q[0] : 200) - 110; p.y = GY - 160; p.vy = 0; } else p.vy = -330; }
  function step(d) {
    t += d; inv -= d; if (st != 'play') return;
    let L = keys.left, Rr = keys.right, J = keys.jump;
    if (auto) { const near = gaps.some(q => q[0] - p.x < 46 && q[0] - p.x > 0), bug = bugs.some(b => !b.dead && b.x - p.x > 0 && b.x - p.x < 95 && p.y > GY - 90), up = plats.some(q => q[0] - p.x < 60 && q[0] - p.x > 20 && p.y > GY - 60 && p.y - q[1] < 100); L = 0; Rr = 1; J = p.ground ? (near || bug || up ? !held : 0) : p.vy < 0; }
    if (J && !held) buf = .12; held = !!J; buf -= d; coy = p.ground ? .1 : coy - d;
    const want = (Rr - L) * 235; p.vx += (want - p.vx) * Math.min(1, d * 12); if (Rr - L) p.face = Rr - L;
    if (buf > 0 && coy > 0) { p.vy = -590; buf = coy = 0; p.ground = false; }
    p.vy += (p.vy < 0 && !J ? 2900 : 1500) * d; p.vy = Math.min(p.vy, 800); const oy = p.y + 34; p.x = Math.max(16, p.x + p.vx * d); p.y += p.vy * d; const ny = p.y + 34; p.ground = false;
    if (p.vy >= 0) { for (const q of plats) if (oy <= q[1] + 1 && ny >= q[1] && p.x > q[0] - 12 && p.x < q[0] + q[2] * 36 + 12) { p.y = q[1] - 34; p.vy = 0; p.ground = true; } if (oy <= GY + 1 && ny >= GY && solid(p.x)) { p.y = GY - 34; p.vy = 0; p.ground = true; } }
    if (p.y > VH + 40) hurt(true);
    for (const e of gems) if (!e.got && Math.hypot(e.x - p.x, e.y - p.y - 17) < 30) { e.got = 1; score++; }
    for (const b of bugs) { if (b.dead) continue; b.x += b.d * 70 * d; if (b.x < b.a) b.d = 1; if (b.x > b.b) b.d = -1; if (Math.abs(b.x - p.x) < 28 && p.y + 34 > GY - 28 && p.y < GY) { if (p.vy > 60 && oy < GY - 12) { b.dead = 1; p.vy = -420; } else hurt(); } }
    if (p.x > END - 60) st = 'win';
    cam += (Math.max(0, Math.min(END - VW + 60, p.x - 330)) - cam) * Math.min(1, d * 7);
  }
  const rr = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  function draw() {
    const s = g.createLinearGradient(0, 0, 0, VH); s.addColorStop(0, '#0a1250'); s.addColorStop(1, '#1c2f96'); g.fillStyle = s; g.fillRect(0, 0, VW, VH);
    g.fillStyle = '#ffffffb0'; for (let i = 0; i < 60; i++) { const x = ((i * 197 - cam * .1) % 1000 + 1000) % 1000; g.fillRect(x, (i * 83) % 250, 2, 2); }
    for (const [f, col, k] of [[.25, '#142384', 90], [.5, '#101b66', 130]]) { g.fillStyle = col; const o = cam * f; for (let i = Math.floor(o / k); i < (o + VW) / k + 1; i++) { const h = 70 + (i * 7919 % 97 + 97) % 97 * (f < .4 ? 1.6 : 1); g.fillRect(i * k - o, GY - h, k - 14, h); } }
    g.save(); g.translate(-Math.round(cam), 0);
    let x = -50; for (const q of [...gaps, [END + 300, 0]]) { g.fillStyle = '#0b1140'; g.fillRect(x, GY, q[0] - x, VH); g.fillStyle = '#74e6c4'; g.fillRect(x, GY, q[0] - x, 5); x = q[1]; }
    g.textAlign = 'center'; g.font = '600 15px "JetBrains Mono",Consolas,monospace';
    for (const q of plats) for (let i = 0; i < q[2]; i++) { rr(q[0] + i * 36 + 1, q[1], 34, 32, 4, '#e07a35'); g.fillStyle = '#ffb066'; g.fillRect(q[0] + i * 36 + 4, q[1] + 2, 28, 4); g.fillStyle = '#4a1c05'; g.fillText(i % 2 ? '[]' : '{}', q[0] + i * 36 + 18, q[1] + 23); }
    for (const e of gems) if (!e.got) { const y = e.y + Math.sin(t * 4 + e.x) * 4; g.fillStyle = '#74e6c4'; g.beginPath(); g.moveTo(e.x, y - 11); g.lineTo(e.x + 9, y); g.lineTo(e.x, y + 11); g.lineTo(e.x - 9, y); g.fill(); g.fillStyle = '#d4fff1'; g.beginPath(); g.moveTo(e.x, y - 11); g.lineTo(e.x - 9, y); g.lineTo(e.x, y); g.fill(); }
    for (const b of bugs) if (!b.dead) { g.strokeStyle = '#2a0d4d'; g.lineWidth = 3; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(b.x + i * 9, GY - 10); g.lineTo(b.x + i * 12 + Math.sin(t * 16 + i) * 3, GY); g.stroke(); } g.fillStyle = '#b25cff'; g.beginPath(); g.arc(b.x, GY - 9, 18, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x + b.d * 9, GY - 16, 4.500, 0, 7); g.fill(); g.fillStyle = '#1a0633'; g.fillRect(b.x + b.d * 10 - 1, GY - 18, 3, 4); }
    g.fillStyle = '#d5daf7'; g.fillRect(END - 40, GY - 150, 5, 150); g.fillStyle = '#ffb066'; g.beginPath(); g.moveTo(END - 35, GY - 150); g.lineTo(END + 55, GY - 128); g.lineTo(END - 35, GY - 106); g.fill(); g.fillStyle = '#4a1c05'; g.fillText('ship', END - 8, GY - 123);
    if (inv <= 0 || Math.floor(t * 12) % 2) { g.save(); g.translate(p.x, p.y); g.scale(p.face, 1); const w = p.ground && Math.abs(p.vx) > 30 ? Math.sin(t * 18) * 5 : 0; rr(-9 + w, 27, 7, 8, 2, '#20140f'); rr(3 - w, 27, 7, 8, 2, '#20140f'); rr(-12, 14, 24, 15, 4, '#ffb066'); rr(-11, -4, 22, 20, 6, '#d9925f'); rr(-12, -7, 24, 9, 4, '#1a1020'); g.fillStyle = '#fff'; g.fillRect(3, 4, 5, 5); g.fillStyle = '#1a1020'; g.fillRect(6, 5, 2, 4); g.restore(); }
    g.restore();
    rr(18, 16, 330, 42, 10, '#050a30cc'); g.textAlign = 'left'; g.font = '600 20px "JetBrains Mono",Consolas,monospace'; g.fillStyle = '#ff6f78'; g.fillText('♥'.repeat(Math.max(0, lives)), 34, 44); g.fillStyle = '#74e6c4'; g.fillText(`Samples ${score}/${gems.length}`, 120, 44);
    g.fillStyle = '#ffffff30'; g.fillRect(VW - 260, 34, 236, 6); g.fillStyle = '#ffb066'; g.fillRect(VW - 260, 34, 236 * Math.min(1, p.x / END), 6);
    if (t < 6 && !auto) { g.fillStyle = '#fff'; g.font = '500 20px Inter,sans-serif'; g.textAlign = 'center'; g.fillText('Arrow keys to run, space to jump. Collect samples, avoid the bugs.', VW / 2, 110); }
    if (st != 'play') { g.fillStyle = '#050a30d9'; g.fillRect(0, 0, VW, VH); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '700 56px "Bricolage Grotesque",sans-serif'; g.fillText(st == 'win' ? 'Shipped!' : 'Too many bugs.', VW / 2, 230); g.font = '500 22px Inter,sans-serif'; g.fillStyle = '#c9cff5'; g.fillText(`You collected ${score} of ${gems.length} samples. Jump to play again.`, VW / 2, 278); }
  }
  function loop(n) { raf = requestAnimationFrame(loop); acc += Math.min((n - last) / 1000, .1); last = n; while (acc > 1 / 120) { step(1 / 120); acc -= 1 / 120; } draw(); }
  const map = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'jump', w: 'jump', W: 'jump', ' ': 'jump' };
  function press(k, v) { if (v && !keys[k]) { auto = false; if (k == 'jump' && st != 'play') { reset(); held = true; } } keys[k] = v; }
  addEventListener('keydown', e => { const k = map[e.key]; if (!raf || !k || (e.target.closest?.('button,a') && e.key == ' ')) return; e.preventDefault(); press(k, 1); });
  addEventListener('keyup', e => { const k = map[e.key]; if (k) keys[k] = 0; });
  addEventListener('blur', () => { keys.left = keys.right = keys.jump = 0; });
  document.querySelectorAll('.keys button').forEach(b => { b.onpointerdown = e => { e.preventDefault(); press(b.dataset.k, 1); }; b.onpointerup = b.onpointercancel = b.onpointerleave = () => { keys[b.dataset.k] = 0; }; });
  c.addEventListener('pointerdown', () => { if (st != 'play') { reset(); } });
  return {
    start(a) { cancelAnimationFrame(raf); keys.left = keys.right = keys.jump = 0; reset(); auto = !!a; last = performance.now(); acc = 0; raf = requestAnimationFrame(loop); },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    // plays the level with the autopilot, without drawing; used to check that it can be finished
    test() { reset(); auto = true; for (let i = 0; i < 120 * 60 && st == 'play'; i++) step(1 / 120); const r = { st, score, of: gems.length, lives, t: +t.toFixed(1), x: Math.round(p.x) }; auto = false; reset(); return r; },
  };
})();
