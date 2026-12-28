// The landscape behind the page: an abstract journey from dawn to starlight
// and back to dawn. Each scene is a sky, two ridge colours and a light.
// `day: true` means dark text; otherwise the text is light.
const skies = {
  dawn:    { top: '#93bccb', low: '#fde8c8', far: '#c3cfc6', near: '#21483f', light: '#fff6dc', day: true },
  morning: { top: '#7fb6d6', low: '#eef4e4', far: '#b0cfd3', near: '#1f5145', light: '#ffffff', day: true },
  noon:    { top: '#86bfdc', low: '#f5f3da', far: '#aed0cd', near: '#23573f', light: '#ffffff', day: true },
  gold:    { top: '#b3cbc3', low: '#fbe2ad', far: '#d3c79c', near: '#3a4a2c', light: '#fff3cf', day: true },
  amber:   { top: '#e3ab86', low: '#fddca4', far: '#d9a582', near: '#4a2f33', light: '#fff0c4', day: true },
  dusk:    { top: '#25244f', low: '#8f4c6b', far: '#5e3a63', near: '#171431', light: '#ffd0a8' },
  night1:  { top: '#131a3e', low: '#54508c', far: '#363a70', near: '#090d22', light: '#fbeecb' },
  night2:  { top: '#0d1534', low: '#38558a', far: '#263d6b', near: '#070c1e', light: '#fbeecb' },
  night3:  { top: '#0a122e', low: '#2c5478', far: '#1d3a5c', near: '#060b1a', light: '#e4f1ff' },
  sunrise: { top: '#2f4378', low: '#f3ac86', far: '#8a6a90', near: '#1a1731', light: '#ffe9bd' },
};

const landscape = (() => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  for (const s of Object.values(skies)) for (const k of ['top', 'low', 'far', 'near', 'light']) s[k] = rgb(s[k]);
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`;
  const rand = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const peak = x => 1 - Math.abs(Math.sin(x));                       // sharp summits
  const LAYERS = [
    { amp: .46, len: .50, speed: .05, sharp: 1,   up: .16 },
    { amp: .27, len: .34, speed: .10, sharp: .95, up: .10 },
    { amp: .13, len: .36, speed: .18, sharp: .45, up: .065 },
    { amp: .07, len: .40, speed: .30, sharp: .1,  up: .015 },
    { amp: .03, len: .55, speed: .46, sharp: 0,   up: -.045 },
  ];
  let W = 1, H = 1, unit = 1, narrow = false;
  // Land sits low on the left, under the text, and climbs to the right.
  const base = (x, l) => H * (narrow ? .9 - l.up * .55 : .9 - l.up * .35 - (.045 + l.up * .6) * smooth(x / W));
  const smooth = x => { x = Math.max(0, Math.min(1, (x - .3) / .6)); return x * x * (3 - 2 * x); };
  const top = (x, n, pos) => {
    const l = LAYERS[n], w = (x + pos * l.speed * unit) / (l.len * unit) + n * 7.3;
    const soft = .5 + .5 * Math.sin(w * 1.9), hard = peak(w * 1.35) ** 1.7 * .66 + peak(w * 3.1 + 1) * .2 + peak(w * 7.7) * .09 + peak(w * 17.3) * .05;
    const reach = narrow ? .35 : .3 + .7 * smooth(x / W);
    return base(x, l) - H * l.amp * reach * (soft * (1 - l.sharp) + hard * l.sharp);
  };
  const ridge = (c, n, pos, drop, squash) => {
    c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) { const b = base(x, LAYERS[n]); c.lineTo(x, b + (top(x, n, pos) - b) * squash + drop); }
    c.lineTo(W, H); c.closePath(); c.fill();
  };
  // A cloaked traveller with a staff. (x, y) is the ground under their feet.
  const traveller = (c, x, y, h, step, staff, light) => {
    const lean = Math.sin(step) * h * .02;
    c.beginPath(); c.moveTo(x - h * .2, y); c.quadraticCurveTo(x - h * .13, y - h * .5, x + lean, y - h * .8);
    c.quadraticCurveTo(x + h * .14, y - h * .5, x + h * .17, y); c.closePath(); c.fill();
    c.beginPath(); c.arc(x + lean + h * .01, y - h * .86, h * .1, 0, 7); c.fill();
    if (!staff) return;
    c.lineWidth = Math.max(1, h * .035); c.strokeStyle = c.fillStyle; c.beginPath(); c.moveTo(x + h * .27, y); c.lineTo(x + h * .23, y - h * 1.05); c.stroke();
    const f = c.fillStyle; c.fillStyle = css(light, .25); c.beginPath(); c.arc(x + h * .23, y - h * 1.09, h * .15, 0, 7); c.fill();
    c.fillStyle = css(light); c.beginPath(); c.arc(x + h * .23, y - h * 1.09, h * .055, 0, 7); c.fill(); c.fillStyle = f;
  };
  // Landmarks pass by: `at` is the scene where they stand at `x` across the screen.
  const marks = [
    { n: 1, at: 1, x: .56, pace: 5, draw: (c, x, y, s) => { for (const [d, h, w] of [[-.05, .11, .016], [0, .19, .02], [.045, .13, .015]]) { c.beginPath(); c.moveTo(x + (d - w) * s, y + s * .06); c.lineTo(x + (d - w * .6) * s, y - h * s * .7); c.lineTo(x + d * s, y - h * s); c.lineTo(x + (d + w * .6) * s, y - h * s * .7); c.lineTo(x + (d + w) * s, y + s * .06); c.fill(); } } },
    { n: 2, at: 4, x: .6, pace: 3, draw: (c, x, y, s, light) => { c.fillRect(x - .018 * s, y - .13 * s, .036 * s, .2 * s); c.fillRect(x - .025 * s, y - .142 * s, .05 * s, .016 * s); c.beginPath(); c.moveTo(x - .023 * s, y - .142 * s); c.lineTo(x, y - .205 * s); c.lineTo(x + .023 * s, y - .142 * s); c.fill(); c.fillStyle = css(light); c.beginPath(); c.arc(x, y - .108 * s, .006 * s, Math.PI, 0); c.rect(x - .006 * s, y - .108 * s, .012 * s, .013 * s); c.fill(); } },
    { n: 3, at: 4, x: .84, pace: 2, draw: (c, x, y, s) => { c.beginPath(); c.moveTo(x - .02 * s, y + .03 * s); c.quadraticCurveTo(x - .004 * s, y - .06 * s, x - .012 * s, y - .13 * s); c.lineTo(x + .014 * s, y - .13 * s); c.quadraticCurveTo(x + .008 * s, y - .05 * s, x + .026 * s, y + .03 * s); c.fill(); for (const [a, b, r] of [[0, -.19, .062], [-.06, -.155, .045], [.062, -.16, .048], [.025, -.225, .042], [-.032, -.22, .04]]) { c.beginPath(); c.arc(x + a * s, y + b * s, r * s, 0, 7); c.fill(); } } },
  ];
  return {
    resize(w, h) { W = w; H = h; narrow = w <= 900; unit = Math.max(h, Math.min(w, h * 1.4)); },
    palette(a, b, f) { const o = {}; for (const k of ['top', 'low', 'far', 'near', 'light']) o[k] = mix(a[k], b[k], f); o.night = (a.day ? 0 : 1) * (1 - f) + (b.day ? 0 : 1) * f; return o; },
    css,
    // pos: how far along the journey (in scenes). lights(): draws the dots, behind the hills.
    // calm: 1 behind long text, where the sky should stay quiet.
    paint(c, p, pos, last, t, people, calm, lights) {
      let g = c.createLinearGradient(0, 0, 0, H * .86); g.addColorStop(0, css(p.top)); g.addColorStop(1, css(p.low)); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if (p.night > .02) for (let i = 0; i < 190; i++) { const sx = rand(i + 1.3), sy = rand(i + 2.7) * .7, clear = narrow ? (sy < .32 ? 1 : .15) : sx > .5 || sy < .13 ? 1 : .15; c.fillStyle = css(p.light, p.night * (1 - calm * .7) * clear * (.25 + .55 * rand(i + 9)) * (.75 + .25 * Math.sin(t * (.5 + rand(i)) + i))); c.beginPath(); c.arc(sx * W, sy * H, .5 + rand(i + 5) ** 3 * 1.3, 0, 7); c.fill(); }
      // Long brushed clouds.
      c.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const y = H * (.12 + .062 * i), w = W * (.35 + .4 * rand(i + 40)), x = ((rand(i + 60) * 1.6 * W + t * (3 + i) - pos * W * .05 * (1 + i * .2)) % (W * 1.7) + W * 1.7) % (W * 1.7) - W * .5;
        c.strokeStyle = css(p.light, (.1 + .14 * rand(i + 80)) * (1 - p.night * .72)); c.lineWidth = H * (.004 + .012 * rand(i + 20));
        c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + w * .3, y - H * .05, x + w * .6, y + H * .045, x + w, y - H * .01); c.stroke();
      }
      for (let n = 0; n < 5; n++) {
        const k = [0, .22, .48, .76, 1][n], tone = mix(p.far, p.near, k);
        c.fillStyle = css(tone);
        for (const m of marks) if (m.n === n && !(narrow && n < 3)) { const x = (narrow ? m.x - .08 : m.x) * W + (m.at - pos) * LAYERS[n].speed * unit * m.pace, a = smooth((x / W - .4) * 4 + .3); if (a > 0 && calm < 1 && x < W + .2 * unit) { c.globalAlpha = a * (1 - calm); m.draw(c, x, top(x, n, pos), unit * (narrow ? .75 : 1), p.light); c.globalAlpha = 1; c.fillStyle = css(tone); } }
        if (n === 4) walk();
        c.fillStyle = css(tone); ridge(c, n, pos, 0, 1);
        // Strata: the same ridge line echoed downhill, each band a shade paler, like layers of paint.
        const lift = mix(tone, p.low, n === 4 ? .07 : .13);
        for (let s = 1; s < 4; s++) { c.fillStyle = css(mix(tone, lift, s / 3)); ridge(c, n, pos, H * (.012 + .016 * n * .4) * s * (n < 2 ? 2 : 1.2), 1 - .13 * s); }
        if (n === 1 && calm <= .5) lights();
        if (n < 4) { g = c.createLinearGradient(0, H * .6, 0, H); g.addColorStop(0, css(p.low, 0)); g.addColorStop(1, css(p.low, .34 - n * .05)); c.fillStyle = g; c.fillRect(0, H * .6, W, H * .4); }
      }
      if (calm > .5) lights();
      function walk() {
        const h = Math.max(22, H * .05), along = last ? pos / last : 0, x0 = W * (narrow ? .2 + .55 * along : .56 + .3 * along);
        for (let i = Math.ceil(people) - 1; i >= 0; i--) { const x = x0 - i * h * .75, a = Math.min(1, people - i); c.globalAlpha = a; c.fillStyle = css(p.near); traveller(c, x, top(x, 4, pos) + 3, h * [1, .84, .94, .78, .9][i % 5], pos * 26 + i * 2, !i, p.light); }
        c.globalAlpha = 1;
      }
      // Flowers on the near hill, and petals on the wind.
      const s = LAYERS[4].speed * unit * pos, gap = 23, first = Math.floor(s / gap);
      for (let i = first; i < first + W / gap + 2; i++) { const r = rand(i), x = i * gap - s + r * 18, y = top(x, 4, pos) + r * H * .05; c.fillStyle = css(r > .45 ? [150, 190, 255] : p.light, (.85 - .35 * p.night) * (1 - calm * (narrow ? .75 : .4))); c.beginPath(); c.arc(x, y, 1.2 + 1.6 * rand(i + .5), 0, 7); c.fill(); }
      for (let i = 0; i < 22; i++) { const v = .4 + rand(i + 3), x = ((rand(i) * W * 1.2 + t * 22 * v - pos * W * .2 * v) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * .1, y = H * (narrow ? .87 + .1 * rand(i + 7) : .55 + .4 * rand(i + 7)) + Math.sin(t * v + i) * 14; c.fillStyle = css(i % 3 ? [165, 200, 255] : p.light, .7 * (narrow || y > H * .88 ? 1 : (1 - calm) * smooth((x / W - .5) * 2.4 + .3))); c.beginPath(); c.ellipse(x, y, 3.4, 1.6, t * v + i, 0, 7); c.fill(); }
    },
  };
})();
