// The 3D desk. Everything is modelled in code; no image files.
function createScene(canvas, onAct) {
  const T = THREE, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  const S = new T.Scene(); S.background = new T.Color(0x05060f);
  const cam = new T.PerspectiveCamera(30, 1, .1, 80);

  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .75, ...o });
  const add = (geo, m, x, y, z, p = S, cast = true) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
  const box = (w, h, d, m, x, y, z, p, c) => add(new T.BoxGeometry(w, h, d), m, x, y, z, p, c);
  const cyl = (a, b, h, m, x, y, z, p, c) => add(new T.CylinderGeometry(a, b, h, 40), m, x, y, z, p, c);
  const rod = (a, b, r, m, p) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A); const o = add(new T.CylinderGeometry(r, r, d.length(), 16), m, 0, 0, 0, p); o.position.copy(A).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return o; };
  const group = (act, tip) => { const g = new T.Group(); g.userData = { act, tip }; S.add(g); return g; };
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

  // room
  box(60, 40, .1, mat(0x8b7a66, { roughness: .95 }), 0, 5, -1.55, S, false);
  box(60, .1, 30, mat(0x241a1c), 0, -2.6, 10, S, false);
  const dark = mat(0x1c1518), wood = mat(0x7a3f22, { roughness: .6 });
  // desk with a drawn grain
  const grain = tex(1024, 512, (c, w, h) => { c.fillStyle = '#9a5530'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(${i % 2 ? '60,24,10' : '205,130,80'},${.04 + Math.random() * .08})`; c.lineWidth = 1 + Math.random() * 3; c.beginPath(); const y = Math.random() * h; c.moveTo(0, y); c.bezierCurveTo(w * .3, y + 18 * Math.random(), w * .6, y - 18 * Math.random(), w, y); c.stroke(); } });
  box(5.4, .12, 2.3, new T.MeshStandardMaterial({ map: grain, roughness: .55 }), 0, -.06, 0);
  for (const x of [-2.5, 2.5]) for (const z of [-.95, .95]) box(.13, 2.5, .13, dark, x, -1.37, z);
  box(5, .28, .06, dark, 0, -.27, .9);
  // shelf
  box(2.3, .07, .55, wood, -1.5, 2.62, -1.25);
  [[0xb5432f, .62], [0xe09a3a, .7], [0x35549e, .56], [0xe9dcc3, .66], [0x7c2147, .6]].forEach(([c, h], i) => { const b = box(.12, h, .38, mat(c), -2.4 + i * .15, 2.66 + h / 2, -1.25); if (i == 4) { b.rotation.z = .2; b.position.x += .07; } });
  cyl(.13, .1, .22, mat(0xc4683a), -.75, 2.77, -1.2); add(new T.IcosahedronGeometry(.19, 1), mat(0x4c7a45), -.75, 3.0, -1.2);
  // window: night sky behind panes
  const sky = tex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a1450'); g.addColorStop(1, '#283a8c'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) c.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); c.fillStyle = '#ffe9c4'; c.beginPath(); c.arc(176, 76, 20, 0, 7); c.fill(); });
  add(new T.PlaneGeometry(1.9, 2.2), new T.MeshBasicMaterial({ map: sky, color: 0x7788bb }), 2.75, 2.35, -1.48, S, false);
  for (const [w, h, x, y] of [[2.1, .1, 2.75, 3.5], [2.1, .1, 2.75, 1.2], [.1, 2.4, 1.75, 2.35], [.1, 2.4, 3.75, 2.35], [2, .06, 2.75, 2.35], [.06, 2.3, 2.75, 2.35]]) box(w, h, .1, dark, x, y, -1.44);

  // monitor
  const mon = group('game', 'Play the game'); mon.position.set(.45, 0, -.45); mon.rotation.y = -.1;
  const metal = mat(0x17181f, { metalness: .5, roughness: .4 });
  box(2.52, 1.5, .08, metal, 0, 1.3, 0, mon); box(.2, .7, .08, metal, 0, .35, -.07, mon); box(.85, .035, .5, metal, 0, .02, -.02, mon);
  const sc = document.createElement('canvas'); sc.width = 1280; sc.height = 720; const cx = sc.getContext('2d');
  const st = new T.CanvasTexture(sc); st.colorSpace = T.SRGBColorSpace; st.anisotropy = 8;
  const scrM = new T.MeshBasicMaterial({ map: st, toneMapped: false });
  const scr = add(new T.PlaneGeometry(2.4, 1.35), scrM, 0, 1.31, .042, mon, false);
  const note = (t, c, x, y, r) => { const n = add(new T.PlaneGeometry(.25, .25), new T.MeshStandardMaterial({ side: 2, map: tex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#33200a'; g.font = 'italic 54px Georgia,serif'; g.textAlign = 'center'; t.split('|').forEach((s, i, a) => g.fillText(s, w / 2, h / 2 + 18 + (i - (a.length - 1) / 2) * 58)); }) }), x, y, .06, mon, false); n.rotation.z = r; };
  note('hello!', '#ffe27a', -1.29, 1.86, .1); note('SIH', '#f2a03d', 1.3, 1.9, -.06); note('learn|GenAI', '#ec6a5c', 1.31, 1.56, .08);

  // lamp
  const lamp = group('lamp', 'Switch the lamp'), brass = mat(0xc9713f, { metalness: .45, roughness: .4 });
  cyl(.27, .3, .06, brass, -1.95, .03, -.3, lamp); rod([-1.95, .05, -.3], [-1.95, 1.5, -.3], .028, brass, lamp);
  add(new T.SphereGeometry(.065, 20, 14), brass, -1.95, 1.5, -.3, lamp); rod([-1.95, 1.5, -.3], [-1.28, 1.34, -.12], .026, brass, lamp);
  const head = new T.Group(); head.position.set(-1.22, 1.24, -.1); head.rotation.z = .38; lamp.add(head);
  add(new T.CylinderGeometry(.09, .28, .38, 40, 1, true), mat(0x2b3672, { side: 2, metalness: .2, roughness: .45 }), 0, 0, 0, head, false); cyl(.09, .09, .05, brass, 0, .2, 0, head, false);
  const bulbM = new T.MeshBasicMaterial({ color: 0xffe2b0 }); const bulb = add(new T.SphereGeometry(.1, 20, 16), bulbM, 0, -.15, 0, head, false);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: tex(128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,200,120,.9)'); g.addColorStop(.3, 'rgba(255,150,60,.3)'); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), blending: T.AdditiveBlending, depthWrite: false })); glow.scale.setScalar(1.5); glow.position.set(-1.14, 1.05, .1); S.add(glow);
  const spot = new T.SpotLight(0xffc58a, 0, 14, 1.15, .9, 1.7); spot.position.set(-1.12, 1.02, -.08); spot.target.position.set(-.7, 0, .3); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.0008; spot.shadow.normalBias = .02; spot.shadow.camera.near = .1; S.add(spot, spot.target);
  const wall = new T.PointLight(0xffc087, 0, 12, 1.6); wall.position.set(-.95, 1.2, .5); S.add(wall);
  const blue = new T.PointLight(0x5c7dff, 0, 6, 1.8); blue.position.set(.45, 1.2, .8); S.add(blue);
  const hemi = new T.HemisphereLight(0x6f86e0, 0x2a1a20, .3); S.add(hemi);

  // book stack
  const stack = (act, tip, c, y, r) => { const g = group(act, tip); g.position.set(-.95, y, .5); g.rotation.y = r; const m = mat(c, { roughness: .5 }); box(.72, .025, .52, m, 0, .0125, 0, g); box(.69, .09, .48, mat(0xf3e6cc), .005, .07, 0, g); box(.72, .025, .52, m, 0, .127, 0, g); box(.025, .14, .52, m, -.36, .07, 0, g); return g; };
  stack('about', 'Open my story', 0x2947c4, 0, .14); stack('skills', 'Open the skills book', 0x9c2456, .14, -.1);

  // mat, keyboard, mouse, notepad, mug
  box(2.5, .012, .85, mat(0x283055, { roughness: .9 }), .75, .006, .55);
  const kb = new T.Group(); kb.position.set(.42, .04, .52); kb.rotation.y = -.02; S.add(kb); box(1.3, .05, .46, mat(0x9aa0b4), 0, 0, 0, kb);
  const keys = new T.InstancedMesh(new T.BoxGeometry(.074, .035, .074), mat(0xe9e7ef), 70), M = new T.Matrix4(); let k = 0;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) keys.setMatrixAt(k++, M.makeTranslation(-.585 + c * .09, .04, -.18 + r * .09)); keys.castShadow = keys.receiveShadow = true; kb.add(keys);
  const mouse = add(new T.SphereGeometry(.11, 24, 16), mat(0x2b2e3d, { roughness: .4 }), 1.4, .04, .6); mouse.scale.set(.75, .5, 1.15);
  const pad = box(.42, .025, .52, mat(0xf4efe6), 1.72, .013, .1); pad.rotation.y = -.2; rod([1.62, .045, .22], [1.86, .045, -.02], .012, mat(0xe0893e));
  const mug = mat(0xe8e2dc, { roughness: .35 }); cyl(.13, .115, .27, mug, 2.16, .135, .42); cyl(.112, .112, .01, mat(0x2a140b), 2.16, .268, .42); add(new T.TorusGeometry(.075, .018, 10, 24), mug, 2.31, .14, .42);
  // plant
  cyl(.21, .15, .34, mat(0xb9582f), 2.2, .17, -.45); cyl(.19, .19, .02, mat(0x20120c), 2.2, .34, -.45);
  for (let i = 0; i < 13; i++) { const a = i * 2.4, l = .55 + (i % 4) * .13, s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.09, l * .5, 0, l); s.quadraticCurveTo(-.09, l * .5, 0, 0); const g = new T.ShapeGeometry(s, 10), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j); p.setZ(j, y * y * .85); } g.computeVertexNormals(); const f = add(g, mat(i % 3 ? 0x3f7d43 : 0x5f9a4c, { side: 2 }), 2.2, .33, -.45); f.rotation.y = a; }

  // screen drawing
  const total = CODE.join('\n').length; let typed = reduce ? total : 0, on = 1;
  const COL = [[/^\s*#.*/, '#7f88b5'], [/^"[^"]*"(?=:)/, '#8fc7ff'], [/^"[^"]*"?/, '#ffc58a'], [/^\d[\d.]*/, '#74e6c4'], [/^build/, '#ffe27a'], [/^\w+/, '#e6e9ff'], [/^\s+/, '#fff'], [/^./, '#a4acd8']];
  function draw() {
    cx.fillStyle = '#0b1033'; cx.fillRect(0, 0, 1280, 720); cx.fillStyle = '#161d4a'; cx.fillRect(0, 0, 1280, 54);
    ['#ff6159', '#ffbd2e', '#28c941'].forEach((c, i) => { cx.fillStyle = c; cx.beginPath(); cx.arc(100 + i * 30, 27, 9, 0, 7); cx.fill(); });
    cx.font = '24px "JetBrains Mono",Consolas,monospace'; cx.fillStyle = '#cfd5f7'; cx.fillText('parag.py', 210, 35);
    cx.font = '27px "JetBrains Mono",Consolas,monospace'; let left = Math.floor(typed), y = 112, ex = 90, ey = y;
    for (let i = 0; i < CODE.length && left >= 0; i++, y += 42) { let s = CODE[i].slice(0, left), x = 90; left -= CODE[i].length + 1; cx.fillStyle = '#48518a'; cx.fillText(String(i + 1).padStart(2), 28, y);
      while (s) { const [re, c] = COL.find(r => r[0].test(s)), w = s.match(re)[0]; cx.fillStyle = c; cx.fillText(w, x, y); x += cx.measureText(w).width; s = s.slice(w.length); } ex = x; ey = y; }
    cx.fillStyle = '#ffb066'; cx.fillRect(ex + 2, ey - 24, 13, 30);
    cx.fillStyle = '#2b55d9'; cx.fillRect(0, 680, 1280, 40); cx.fillStyle = '#fff'; cx.font = '20px "JetBrains Mono",Consolas,monospace'; cx.fillText('Python   UTF-8', 28, 707); cx.textAlign = 'right'; cx.fillText('click the screen to play Data Run', 1252, 707); cx.textAlign = 'left'; st.needsUpdate = true;
  }
  draw(); document.fonts?.ready.then(draw);

  // camera: "home" shows the desk beside the text, "screen" faces the monitor
  const cur = { p: new T.Vector3(), l: new T.Vector3(), sx: 0, sy: 0 }, goal = { p: new T.Vector3(), l: new T.Vector3(), sx: 0, sy: 0 };
  let W = 1, H = 1, mode = 'home', mx = 0, my = 0, light = 1, lit = 1, run = true, last = 0, first = true;
  const n = new T.Vector3(0, 0, 1).applyAxisAngle(new T.Vector3(0, 1, 0), mon.rotation.y), ctr = new T.Vector3();
  function aim() {
    const A = W / H, tan = Math.tan(Math.PI / 12);
    if (mode == 'home') {
      if (W <= 900 || A <= 1) { const d = Math.max(5.7 / A / (2 * tan), 9); goal.p.set(-.8, 1.5 + d * .16, d); goal.l.set(0, .95, 0); goal.sx = 0; goal.sy = .56; }
      else { const d = 9.6 * Math.max(1, 1.72 / A); goal.p.set(-1.5, 2.6, d); goal.l.set(0, .95, 0); goal.sx = .4; goal.sy = .1; }
    } else { S.updateMatrixWorld(); scr.getWorldPosition(ctr); const f = mode == 'code' ? .56 : .82, topPad = mode == 'code' ? 0 : .02; const d = Math.max(1.35 / (2 * tan * Math.min(f, 1 - 170 / H)), 2.4 / (2 * tan * A * Math.min(.94, f + .06))); goal.p.copy(ctr).addScaledVector(n, d); goal.l.copy(ctr); goal.sx = 0; goal.sy = topPad; }
  }
  function place() { cam.position.copy(cur.p); cam.lookAt(cur.l); cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = -cur.sx; cam.projectionMatrix.elements[9] = cur.sy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); }
  function size() { const r = canvas.parentElement.getBoundingClientRect(); W = r.width; H = r.height; R.setPixelRatio(Math.min(devicePixelRatio, 1.75)); R.setSize(W, H, false); cam.aspect = W / H; aim(); if (first || mode != 'home') { cur.p.copy(goal.p); cur.l.copy(goal.l); cur.sx = goal.sx; cur.sy = goal.sy; first = false; } }
  const ro = new ResizeObserver(size); ro.observe(canvas.parentElement);

  // picking
  const ray = new T.Raycaster(), v2 = new T.Vector2(), tip = document.getElementById('tip'), targets = S.children.filter(o => o.userData.act);
  const pick = e => { const r = canvas.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(v2, cam); let o = ray.intersectObjects(targets, true)[0]?.object; while (o && !o.userData.act) o = o.parent; return o; };
  canvas.addEventListener('pointermove', e => { if (mode != 'home' || e.pointerType == 'touch') return; const o = pick(e); canvas.style.cursor = o ? 'pointer' : ''; tip.style.opacity = o ? 1 : 0; if (o) { tip.textContent = o.userData.tip; const r = canvas.getBoundingClientRect(); tip.style.transform = `translate(${Math.min(e.clientX - r.left + 14, W - 170)}px,${e.clientY - r.top + 20}px)`; } });
  canvas.addEventListener('pointerleave', () => tip.style.opacity = 0);
  canvas.addEventListener('click', e => { if (mode != 'home') return; const o = pick(e); if (o) { tip.style.opacity = 0; onAct(o.userData.act); } });
  if (!reduce) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });

  const io = new IntersectionObserver(e => { run = e[e.length - 1].isIntersecting; }); io.observe(canvas);
  const off = new T.Color(0x3a2416), hot = new T.Color(0xffe2b0), tmp = new T.Vector3();
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min((t - last) / 1000, .1); last = t; if (!run) return;
    const e = reduce ? 1 : 1 - Math.exp(-dt * 4.2); const par = mode == 'home' ? 1 : 0;
    tmp.copy(goal.p); tmp.x += mx * .7 * par; tmp.y -= my * .35 * par;
    cur.p.lerp(tmp, e); cur.l.lerp(goal.l, e); cur.sx += (goal.sx - cur.sx) * e; cur.sy += (goal.sy - cur.sy) * e; place();
    lit += (light - lit) * (reduce ? 1 : 1 - Math.exp(-dt * 9)); on = lit;
    spot.intensity = 34 * lit; wall.intensity = 13 * lit; blue.intensity = .5 + 1.2 * lit; hemi.intensity = .32 + .25 * lit; glow.material.opacity = lit; bulbM.color.lerpColors(off, hot, lit); scrM.color.setScalar(.22 + .78 * lit);
    if (typed < total) { const a = Math.floor(typed); typed = Math.min(total, typed + dt * 26); if (Math.floor(typed) != a) draw(); }
    R.render(S, cam);
  }
  requestAnimationFrame(frame);

  return {
    light(v) { light = v ? 1 : 0; },
    mode(m) { mode = m; aim(); if (m == 'code' && !reduce) typed = 0; tip.style.opacity = 0; },
    // where the monitor's glass ends up on the page once the camera arrives
    rect() { const c = [cur.p.clone(), cur.l.clone(), cur.sx, cur.sy]; cur.p.copy(goal.p); cur.l.copy(goal.l); cur.sx = goal.sx; cur.sy = goal.sy; place(); const q = (x, y) => scr.localToWorld(new T.Vector3(x, y, 0)).project(cam), a = q(-1.2, .675), b = q(1.2, -.675); [cur.p, cur.l, cur.sx, cur.sy] = c; place(); return { x: (a.x + 1) / 2 * W, y: (1 - a.y) / 2 * H, w: (b.x - a.x) / 2 * W, h: (a.y - b.y) / 2 * H }; },
  };
}
