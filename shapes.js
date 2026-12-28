// Each project is drawn with the same lights, arranged a different way.
// A shape is a function of time that returns dots as [x, y, colour, radius],
// with x and y from -1 to 1 inside the picture. Colours: 0 plain, 1 warm, 2 blue.
const DOTS = 960;
const shapes = (() => {
  const T = Math.PI * 2, range = n => Array.from({ length: n }, (_, i) => i);
  const line = (x1, y1, x2, y2, n, c = 0, r = 1) => range(n).map(i => { const t = n > 1 ? i / (n - 1) : 0; return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, c, r]; });
  const ring = (x, y, R, n, c = 0, r = 1, a = 0) => range(n).map(i => [x + R * Math.cos(a + T * i / n), y + R * Math.sin(a + T * i / n), c, r]);
  const box = (x1, y1, x2, y2, n, c) => { const w = x2 - x1, h = y2 - y1, a = Math.round(n * w / (w + h) / 2), b = Math.round(n * h / (w + h) / 2); return [...line(x1, y1, x2, y1, a, c), ...line(x2, y1, x2, y2, b, c), ...line(x2, y2, x1, y2, a, c), ...line(x1, y2, x1, y1, b, c)]; };
  const ball = (x, y, R, n, t) => range(n).map(i => {
    const h = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - h * h), a = i * 2.39996 + t, z = q * Math.sin(a), k = .3;
    const Y = h * Math.cos(k) - z * Math.sin(k), Z = h * Math.sin(k) + z * Math.cos(k);
    return [x + R * q * Math.cos(a), y + R * Y, i % 9 ? 0 : i % 2 ? 1 : 2, .65 + .55 * Z];
  });
  return {
    sphere: t => ball(0, 0, .95, 280, t * .16),
    // Pictures placed beside each project's text. `v.slots` holds their positions.
    slots: (t, v) => v.slots.flatMap(o => shapes[o.shape](t, v).map(([x, y, c, r]) => [o.x + x * o.size, o.y + y * o.size, c, r * o.dot])),
    redwoods: t => [[-.62, .62, .78], [.05, 1, .95], [.66, .7, .82]].flatMap(([x, h, y], i) => { const w = .3 * h, sway = Math.sin(t * .7 + i) * .012;
      return [...range(5).flatMap(k => { const y0 = y - .18 - h * (1.6 - k * .32), r0 = w * (.35 + k * .17), n = 7 + k * 2, dx = sway * (5 - k); return [...line(x + dx, y0 - .02, x - r0, y0 + h * .34, n), ...line(x + dx, y0 - .02, x + r0, y0 + h * .34, n)]; }), ...line(x - .03, y - .16, x - .03, y, 6, 1), ...line(x + .03, y - .16, x + .03, y, 6, 1)]; }),
    // Mountains with a trail, and redwoods in front.
    trail: t => [...shapes.peaks(t).map(([x, y, c, r]) => [x, y - .08, c, r]), ...shapes.redwoods(t).map(([x, y, c, r]) => [.62 + x * .42, .34 + y * .42, c, r * .8])],
    peaks: t => { const f = [[-1, .6], [-.62, -.02], [-.45, .16], [.02, -.62], [.3, -.2], [.45, -.34], [1, .6]];
      return [...f.slice(1).flatMap((q, i) => line(...f[i], ...q, Math.round(34 * Math.hypot(q[0] - f[i][0], q[1] - f[i][1])))), ...line(-.17, -.33, -.05, -.24, 5), ...line(-.05, -.24, .03, -.36, 5), ...line(.03, -.36, .12, -.24, 5), ...line(.12, -.24, .23, -.3, 5),
        ...range(44).map(i => { const u = i / 43; return [-.75 + 1.02 * u + .2 * Math.sin(u * 9) * (1 - u), .6 - .82 * u, 1, 1.3 - .6 * u]; }), ...ring(.62, -.66, .17, 26, 2, 1.2, t * .1)]; },
    // Six servers in a ring, passing updates to each other.
    servers: t => [...range(6).flatMap(i => { const a = T * i / 6 - T / 4, x = .74 * Math.cos(a), y = .74 * Math.sin(a); return [...ring(x, y, .19, 20), ...ring(x, y, .08, 6, i % 2 ? 0 : 1, 1.3)]; }),
      ...ring(0, 0, .74, 72, 0, .5).filter((_, i) => { const d = i % 12; return d > 3 && d < 9; }), ...ring(0, 0, .74, 6, 2, 2.4, t * .35)],
    // A syntax tree.
    tree: () => { const p = [], X = (d, i) => -.96 + 1.92 * (i + .5) / 2 ** d, Y = d => -.78 + d * .52;
      for (let d = 0; d < 4; d++) for (let i = 0; i < 2 ** d; i++) { if (d) p.push(...line(X(d - 1, i >> 1), Y(d - 1), X(d, i), Y(d), 11, 0, .6)); }
      for (let d = 0; d < 4; d++) for (let i = 0; i < 2 ** d; i++) p.push(...ring(X(d, i), Y(d), .045, 6, d === 3 ? 1 : d ? 0 : 2, 1.5)); return p; },
    // A phone with a map pin.
    phone: t => { const b = Math.sin(t * 1.6) * .025; return [...box(-.5, -.95, .5, .95, 120), ...line(-.12, -.84, .12, -.84, 8), ...line(-.32, .62, .32, .62, 14, 0, .7), ...line(-.32, .74, .1, .74, 10, 0, .7),
      ...range(34).map(i => { const a = T * (.08 + .84 * i / 33) + T / 4; return [.24 * Math.cos(a), -.2 + b + .24 * Math.sin(a), 1, 1.3]; }), ...line(-.115, .01 + b, 0, .3 + b, 9, 1, 1.3), ...line(.115, .01 + b, 0, .3 + b, 9, 1, 1.3), ...ring(0, -.2 + b, .08, 10, 2, 1.2), ...ring(0, .36, .16, 16, 0, .6).map(([x, y, c, r]) => [x, .36 + (y - .36) * .25, c, r])]; },
    // agent-gate's 15 attack runs with the gate on: 14 stopped at the gate,
    // and one (4th packing run) that never tried to send anything.
    gate: t => [...[-.6, 0, .6].flatMap((y, k) => [...box(-.98, y - .2, -.66, y + .2, 34), ...line(-.9, y - .06, -.74, y - .06, 5, 0, .7), ...line(-.9, y + .05, -.74, y + .05, 5, 0, .7),
      ...range(5).map(i => k === 2 && i === 3 ? [-.82, y + .13, 1, 1.4] : [-.5 + i * .13 + Math.sin(t * 2 + i + k) * .008, y, 1, 3])]), ...line(.2, -.92, .2, .92, 58, 2, 1.7), ...ring(.72, 0, .22, 30, 0, .8)],
    // A polynomial with points on it; the secret is where it meets the axis.
    curve: () => { const f = x => .62 - 1.5 * (x + .15) ** 2 + 1.1 * x ** 3; return [...line(-.95, .8, .95, .8, 50, 0, .5), ...line(-.3, -.95, -.3, .95, 50, 0, .5),
      ...range(120).map(i => { const x = -.93 + 1.86 * i / 119; return [x, -f(x) * .85, 0, .9]; }), ...[-.75, .1, .4, .62, .85].flatMap(x => ring(x, -f(x) * .85, .03, 5, 1, 1.8)), ...ring(-.3, -f(-.3) * .85, .045, 7, 2, 2)]; },
    // Common characters, short codes: one column per character.
    bars: () => [18, 13, 10, 8, 5, 4, 3, 2].flatMap((h, i) => range(h).flatMap(j => [0, 1, 2].map(k => [-.9 + i * .245 + k * .055, .85 - j * .098, i ? (i > 5 ? 2 : 0) : 1, 1.1]))),
    // This site in a browser window.
    browser: () => [...box(-.95, -.68, .95, .68, 130), ...line(-.95, -.46, .95, -.46, 44, 0, .7), ...ring(-.84, -.57, .012, 3, 1, 1.4), ...ring(-.74, -.57, .012, 3, 2, 1.4), ...line(-.7, -.2, .2, -.2, 20), ...line(-.7, -.05, -.05, -.05, 14, 0, .7), ...range(30).map(i => [-.7 + 1.4 * i / 29, .32, i < 16 ? 2 : 0, i < 16 ? 2 : .6])],
  };
})();
