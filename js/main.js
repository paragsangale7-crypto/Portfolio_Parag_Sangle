{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches, narrow = () => innerWidth <= 900 || innerWidth <= innerHeight;
let scene = null, screenOn = '', bookOn = '', menuOn = false, lightOn = true, page = 0, back = null, backY = 0, showT = 0;

/* ---------- static content ---------- */
$('#tools').innerHTML = SKILLS.map(s => `<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join('');
$('#paper').innerHTML = RESUME;
const clock = () => $$('.ist').forEach(e => e.textContent = new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' }) + ' IST');
clock(); setInterval(clock, 15000);

const talk = [['q', 'What is AnnaSetu?'], ['a', 'A platform that forecasts meal demand and flags surplus food.'], ['q', 'How accurate is the model?'], ['a', 'R² 0.9866, with a mean absolute error of 22.81.']];
$('#chat').innerHTML = talk.map(m => `<div class="${m[0]}">${m[1]}</div>`).join('');
if (!reduce) { const b = [...$('#chat').children]; const io = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; io.disconnect(); b.forEach((x, i) => { x.classList.add('off'); setTimeout(() => x.classList.remove('off'), 300 + i * 800); }); }, { threshold: .6 }); io.observe($('#chat')); }

/* ---------- lights and menu ---------- */
function setLight(v) { lightOn = v; root.classList.toggle('dark', !v); scene?.light(v); }
function setMenu(v) {
  menuOn = v; root.classList.toggle('menu', v); $('#menu').hidden = !v; $('#main').inert = v; $('#top').inert = v; $('#dock').inert = v;
  $('#cord').setAttribute('aria-expanded', v); $('#cord span').textContent = v ? 'Pull again' : 'Pull';
}
let menuT = 0;
function pull() { clearTimeout(menuT); if (menuOn || !lightOn) { setMenu(false); setLight(true); } else { endScreen(); setLight(false); menuT = setTimeout(() => setMenu(true), reduce ? 0 : 550); } }
{
  const c = $('#cord'); let y0 = null, d = 0;
  c.onpointerdown = e => { y0 = e.clientY; d = 0; c.setPointerCapture(e.pointerId); c.classList.add('drag'); };
  c.onpointermove = e => { if (y0 === null) return; d = Math.max(0, Math.min(70, e.clientY - y0)); c.style.setProperty('--pull', d + 'px'); };
  c.onpointerup = c.onpointercancel = () => { y0 = null; c.classList.remove('drag'); c.style.setProperty('--pull', '0px'); };
  c.onclick = () => { c.style.setProperty('--pull', '26px'); setTimeout(() => c.style.setProperty('--pull', '0px'), 130); pull(); };
}
$('#menu').onclick = e => { if (e.target.closest('a')) { setMenu(false); setLight(true); } };

/* ---------- monitor: résumé and game ---------- */
function fit() {
  const el = $('#screen'); let r;
  if (scene && !(narrow() && screenOn == 'resume')) r = scene.rect();
  if (!r) { const w = Math.min(innerWidth - 24, 1000); r = { x: (root.clientWidth - w) / 2, y: 84, w, h: innerHeight - 184 }; if (screenOn == 'game') r.h = Math.min(r.h, w * .5625); }
  if (narrow() && screenOn == 'game') { r = { x: 0, w: root.clientWidth, h: Math.min(innerHeight - 200, root.clientWidth * .55 + 130) }; r.y = (innerHeight - r.h) / 2; }
  Object.assign(el.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
}
function openScreen(kind, auto) {
  if (!screenOn) { backY = scrollY; back = document.activeElement; }
  endBook(); clearTimeout(showT); Game.stop(); $('#screen').hidden = true; screenOn = kind; root.classList.add('zoom', 'lock'); scrollTo({ top: 0, behavior: 'instant' }); scene?.mode(kind == 'code' ? 'code' : 'screen');
  if (kind == 'code') return;
  showT = setTimeout(() => {
    $('#paperWrap').hidden = $('#sDown').hidden = kind != 'resume'; $('#gameWrap').hidden = kind != 'game'; $('#sTitle').textContent = kind == 'resume' ? 'Parag-Sangle-Resume.pdf' : 'Data Run';
    $('#screen').hidden = false; fit(); if (kind == 'game') Game.start(auto); else $('#paperWrap').scrollTop = 0; if (!tour.on) (kind == 'game' ? $('#sClose') : $('#paperWrap')).focus({ preventScroll: true }); if (kind == 'game' && !tour.on) document.activeElement.blur();
  }, scene && !reduce ? 1050 : 0);
}
function endScreen(restore) {
  if (!screenOn) return; clearTimeout(showT); screenOn = ''; Game.stop(); $('#screen').hidden = true; root.classList.remove('zoom', 'lock'); scene?.mode('home');
  if (restore) { scrollTo({ top: backY, behavior: 'instant' }); back?.focus?.({ preventScroll: true }); }
}
$('#sClose').onclick = () => endScreen(true);
addEventListener('resize', () => { if (!$('#screen').hidden) requestAnimationFrame(() => requestAnimationFrame(fit)); });

/* ---------- books ---------- */
function showPage(n) {
  const L = $$('#book .leaf'); page = Math.max(0, Math.min(L.length - 1, n));
  L.forEach((l, i) => { l.classList.toggle('turned', i < page); l.style.zIndex = L.length - i; l.inert = i != page; });
  $('#bPrev').disabled = !page; $('#bNext').disabled = page == L.length - 1; $('#bNum').textContent = page ? `${page} of ${L.length - 1}` : 'Cover';
}
function openBook(id) {
  endScreen(true); const b = BOOKS[id]; if (!bookOn) back = document.activeElement; bookOn = id;
  $('#book').innerHTML = `<div class="leaf cover ${b.cls}"><h3>${b.title}</h3><em>${b.sub}</em><span>Click to open</span></div>` + b.pages.map(p => `<div class="leaf">${p}</div>`).join('');
  $('#bookWrap').hidden = false; $('#bookWrap').setAttribute('aria-label', b.title); root.classList.add('lock'); $('#main').inert = $('#top').inert = true; showPage(0); if (!tour.on) $('#bNext').focus();
}
function endBook() { if (!bookOn) return; bookOn = ''; $('#bookWrap').hidden = true; if (!screenOn) root.classList.remove('lock'); $('#main').inert = $('#top').inert = false; if (!tour.on) back?.focus?.({ preventScroll: true }); }
$('#bPrev').onclick = () => showPage(page - 1); $('#bNext').onclick = () => showPage(page + 1); $('#bClose').onclick = endBook;
$('#bookWrap').onclick = e => { if (e.target.id == 'bookWrap') endBook(); };
{ let x0 = 0; const b = $('#book'); b.onpointerdown = e => x0 = e.clientX; b.onclick = e => { const d = e.clientX - x0; if (d > 40) showPage(page - 1); else if (d < -40 || !getSelection().toString()) showPage(page + 1); }; }

/* ---------- actions ---------- */
function act(a) { if (a == 'lamp') setLight(!lightOn); else if (a == 'skills' || a == 'about') openBook(a); else openScreen(a); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (b && !b.dataset.moved) { e.preventDefault(); if (tour.on) stopTour(); act(b.dataset.act); return; }
  const a = e.target.closest('a[href^="#"]'); if (a) { if (tour.on) stopTour(); endScreen(); endBook(); }
});
addEventListener('keydown', e => {
  if (e.key == 'Escape') { if (tour.on) stopTour(); else if (bookOn) endBook(); else if (screenOn) endScreen(true); else if (menuOn) pull(); }
  if (bookOn && e.key == 'ArrowRight') showPage(page + 1); if (bookOn && e.key == 'ArrowLeft') showPage(page - 1);
});

/* ---------- journey ---------- */
const wave = $('#wave'), D = 'M10 225C70 225 90 80 170 80S290 235 370 235 470 70 540 70 610 130 630 150', at = [.07, .4, .68, .97];
wave.innerHTML = `<path d="${D}" fill="none" stroke="#26326e" stroke-width="4" stroke-linecap="round"/><path id="lit" d="${D}" fill="none" stroke="#ffb98a" stroke-width="5" stroke-linecap="round"/>`;
const lit = $('#lit'), len = lit.getTotalLength(); lit.style.strokeDasharray = len;
JOURNEY.forEach((s, i) => { const p = lit.getPointAtLength(len * at[i]); wave.insertAdjacentHTML('beforeend', `<g role="button" tabindex="0" aria-label="${s.y}: ${s.t}"><circle cx="${p.x}" cy="${p.y}" r="22" style="fill:transparent;stroke:none"/><circle cx="${p.x}" cy="${p.y}" r="8"/><text x="${p.x + [18, 18, 18, -16][i]}" y="${p.y + [24, -10, 24, 26][i]}" text-anchor="${i == 3 ? 'end' : 'start'}">${s.y}</text></g>`); });
wave.insertAdjacentHTML('beforeend', '<circle id="dot" r="6" fill="#fff"/>');
const nodes = $$('#wave g'); let stop = -1;
const jgo = (f, smooth) => { const j = $('#journey'); scrollTo({ top: j.offsetTop + f * (j.offsetHeight - innerHeight), behavior: smooth && !reduce ? 'smooth' : 'instant' }); };
nodes.forEach((n, i) => { const go = () => jgo((i + .5) / 4, true); n.onclick = go; n.onkeydown = e => { if (e.key == 'Enter' || e.key == ' ') { e.preventDefault(); go(); } }; });
function road() {
  const j = $('#journey'), f = Math.max(0, Math.min(1, (scrollY - j.offsetTop) / (j.offsetHeight - innerHeight))), i = Math.min(3, Math.floor(f * 4));
  // the line reaches each stop in the middle of that stop's stretch of scroll
  const xs = [0, .125, .375, .625, .875, 1], ys = [0, ...at, 1]; let k = 0; while (k < 4 && f > xs[k + 1]) k++;
  const u = ys[k] + (ys[k + 1] - ys[k]) * Math.min(1, (f - xs[k]) / (xs[k + 1] - xs[k])), p = lit.getPointAtLength(len * u);
  lit.style.strokeDashoffset = len * (1 - u); $('#dot').setAttribute('cx', p.x); $('#dot').setAttribute('cy', p.y); nodes.forEach((n, q) => n.classList.toggle('on', u >= at[q] - .005));
  if (i != stop) { stop = i; const s = JOURNEY[i]; $('#yr').textContent = s.y; $('#jt').textContent = s.t; $('#jo').textContent = s.o; $('#jd').textContent = s.d; if (!reduce) $('.stop').animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], 350); }
}
const dock = $$('#dock a'), secs = dock.map(a => $(a.hash));
function onScroll() { road(); root.classList.toggle('scrolled', scrollY > innerHeight * .45); let n = 0; secs.forEach((s, i) => { if (s.offsetTop <= scrollY + innerHeight * .45) n = i; }); if (innerHeight + scrollY >= root.scrollHeight - 60) n = 5; dock.forEach((a, i) => { a.classList.toggle('on', i == n); if (i == n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);

/* ---------- pinboard ---------- */
$$('.board .it').forEach(it => {
  let s = null, x = 0, y = 0; it.ondragstart = e => e.preventDefault();
  it.addEventListener('pointerdown', e => { delete it.dataset.moved; if (innerWidth <= 600 || e.button) return; s = [e.clientX - x, e.clientY - y, e.clientX, e.clientY]; });
  addEventListener('pointermove', e => { if (!s) return; if (!it.dataset.moved && Math.hypot(e.clientX - s[2], e.clientY - s[3]) < 6) return; it.dataset.moved = 1; it.classList.add('drag'); const b = $('#board'); x = Math.max(-it.offsetLeft, Math.min(b.clientWidth - it.offsetLeft - it.offsetWidth, e.clientX - s[0])); y = Math.max(-it.offsetTop, Math.min(b.clientHeight - it.offsetTop - it.offsetHeight, e.clientY - s[1])); it.style.translate = `${x}px ${y}px`; it.style.zIndex = 5; });
  const up = () => { if (!s) return; s = null; it.classList.remove('drag'); it.style.zIndex = ''; setTimeout(() => delete it.dataset.moved); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  it.addEventListener('click', e => { if (it.dataset.moved) { e.preventDefault(); } });
});

/* ---------- guided tour ---------- */
const to = id => scrollTo({ top: $(id).offsetTop - (id == '#home' || id == '#journey' ? 0 : 10), behavior: reduce ? 'instant' : 'smooth' });
const home = () => scrollTo({ top: 0, behavior: 'instant' });
const STEPS = [
  { s: 4, c: "Welcome to Parag's desk.", go: home },
  { s: 8, c: 'The monitor introduces him in Python.', go: () => openScreen('code') },
  { s: 3, c: 'Pull the cord and the lamp goes out.', go: () => { home(); setLight(false); } },
  { s: 3, c: 'With the lights off, you get the menu.', go: () => { home(); setLight(false); setMenu(true); } },
  { s: 11, c: 'The books open. This one holds his skills.', go: () => { home(); openBook('skills'); }, tick: f => { const n = Math.min(4, Math.floor(f * 5.5)); if (n != page) showPage(n); } },
  { s: 9, c: 'The monitor also runs a game. The tour is playing it now.', go: () => openScreen('game', true) },
  { s: 7, c: 'His full résumé, on the same screen.', go: () => openScreen('resume'), tick: f => { const w = $('#paperWrap'); if (f > .3) w.scrollTop = (f - .3) / .6 * (w.scrollHeight - w.clientHeight); } },
  { s: 6, c: 'AnnaSetu forecasts meals to cut food waste.', go: () => to('#work'), tick: f => { if (f > .35 && !tour.b) { tour.b = 1; const c = $('.feature'); scrollTo({ top: c.getBoundingClientRect().top + scrollY - 90, behavior: reduce ? 'instant' : 'smooth' }); } } },
  { s: 6, c: 'Two more projects: one sees, one reads.', go: () => to('#projects') },
  { s: 10, c: 'The road so far, and where it leads.', go: () => jgo(0), tick: f => jgo(Math.min(1, f * 1.08)) },
  { s: 6, c: 'Everything on the pinboard can be moved. Say hello.', go: () => to('#contact') },
];
const TOTAL = STEPS.reduce((a, s) => a + s.s, 0), mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const tour = { on: false, i: 0, t: 0, play: true, speed: 1, last: 0, b: 0 };
$('#tSeg').innerHTML = STEPS.map((s, i) => `<button style="flex-grow:${s.s}" aria-label="Go to: ${s.c}"><i></i></button>`).join('');
const icon = p => { $('#tPlay').innerHTML = `<svg viewBox="0 0 12 12" width="13"><path d="${p ? 'M2 1h3v10H2zM7 1h3v10H7z' : 'M2 0l10 6-10 6z'}" fill="currentColor"/></svg>`; $('#tPlay').setAttribute('aria-label', p ? 'Pause' : 'Play'); };
function calm() { clearTimeout(menuT); endScreen(); endBook(); setMenu(false); setLight(true); }
function goStep(i) { if (i >= STEPS.length) return stopTour(true); tour.i = Math.max(0, i); tour.t = 0; tour.b = 0; calm(); $('#tCap').textContent = STEPS[tour.i].c; STEPS[tour.i].go(); }
function tick(n) {
  if (!tour.on) return; requestAnimationFrame(tick); const d = Math.min((n - tour.last) / 1000, .1) * tour.speed; tour.last = n; const s = STEPS[tour.i];
  if (tour.play) { tour.t += d; s.tick?.(Math.min(1, tour.t / s.s)); }
  $$('#tSeg i').forEach((e, i) => e.style.width = (i < tour.i ? 100 : i > tour.i ? 0 : Math.min(100, tour.t / s.s * 100)) + '%');
  $('#tTime').textContent = `${mm(STEPS.slice(0, tour.i).reduce((a, x) => a + x.s, 0) + tour.t)} / ${mm(TOTAL)}`;
  if (tour.play && tour.t >= s.s) goStep(tour.i + 1);
}
function setPlay(v) { tour.play = v; icon(v); }
function startTour() { if (tour.on) return stopTour(); tour.on = true; tour.last = performance.now(); root.classList.add('touring'); $('#tour').hidden = false; setPlay(true); goStep(0); requestAnimationFrame(tick); }
function stopTour(done) { tour.on = false; root.classList.remove('touring'); $('#tour').hidden = true; calm(); if (done) to('#home'); }
$('#tourBtn').onclick = startTour; $('#tPlay').onclick = () => setPlay(!tour.play); $('#tPrev').onclick = () => goStep(tour.i - 1); $('#tNext').onclick = () => goStep(tour.i + 1); $('#tClose').onclick = () => stopTour();
$('#tSpeed').onclick = e => { tour.speed = tour.speed % 3 + 1; e.currentTarget.textContent = tour.speed + '×'; };
$$('#tSeg button').forEach((b, i) => b.onclick = () => goStep(i));
for (const ev of ['wheel', 'touchmove']) addEventListener(ev, () => { if (tour.on && !screenOn && !bookOn) stopTour(); }, { passive: true });

/* ---------- start ---------- */
onScroll();
const lib = document.createElement('script'); lib.src = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
lib.onload = () => { try { scene = createScene($('#scene'), a => { if (tour.on) stopTour(); act(a); }); scene.light(lightOn); if (screenOn) scene.mode(screenOn == 'code' ? 'code' : 'screen'); } catch (e) { console.error(e); scene = null; root.classList.add('nogl'); } };
lib.onerror = () => root.classList.add('nogl'); document.head.append(lib);
}
