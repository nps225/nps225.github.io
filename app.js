{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const labels = { active: 'In progress', paused: 'Paused', finished: 'Finished' };
const clamp = x => Math.max(0, Math.min(1, x));
const still = matchMedia('(prefers-reduced-motion:reduce)');

/* Content */
const art = p => `<div class="art" data-draw="${esc(p.shape)}" aria-hidden="true"></div>`;
const meta = p => `${labels[p.status]}, ${esc(p.year)}. ${esc(p.role)}.<br>${esc(p.stack.join(', '))}`;
const code = p => p.link ? `<p><a href="${esc(p.link)}" aria-label="View the code for ${esc(p.name)} on GitHub">View the code</a></p>` : '';
const sized = z => projects.filter(p => p.size === z);
$('large').innerHTML = sized('large').map(p => `<article class="rise" id="${esc(p.id)}">${art(p)}<h3>${esc(p.name)}</h3><p>${esc(p.line)}</p><p class="soft">${esc(p.how)}</p><p class="meta">${meta(p)}</p>${code(p)}</article>`).join('');
$('small').innerHTML = sized('small').map(p => `<li class="rise" id="${esc(p.id)}">${art(p)}<div class="about"><h3>${esc(p.name)}</h3><p>${esc(p.line)}${p.result ? ' ' + esc(p.result) : ''}</p></div>
  <span class="meta stack">${esc(p.stack.join(', '))}</span><span class="meta year">${p.status === 'finished' ? '' : labels[p.status] + ', '}${esc(p.year)}</span><div class="link">${code(p)}</div></li>`).join('');
$('repo').href = me.github;

const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a.at(-1) : a.join('');
$('places').textContent = list(me.places); $('parks').textContent = list(me.parks);
const contacts = [[me.email, me.email && 'mailto:' + me.email], ['LinkedIn', me.linkedin], ['GitHub', me.github]]
  .filter(l => l[1]).map(l => `<a href="${esc(l[1])}">${esc(l[0])}</a>`).join('');
for (const e of document.querySelectorAll('[data-links]')) e.innerHTML = contacts;

/* Scroll scenes: each step holds for a moment, then the sky, hills and lights move on to the next. */
const scenes = [...document.querySelectorAll('[data-sky]')], steps = [...document.querySelectorAll('.step')], copies = steps.map(s => s.querySelector('.copy'));
const rises = [...document.querySelectorAll('.rise')], arts = [...document.querySelectorAll('.art')], links = [...document.querySelectorAll('#jump a')], nav = document.querySelector('nav'), jump = $('jump'), arrow = $('next');
const cv = $('stage'), cx = cv.getContext('2d');
// Colours of the lights: plain, warm, blue. Dark enough to read by day, glowing at night.
const inks = { day: ['#1d3c49', '#b8321f', '#14549c'], night: ['#fbf0d2', '#ffc766', '#8fd2ff'] };
let W, H, tops;
const measure = () => {
  W = innerWidth; H = innerHeight; const d = Math.min(devicePixelRatio || 1, 2);
  cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); landscape.resize(W, H);
  tops = scenes.map(s => { const r = s.getBoundingClientRect(); return [r.top + scrollY, r.height]; });
};
const where = () => {
  let i = 0; while (i < scenes.length - 1 && scrollY >= tops[i + 1][0]) i++;
  if (i === scenes.length - 1) return [i, 0];
  const rest = tops[i][0] + Math.max(0, tops[i][1] - H);
  return [i, clamp((scrollY - rest) / (tops[i + 1][0] - rest))];
};
const ease = x => x * x * (3 - 2 * x);
const lights = (i, f, t, night) => {
  const narrow = W <= 900, x0 = W * (narrow ? .5 : .73), y0 = H * (narrow ? .195 : .385), k = narrow ? Math.min(W * .38, H * .12) : Math.min(W * .21, H * .28), unit = Math.max(1.25, k / 125);
  const v = { left: -x0 / k, right: (W - x0) / k, ground: (H * .945 - y0) / k, bottom: (H - y0) / k };
  const slots = s => arts.filter(e => s.contains(e)).map(e => { const r = e.getBoundingClientRect(), z = Math.min(r.width, r.height) / 2; return { shape: e.dataset.draw, x: (r.left + r.width / 2 - x0) / k, y: (r.top + r.height / 2 - y0) / k, size: z / k, dot: Math.max(.5, z / k * 1.05) }; });
  const form = s => shapes[s.dataset.shape](t, { ...v, slots: slots(s) }), a = form(scenes[i]), b = f ? form(scenes[i + 1]) : a;
  for (let n = 0; n < (f ? DOTS : a.length); n++) {
    const p = a[n % a.length], q = f ? b[n % b.length] : p;
    const e = still.matches ? +(f > .5) : ease(clamp((f - .1 - .25 * (n * 37 % DOTS) / DOTS) / .55));
    const swirl = Math.sin(e * Math.PI) * .25, ang = n * 2.4, c = e < .5 ? p[2] : q[2];
    const x = x0 + k * (p[0] + (q[0] - p[0]) * e + swirl * Math.cos(ang)), y = y0 + k * (p[1] + (q[1] - p[1]) * e + swirl * Math.sin(ang)), r = Math.max(.45, unit * (p[3] + (q[3] - p[3]) * e));
    cx.fillStyle = inks[night ? 'night' : 'day'][c];
    if (night && c) { cx.globalAlpha = .16; cx.beginPath(); cx.arc(x, y, r * 2.8, 0, 7); cx.fill(); cx.globalAlpha = 1; }
    cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill();
  }
};
const draw = time => {
  const t = still.matches ? 0 : time / 1000, [i, g] = where(), f = still.matches ? +(g > .5) : g, A = scenes[i], B = scenes[Math.min(i + 1, scenes.length - 1)];
  const p = landscape.palette(skies[A.dataset.sky], skies[B.dataset.sky], ease(f));
  const people = +A.dataset.people + (B.dataset.people - A.dataset.people) * ease(f);
  const quiet = s => s.classList.contains('after') ? 1 : 0, calm = quiet(A) + (quiet(B) - quiet(A)) * f;
  document.documentElement.style.setProperty('--sky', landscape.css(p.top));
  landscape.paint(cx, p, i + f, scenes.length - 1, t, people, calm, () => lights(i, quiet(A) ? clamp((g - .45) / .55) : g, t, p.night > .5));
};
/* The arrow goes to the next section. A section taller than the screen is read a screenful at a time first. */
const ahead = () => {
  const end = document.documentElement.scrollHeight - innerHeight;
  if (scrollY >= end - 4) return 0;
  // Section tops can fall between pixels, and very short hops are not worth a press.
  let i = 0; while (i < scenes.length - 1 && scrollY >= tops[i + 1][0] - 4) i++;
  const [top, height] = tops[i], after = tops[i + 1], bottom = top + height - innerHeight;
  if (scenes[i].classList.contains('after') && scrollY < bottom - 120) return Math.min(bottom, scrollY + innerHeight * .8);
  const stop = after ? after[0] : end;
  return stop > end - 120 ? end : stop;
};
arrow.addEventListener('click', () => scrollTo({ top: ahead() }));
const text = () => {
  const [i, f] = where(), off = still.matches, w = W <= 900 ? .22 : .38;
  copies.forEach((c, n) => { c.style.opacity = off ? 1 : n === i ? 1 - clamp(f / w) : n === i + 1 ? clamp((f - 1 + w) / w) : 0; });
  rises.forEach(e => { const u = off ? 1 : clamp((H * (e.classList.contains('late') ? .78 : .97) - e.getBoundingClientRect().top + (e.shift || 0)) / (H * .22)); e.shift = (1 - u) * 36; e.style.opacity = u; e.style.transform = u < 1 ? `translateY(${e.shift}px)` : 'none'; });
  const dark = !skies[scenes[f > .5 ? i + 1 : i].dataset.sky].day;
  [nav, jump, arrow].forEach(e => e.classList.toggle('night', dark));
  const up = !ahead(); arrow.classList.toggle('up', up); arrow.setAttribute('aria-label', up ? 'Back to top' : 'Next section');
  const now = links.filter(l => document.querySelector(l.hash).getBoundingClientRect().top <= H * .5).pop();
  links.forEach(l => l === now ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
};
steps.forEach(s => s.classList.toggle('night', !skies[s.dataset.sky].day));
let queued = false;
const loop = time => { queued = false; draw(time); if (!still.matches && !document.hidden) next(); };
const next = () => { if (!queued) { queued = true; requestAnimationFrame(loop); } };
const refresh = () => { measure(); text(); next(); };
refresh();
const resized = new ResizeObserver(refresh); resized.observe(document.querySelector('main'));
addEventListener('resize', refresh); addEventListener('scroll', () => { text(); next(); }, { passive: true });
document.addEventListener('visibilitychange', next); still.addEventListener('change', refresh);
}
