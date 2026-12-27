/* Howden Herald Press: marks made by hand. MIT License. No network, no dependencies.
   Load after howden-herald.js. The strokes follow the approach of Rough Notation and share no code with it. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const PENS = {
    ballpoint: {color: '#1f3b8c', width: 1.35, opacity: .9, kind: 'pen'},
    ink: {color: '#221d17', width: 1.5, opacity: .92, kind: 'pen'},
    red: {color: '#b3261e', width: 1.5, opacity: .9, kind: 'pen'},
    pencil: {color: '#57564f', width: 1.35, opacity: .8, kind: 'pencil'},
    grease: {color: '#c23a2c', width: 4.4, opacity: .86, kind: 'grease'},
    marker: {color: '#f2dc3d', opacity: .55, kind: 'marker'},
    'marker-pink': {color: '#f29bbf', opacity: .5, kind: 'marker'},
    'marker-green': {color: '#a6e07a', opacity: .5, kind: 'marker'},
    'marker-orange': {color: '#f7b456', opacity: .5, kind: 'marker'},
  };
  const FILTER_FOR = {pen: 'hh-pen', pencil: 'hh-pencil', grease: 'hh-grease', marker: 'hh-marker'};
  const U = 'filterUnits="userSpaceOnUse" x="-10%" y="-10%" width="120%" height="120%"';
  const FILTERS = `<svg class="hh-ink-defs" xmlns="${NS}" aria-hidden="true" focusable="false"><defs>
<filter id="hh-pen" ${U}><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale=".7"/></filter>
<filter id="hh-pencil" ${U}><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 2.6 -.9" result="grain"/><feComposite in="d" in2="grain" operator="in"/></filter>
<filter id="hh-grease" ${U}><feTurbulence type="fractalNoise" baseFrequency=".55 1.3" numOctaves="3" seed="12" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 3.2 -.95" result="wax"/><feComposite in="d" in2="wax" operator="in"/></filter>
<filter id="hh-marker" ${U}><feTurbulence type="fractalNoise" baseFrequency=".035 .9" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 .62" result="streak"/><feComposite in="SourceGraphic" in2="streak" operator="in"/></filter>
<filter id="hh-fuzz" ${U}><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" seed="31" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" result="d"/><feGaussianBlur in="d" stdDeviation=".35"/></filter>
<filter id="hh-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter>
<filter id="hh-stain-edge" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="17" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="26"/></filter>
<filter id="hh-water-edge" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="4" seed="23" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="60"/></filter>
</defs></svg>`;

  // ---------- randomness ----------
  let SALT = '';
  function seeded(text) {
    let h = 1779033703 ^ text.length;
    for (let i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    return () => {
      h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  }
  const jit = (r, a) => (r() - .5) * 2 * a;
  const rnd = (r, a, b) => a + (b - a) * r();
  const pick = (r, list) => list[Math.floor(r() * list.length) % list.length];
  function choose(r, weights) {
    const entries = Object.entries(weights);
    let t = entries.reduce((s, [, w]) => s + w, 0) * r();
    for (const [k, w] of entries) if ((t -= w) <= 0) return k;
    return entries[0][0];
  }
  function noise1(r) {
    const v = Array.from({length: 258}, () => r());
    return t => { t = Math.abs(t) % 256; const i = Math.floor(t), f = t - i, s = f * f * (3 - 2 * f); return v[i] + (v[i + 1] - v[i]) * s; };
  }
  function shade(hex, r, amount = .09) {
    const n = parseInt(hex.slice(1), 16), k = 1 + jit(r, amount);
    return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(c => Math.max(0, Math.min(255, Math.round(c * k + jit(r, 5))))).join(',')})`;
  }

  // ---------- geometry ----------
  const fp = p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  function cubic(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      out.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return out;
  }
  function tremble(pts, r, amp) {
    if (!amp || pts.length < 3) return pts;
    const nz = noise1(r);
    let s = 0;
    return pts.map((p, i) => {
      if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, o = (nz(s / 7) - .5) * 2 * amp;
      return [p[0] - ty / l * o, p[1] + tx / l * o];
    });
  }
  function line(r, a, b, bow = 0, tremor = .3) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    const o1 = jit(r, bow), o2 = jit(r, bow);
    return tremble(cubic(a, [a[0] + dx * .33 + nx * o1, a[1] + dy * .33 + ny * o1],
      [a[0] + dx * .67 + nx * o2, a[1] + dy * .67 + ny * o2], b, Math.max(8, Math.ceil(len / 3))), r, tremor);
  }
  const chain = (...parts) => parts.reduce((all, p) => all.concat(all.length ? p.slice(1) : p), []);
  function spline(points, r, tremor = .3) {
    const p = [points[0], ...points, points.at(-1)], out = [];
    for (let i = 1; i < p.length - 2; i++) {
      const [a, b, c, d] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
      const n = Math.max(4, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3));
      for (let k = i === 1 ? 0 : 1; k <= n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => .5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    return tremble(out, r, tremor);
  }
  const place = (pts, origin, angle) => {
    const c = Math.cos(angle), s = Math.sin(angle);
    return pts.map(([x, y]) => [origin[0] + x * c - y * s, origin[1] + x * s + y * c]);
  };
  function ellipse(r, cx, cy, rx, ry, turns, opts = {}) {
    const start = -Math.PI * rnd(r, .45, .9), steps = Math.ceil(56 * turns), ph1 = r() * 6.28, ph2 = r() * 6.28;
    const tilt = opts.tilt ?? jit(r, .1), egg = opts.egg || 0, eggAt = r() * 6.28, grow = opts.grow ?? rnd(r, .02, .08), pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = start + Math.PI * 2 * turns * i / steps;
      const k = 1 + .04 * Math.sin(t * 2 + ph1) + .03 * Math.sin(t * 3 + ph2) + grow * i / steps + egg * Math.cos(t - eggAt);
      const x = Math.cos(t) * rx * k, y = Math.sin(t) * ry * k;
      pts.push([cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)]);
    }
    return tremble(pts, r, .35);
  }

  // A pen line is a filled outline whose width follows pressure: thin where the pen lands
  // and lifts, swelling and thinning along the way.
  function ribbon(pts, width, r, o = {}) {
    const n = pts.length;
    if (n < 2) return '';
    const tin = o.taperIn ?? .1, tout = o.taperOut ?? .2, press = o.press ?? .3, min = o.min ?? .25, chisel = o.chisel || 0;
    const cum = [0];
    for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = cum[n - 1] || 1, nz = noise1(r), left = [], right = [], tan = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1];
      const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const t = cum[i] / L;
      let p = 1;
      if (tin > 0) p *= min + (1 - min) * Math.min(1, t / tin) ** .6;
      if (tout > 0) p *= min + (1 - min) * Math.min(1, (1 - t) / tout) ** .6;
      p *= 1 + press * (nz(cum[i] / 18) - .5) * 2;
      const h = Math.max(.15, width * p / 2);
      tan.push([tx, ty, h]);
      left.push([pts[i][0] - ty * h, pts[i][1] + tx * h]);
      right.push([pts[i][0] + ty * h, pts[i][1] - tx * h]);
    }
    if (chisel) {   // a marker's flat nib leaves slanted, slightly ragged ends
      const [sx, sy, sh] = tan[0], [ex, ey, eh] = tan[n - 1], k1 = chisel * rnd(r, .5, 1.1), k2 = chisel * rnd(r, .5, 1.1);
      left[0] = [left[0][0] - sx * sh * k1, left[0][1] - sy * sh * k1];
      right[n - 1] = [right[n - 1][0] + ex * eh * k2, right[n - 1][1] + ey * eh * k2];
    }
    const [sx, sy, sh] = tan[0], [ex, ey, eh] = tan[n - 1], cap = chisel ? 0 : 1;
    let d = `M${fp(left[0])}`;
    for (let i = 1; i < n; i++) d += `L${fp(left[i])}`;
    d += `Q${fp([pts[n - 1][0] + ex * eh * cap, pts[n - 1][1] + ey * eh * cap])} ${fp(right[n - 1])}`;
    for (let i = n - 2; i >= 0; i--) d += `L${fp(right[i])}`;
    return d + `Q${fp([pts[0][0] - sx * sh * cap, pts[0][1] - sy * sh * cap])} ${fp(left[0])}Z`;
  }

  // ---------- where the words are ----------
  function lineBoxes(el, origin) {
    const em = parseFloat(getComputedStyle(el).fontSize) || 16;
    return [...el.getClientRects()].filter(b => b.width > 1 && b.height > 1).map(b => {
      const top = b.top - origin.top, left = b.left - origin.left, h = b.height;
      return {left, right: left + b.width, top, bottom: top + h, width: b.width, height: h, em, baseline: top + h * .749, mid: top + h * .5};
    });
  }
  function union(boxes) {
    const u = {left: Math.min(...boxes.map(b => b.left)), right: Math.max(...boxes.map(b => b.right)),
               top: Math.min(...boxes.map(b => b.top)), bottom: Math.max(...boxes.map(b => b.bottom)), em: boxes[0].em};
    return {...u, width: u.right - u.left, height: u.bottom - u.top, mid: (u.top + u.bottom) / 2};
  }
  function sameColumn(boxes) {
    const groups = [];
    boxes.forEach(b => {
      const g = groups.find(g => Math.abs(g[0].left - b.left) < b.em * 6 || (b.left < g[0].right && b.right > g[0].left));
      g ? g.push(b) : groups.push([b]);
    });
    return groups;
  }

  // ---------- the marks ----------
  // Each returns strokes: {pts, band (markers), w (width factor), opacity, taperIn, taperOut, fill}.
  const SHAPES = {
    highlight(boxes, r) {
      const out = [];
      boxes.forEach(b => {
        const band = b.height * rnd(r, .6, .88), y = b.top + b.height * rnd(r, .46, .58), tilt = jit(r, b.height * .08);
        const x1 = b.left - b.em * rnd(r, -.05, .28), x2 = b.right + b.em * rnd(r, -.12, .38);
        out.push({pts: line(r, [x1, y + tilt], [x2, y - tilt], b.height * .07, .45), band});
        if (r() < .45) {
          const s = rnd(r, 0, .3), e = rnd(r, .65, 1);
          out.push({pts: line(r, [x1 + (x2 - x1) * s, y + jit(r, band * .22)], [x1 + (x2 - x1) * e, y + jit(r, band * .22)], b.height * .05, .4),
                    band: band * rnd(r, .45, .8), opacity: .7});
        }
      });
      return out;
    },
    underline(boxes, r, el, ctx, double) {
      const style = choose(r, {straight: 4, sketch: 3, wavy: 1.1, hook: 1.6, slope: 1.6});
      const out = [];
      boxes.forEach(b => {
        const em = b.em, y = b.baseline + em * rnd(r, .08, .2), x1 = b.left - em * rnd(r, -.05, .2), x2 = b.right + em * rnd(r, -.05, .32);
        if (style === 'wavy') {
          const amp = em * rnd(r, .05, .09), wave = em * rnd(r, .45, .8), ph = r() * 6.28, pts = [];
          for (let x = x1; x <= x2; x += 2) pts.push([x, y + Math.sin((x - x1) / wave * 6.28 + ph) * amp]);
          out.push({pts: tremble(pts, r, .25)});
        } else if (style === 'hook') {
          const base = line(r, [x1, y], [x2, y + jit(r, 1.5)], em * .06), end = base.at(-1), dir = r() < .5 ? -1 : 1;
          out.push({pts: chain(base, tremble(cubic(end, [end[0] + em * .28, end[1]], [end[0] + em * .22, end[1] + dir * em * .3], [end[0] - em * .06, end[1] + dir * em * .26], 10), r, .2)), taperOut: .12});
        } else {
          const slope = style === 'slope' ? jit(r, em * .22) : jit(r, 1.4);
          out.push({pts: line(r, [x1, y], [x2, y + slope], em * .07)});
          if (style === 'sketch') out.push({pts: line(r, [x1 + em * rnd(r, .1, .5), y + em * rnd(r, .03, .09)], [x2 - em * rnd(r, 0, .4), y + slope + em * rnd(r, .02, .08)], em * .08), opacity: .8});
        }
        if (double) {
          const y2 = y + em * rnd(r, .15, .24);
          out.push({pts: line(r, [x1 + em * rnd(r, 0, .4), y2 + jit(r, 1)], [x2 - em * rnd(r, -.1, .5), y2 + jit(r, em * .1)], em * .08)});
        }
      });
      return out;
    },
    'double-underline'(boxes, r, el, ctx) { return SHAPES.underline(boxes, r, el, ctx, true); },
    strike(boxes, r) {
      const style = choose(r, {single: 4, slope: 2, double: 1.4, wavy: 1});
      return boxes.flatMap(b => {
        const em = b.em, y = b.baseline - em * rnd(r, .22, .32), x1 = b.left - em * rnd(r, 0, .18), x2 = b.right + em * rnd(r, 0, .22);
        if (style === 'wavy') {
          const pts = [];
          for (let x = x1; x <= x2; x += 2) pts.push([x, y + Math.sin((x - x1) / (em * .5) * 6.28) * em * .06]);
          return [{pts: tremble(pts, r, .2)}];
        }
        const slope = style === 'slope' ? jit(r, em * .25) : jit(r, 1.2);
        const one = {pts: line(r, [x1, y - slope / 2], [x2, y + slope / 2], em * .05)};
        return style === 'double' ? [one, {pts: line(r, [x1 + em * .2, y + em * .14], [x2 - em * .1, y + em * .12 + jit(r, 1)], em * .05)}] : [one];
      });
    },
    cross(boxes, r) {
      return sameColumn(boxes).flatMap(g => {
        const u = union(g), em = u.em, p = () => em * rnd(r, 0, .35);
        if (choose(r, {x: 5, zigzag: 2}) === 'zigzag') {
          const rows = Math.max(3, Math.round(u.height / (em * rnd(r, .28, .42)))), pts = [];
          for (let i = 0; i <= rows; i++) pts.push([i % 2 ? u.right + p() : u.left - p(), u.top + u.height * i / rows + jit(r, 1.5)]);
          return [{pts: tremble(chain(...pts.slice(1).map((q, i) => line(r, pts[i], q, em * .06, .2))), r, .2), taperOut: .08}];
        }
        const a = {pts: line(r, [u.left - p(), u.top - p() * .4], [u.right + p(), u.bottom + p() * .4], em * .25)};
        const b = {pts: line(r, [u.right + p(), u.top - p() * .4], [u.left - p(), u.bottom + p() * .4], em * .25)};
        return r() < .5 ? [a, b] : [b, a];
      });
    },
    circle(boxes, r) {
      return sameColumn(boxes).map(g => {
        const u = union(g), em = u.em, style = choose(r, {oval: 4, double: 2, loose: 2, egg: 1.5});
        const turns = {oval: rnd(r, 1.04, 1.25), double: rnd(r, 1.7, 2.1), loose: rnd(r, .86, .96), egg: rnd(r, 1.08, 1.3)}[style];
        const rx = u.width / 2 + em * rnd(r, .35, .8), ry = u.height / 2 + em * rnd(r, .22, .5);
        return {pts: ellipse(r, (u.left + u.right) / 2 + jit(r, em * .12), u.mid + jit(r, em * .08), rx, ry, turns, {egg: style === 'egg' ? rnd(r, .08, .16) : 0}),
                taperIn: .04, taperOut: .12};
      });
    },
    box(boxes, r) {
      return sameColumn(boxes).flatMap(g => {
        const u = union(g), em = u.em, p = em * rnd(r, .18, .35), k = () => jit(r, em * .12);
        const c = [[u.left - p + k(), u.top - p * .6 + k()], [u.right + p + k(), u.top - p * .6 + k()], [u.right + p + k(), u.bottom + p * .5 + k()], [u.left - p + k(), u.bottom + p * .5 + k()]];
        const over = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), s = em * rnd(r, 0, .28) / l, e = em * rnd(r, 0, .32) / l;
          return [[a[0] - dx * s, a[1] - dy * s], [b[0] + dx * e, b[1] + dy * e]]; };
        const style = choose(r, {four: 4, continuous: 2, three: 1.5});
        if (style === 'continuous') return [{pts: chain(...[0, 1, 2, 3].map(i => line(r, c[i], c[(i + 1) % 4], em * .08, .25)), line(r, c[0], [c[0][0] + (c[1][0] - c[0][0]) * rnd(r, .08, .25), c[0][1] + jit(r, 2)], 1, .2)), taperOut: .08}];
        if (style === 'three') return [{pts: chain(line(r, c[0], c[3], em * .08), line(r, c[3], c[2], em * .08), line(r, c[2], c[1], em * .08))}, {pts: line(r, ...over(c[0], c[1]), em * .08)}];
        return [0, 1, 2, 3].sort(() => r() - .5).map(i => ({pts: line(r, ...over(c[i], c[(i + 1) % 4]), em * .1)}));
      });
    },
    bracket(boxes, r, el) {
      const side = el.dataset.hhSide || 'left', style = choose(r, {square: 3, curly: 2, paren: 2});
      return sameColumn(boxes).map(g => {
        const u = union(g), em = u.em, arm = em * rnd(r, .25, .55), gap = em * rnd(r, .35, .6);
        const x = side === 'right' ? u.right + gap : u.left - gap, d = side === 'right' ? -1 : 1, top = u.top + jit(r, em * .15), bot = u.bottom + jit(r, em * .15);
        if (style === 'curly') {
          const m = (top + bot) / 2 + jit(r, em * .3);
          return {pts: spline([[x + d * arm * .6, top], [x, top + em * .35], [x, m - em * .35], [x - d * arm * .7, m], [x, m + em * .35], [x, bot - em * .35], [x + d * arm * .6, bot]], r, .25)};
        }
        if (style === 'paren') return {pts: tremble(cubic([x + d * arm * .5, top], [x - d * arm * .5, top + (bot - top) * .25], [x - d * arm * .5, top + (bot - top) * .75], [x + d * arm * .5, bot], 40), r, .3)};
        return {pts: chain(line(r, [x + d * arm, top + jit(r, 2)], [x, top], 1), line(r, [x, top], [x + jit(r, 2), bot], em * .1), line(r, [x, bot], [x + d * arm * rnd(r, .7, 1.2), bot + jit(r, 2)], 1)), taperIn: .03, taperOut: .06};
      });
    },
    sideline(boxes, r, el) {
      const side = el.dataset.hhSide || 'left', count = +choose(r, {1: 3, 2: 4, 3: 2});
      return sameColumn(boxes).flatMap(g => {
        const u = union(g), em = u.em, x0 = side === 'right' ? u.right + em * rnd(r, .3, .55) : u.left - em * rnd(r, .3, .55), d = side === 'right' ? 1 : -1;
        return Array.from({length: count}, (_, i) => {
          const x = x0 + d * i * em * rnd(r, .1, .18), slant = jit(r, em * .15);
          return {pts: line(r, [x + slant, u.top + em * rnd(r, 0, .4)], [x - slant, u.bottom - em * rnd(r, 0, .4)], em * .14), opacity: i ? .85 : 1};
        });
      });
    },
    tick(boxes, r, el) {
      const b = boxes[0], side = el.dataset.hhSide || 'left', s = b.em * rnd(r, .75, 1.15), style = choose(r, {check: 4, swoosh: 2, hooked: 1.5, vee: 1});
      const x = side === 'right' ? boxes.at(-1).right + b.em * .5 : b.left - b.em * rnd(r, 1.2, 1.45), at = [x, b.baseline];
      const shapes = {
        check: () => chain(line(r, [0, -.45 * s], [.3 * s, 0], 1), line(r, [.3 * s, 0], [.95 * s, -1.05 * s], s * .08)),
        swoosh: () => spline([[0, -.35 * s], [.25 * s, .02 * s], [.55 * s, -.42 * s], [1.1 * s, -1 * s]], r, .2),
        hooked: () => chain(line(r, [-.1 * s, -.52 * s], [0, -.42 * s], .5), line(r, [0, -.42 * s], [.3 * s, 0], 1), line(r, [.3 * s, 0], [.9 * s, -1.1 * s], s * .08)),
        vee: () => chain(line(r, [0, -.7 * s], [.35 * s, 0], 1), line(r, [.35 * s, 0], [.72 * s, -.78 * s], 1)),
      };
      const out = [{pts: place(shapes[style](), at, jit(r, .25)), taperIn: .05, taperOut: .25}];
      if (r() < .15) out.push({pts: place(shapes[style](), [at[0] + s * .3, at[1] + s * .05], jit(r, .25)), taperIn: .05, taperOut: .25});
      return out;
    },
    star(boxes, r, el) {
      const b = boxes[0], side = el.dataset.hhSide || 'left', s = b.em * rnd(r, .45, .7), rot = r() * 6.28;
      const c = [side === 'right' ? boxes.at(-1).right + b.em * .9 : b.left - b.em * rnd(r, .95, 1.2), b.mid + jit(r, b.em * .15)];
      const style = choose(r, {pentagram: 3, outline: 1.5, burst: 1});
      if (style === 'burst') return Array.from({length: 3 + Math.floor(r() * 2)}, (_, i) => {
        const t = rot + i * Math.PI / 3.5 + jit(r, .15), l = s * rnd(r, .8, 1.1);
        return {pts: line(r, [c[0] - Math.cos(t) * l, c[1] - Math.sin(t) * l], [c[0] + Math.cos(t) * l, c[1] + Math.sin(t) * l], 1)};
      });
      const pts = [];
      if (style === 'outline') for (let i = 0; i <= 10; i++) { const t = rot + i * Math.PI / 5, k = (i % 2 ? .45 : 1) * s * rnd(r, .9, 1.1); pts.push([c[0] + Math.cos(t) * k, c[1] + Math.sin(t) * k]); }
      else for (let i = 0; i <= 5; i++) { const t = rot + (i * 2 % 5) * Math.PI * 2 / 5, k = s * rnd(r, .88, 1.12); pts.push([c[0] + Math.cos(t) * k, c[1] + Math.sin(t) * k]); }
      pts[pts.length - 1] = [pts.at(-1)[0] + jit(r, s * .2), pts.at(-1)[1] + jit(r, s * .2)];   // the pen does not close exactly
      return [{pts: chain(...pts.slice(1).map((q, i) => line(r, pts[i], q, 1, .2))), taperOut: .1}];
    },
    asterisk(boxes, r, el) {
      const b = boxes[0], side = el.dataset.hhSide || 'left', s = b.em * rnd(r, .28, .45), rot = r() * 3.14, n = 3 + (r() < .35 ? 1 : 0);
      const c = [side === 'right' ? boxes.at(-1).right + b.em * .7 : b.left - b.em * rnd(r, .8, 1), b.top + b.em * rnd(r, .25, .45)];
      const out = Array.from({length: n}, (_, i) => {
        const t = rot + i * Math.PI / n + jit(r, .12), l = s * rnd(r, .8, 1.15);
        return {pts: line(r, [c[0] - Math.cos(t) * l, c[1] - Math.sin(t) * l], [c[0] + Math.cos(t) * l, c[1] + Math.sin(t) * l], .6, .15)};
      });
      if (r() < .15) out.push({pts: ellipse(r, c[0], c[1], s * 1.5, s * 1.4, 1.1)});
      return out;
    },
    arrow(boxes, r, el, ctx) {
      const b = boxes[0], em = b.em, from = el.dataset.hhFrom || 'left';
      const end = from === 'right' ? [boxes.at(-1).right + em * .25, b.mid] : from === 'top' ? [(b.left + b.right) / 2, b.top - em * .1] : [b.left - em * .25, b.mid];
      const below = r() < .3 ? 1 : -1;
      let start;
      if (from === 'top') start = [end[0] + jit(r, em * 2.5), end[1] - em * rnd(r, 1.8, 3)];
      else {
        const x = from === 'right' ? Math.max(ctx.contentRight + em * rnd(r, .4, 2), end[0] + em * 1.5) : Math.min(ctx.contentLeft - em * rnd(r, .4, 2), end[0] - em * 1.5);
        start = [Math.min(ctx.width - 4, Math.max(4, x)), end[1] + below * em * rnd(r, 1.2, 2.6)];
      }
      const mid = [(start[0] + end[0]) / 2 + jit(r, em * .6), (start[1] + end[1]) / 2 + jit(r, em * .8)];
      let shaft = spline([start, mid, end], r, .3);
      if (r() < .12) {   // a little loop in the shaft
        const h = Math.floor(shaft.length / 2), m = shaft[h], rr = em * .3, loop = [];
        for (let i = 0; i <= 20; i++) { const t = Math.PI / 2 + i / 20 * 6.28; loop.push([m[0] + Math.cos(t) * rr, m[1] - rr + Math.sin(t) * rr]); }
        shaft = chain(shaft.slice(0, h + 1), loop, shaft.slice(h));
      }
      const tail = shaft[Math.max(0, shaft.length - 6)], ang = Math.atan2(end[1] - tail[1], end[0] - tail[0]);
      const h = em * rnd(r, .4, .7), spread = rnd(r, .35, .6);
      const barb = s => [end[0] - Math.cos(ang + s * spread) * h * rnd(r, .85, 1.1), end[1] - Math.sin(ang + s * spread) * h * rnd(r, .85, 1.1)];
      const [b1, b2] = [barb(-1), barb(1)], style = choose(r, {open: 4, two: 2, filled: 1.2, half: 1});
      const out = [{pts: shaft, taperOut: .05}];
      if (style === 'open') out.push({pts: chain(line(r, b1, end, .5, .15), line(r, end, b2, .5, .15)), taperIn: .1});
      else if (style === 'two') out.push({pts: line(r, b1, end, .5, .15)}, {pts: line(r, b2, end, .5, .15)});
      else if (style === 'filled') out.push({pts: [b1, end, b2, [end[0] - Math.cos(ang) * h * .7, end[1] - Math.sin(ang) * h * .7]], fill: true});
      else out.push({pts: line(r, pick(r, [b1, b2]), end, .5, .15)});
      return out;
    },
  };

  // ---------- drawing ----------
  let uid = 0;
  function draw(ctx, stroke, pen) {
    const {r, color, scale} = ctx, marker = pen.kind === 'marker';
    const width = marker ? stroke.band : pen.width * scale * (stroke.w || 1);
    const opts = marker ? {taperIn: 0, taperOut: 0, press: .08, min: 1, chisel: .9}
      : pen.kind === 'grease' ? {taperIn: .05, taperOut: .1, press: .45, min: .5}
      : {taperIn: stroke.taperIn ?? .08, taperOut: stroke.taperOut ?? .2, press: pen.kind === 'pencil' ? .3 : .42, min: .3};
    const d = stroke.fill ? `M${stroke.pts.map(fp).join('L')}Z` : ribbon(stroke.pts, width, r, opts);
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', color);
    path.setAttribute('opacity', ((stroke.opacity ?? 1) * pen.opacity).toFixed(3));
    path.setAttribute('filter', `url(#${ctx.filterFor(FILTER_FOR[pen.kind])})`);
    if (marker) path.classList.add('hh-marker-stroke');
    if (ctx.animate) {
      const id = `hh-mask-${++uid}`, mask = document.createElementNS(NS, 'mask'), guide = document.createElementNS(NS, 'path');
      mask.id = id;
      mask.setAttribute('maskUnits', 'userSpaceOnUse');
      ['x', 'y'].forEach(k => mask.setAttribute(k, '-50'));
      mask.setAttribute('width', ctx.width + 100); mask.setAttribute('height', ctx.height + 100);
      guide.setAttribute('d', `M${stroke.pts.map(fp).join('L')}`);
      guide.setAttribute('fill', 'none'); guide.setAttribute('stroke', '#fff'); guide.setAttribute('stroke-linecap', 'round');
      guide.setAttribute('stroke-width', (width * 3 + 6).toFixed(1)); guide.setAttribute('pathLength', '1');
      guide.classList.add('hh-draw'); guide.style.animationDelay = `${ctx.counter.delay++ * 110}ms`;
      mask.append(guide); ctx.defs.append(mask);
      path.setAttribute('mask', `url(#${id})`);
    }
    ctx.layer.append(path);
  }

  function noteFor(el, ctx, boxes, r) {
    const text = el.dataset.hhNote;
    if (!text) return;
    const note = document.createElement('span'), penName = el.dataset.hhNotePen || (PENS[el.dataset.hhPen]?.kind === 'pen' ? el.dataset.hhPen : 'ballpoint');
    note.className = 'hh-note';
    note.setAttribute('role', 'note');
    note.setAttribute('aria-label', text);
    note.dataset.hhPen = penName;
    note.style.fontSize = `${rnd(r, 14, 17.5).toFixed(1)}px`;
    note.style.letterSpacing = `${jit(r, .02).toFixed(3)}em`;
    for (const ch of text) {   // each letter sits a little off the line, as handwriting does
      const s = document.createElement('span');
      s.textContent = ch;
      if (ch.trim()) { s.style.display = 'inline-block'; s.style.transform = `translateY(${jit(r, 1.1).toFixed(2)}px) rotate(${jit(r, 4).toFixed(1)}deg)`; }
      note.append(s);
    }
    ctx.notes.append(note);
    const b = boxes[0], u = union(boxes), at = el.dataset.hhNoteAt || 'auto';
    let where = at;
    if (at === 'auto') where = ctx.padLeft >= 90 ? 'left' : ctx.padRight >= 90 ? 'right' : 'above';
    note.style.setProperty('--hh-angle', `${(jit(r, 4) - 1.5).toFixed(1)}deg`);
    if (where === 'left' || where === 'right') {
      const width = Math.max(70, (where === 'left' ? ctx.padLeft : ctx.padRight) - 16);
      note.style.width = `${width}px`;
      note.style.left = `${where === 'left' ? 6 + rnd(r, 0, 6) : ctx.width - width - 6}px`;
      note.style.top = `${b.top - b.em * rnd(r, .1, .6)}px`;
    } else if (where === 'below') {
      note.style.left = `${u.left + jit(r, b.em * .4)}px`;
      note.style.top = `${u.bottom + b.em * .15}px`;
    } else {
      note.style.left = `${Math.max(4, u.left - b.em * rnd(r, 0, .6))}px`;
      note.style.top = `${b.top - b.em * rnd(r, 1.4, 1.7)}px`;
    }
    const pen = PENS[penName] || PENS.ballpoint, range = document.createRange();
    range.selectNodeContents(note);   // the written letters, not the note's box
    const rects = [...range.getClientRects()].filter(q => q.width), nb = rects.length ? {left: Math.min(...rects.map(q => q.left)), right: Math.max(...rects.map(q => q.right)),
      top: Math.min(...rects.map(q => q.top)), bottom: Math.max(...rects.map(q => q.bottom))} : note.getBoundingClientRect();
    const box = {left: nb.left - ctx.origin.left, right: nb.right - ctx.origin.left, top: nb.top - ctx.origin.top, bottom: nb.bottom - ctx.origin.top};
    const penCtx = {...ctx, r, color: shade(pen.color, r), scale: rnd(r, .85, 1.1)};
    const s = where === 'left' ? [box.right + 4, (box.top + box.bottom) / 2] : [box.left - 4, (box.top + box.bottom) / 2];
    const e = where === 'left' ? [u.left - b.em * .3, b.mid] : [u.right + b.em * .3, b.mid];
    if ((where === 'left' || where === 'right') && Math.abs(e[0] - s[0]) > 16 && r() < .6) {   // leader line from the note to the words
      draw(penCtx, {pts: spline([s, [(s[0] + e[0]) / 2 + jit(r, 6), (s[1] + e[1]) / 2 + jit(r, 8)], e], r, .3), taperOut: .3}, pen);
    }
    if (r() < .2) draw(penCtx, {pts: line(r, [box.left + 2, box.bottom - 1], [box.right - rnd(r, 4, 20), box.bottom + jit(r, 2)], 2)}, pen);
  }

  // Each sheet carries its own copy of the pen filters, sized to the sheet. Browsers measure a shared filter's
  // percentages against the hidden drawing it sits in, which has no size, and the marks would vanish.
  function sheetFilters(defs, width, height) {
    const made = {};
    return name => made[name] ||= (() => {
      const copy = document.getElementById(name).cloneNode(true);
      copy.id = `${name}-${++uid}`;
      for (const [k, v] of Object.entries({x: -60, y: -60, width: width + 120, height: height + 120})) copy.setAttribute(k, v);
      defs.append(copy);
      return copy.id;
    })();
  }

  function drawMarks(paper) {
    let layer = paper.querySelector(':scope > .hh-marks'), notes = paper.querySelector(':scope > .hh-notes');
    if (!layer) {
      layer = document.createElementNS(NS, 'svg'); layer.classList.add('hh-marks'); layer.setAttribute('aria-hidden', 'true'); paper.append(layer);
      notes = document.createElement('div'); notes.className = 'hh-notes'; paper.append(notes);
    }
    layer.replaceChildren(); notes.replaceChildren();
    const origin = paper.getBoundingClientRect(), defs = document.createElementNS(NS, 'defs');
    layer.append(defs);
    layer.setAttribute('viewBox', `0 0 ${origin.width} ${origin.height}`);
    layer.setAttribute('width', origin.width); layer.setAttribute('height', origin.height);
    const animate = paper.hasAttribute('data-hh-animate') && !matchMedia('(prefers-reduced-motion: reduce)').matches && !paper.dataset.hhDrawn;
    const shared = {layer, defs, notes, origin, filterFor: sheetFilters(defs, origin.width, origin.height), width: origin.width, height: origin.height, animate, counter: {delay: 0}};
    paper.querySelectorAll('[data-hh-mark], [data-hh-note]').forEach((el, n) => {
      const boxes = lineBoxes(el, origin);
      if (!boxes.length) return;
      const article = el.closest('.hh-article') || paper, ar = article.getBoundingClientRect(), cs = getComputedStyle(article);
      const padLeft = parseFloat(cs.paddingLeft) || 0, padRight = parseFloat(cs.paddingRight) || 0;
      const geo = {padLeft, padRight, contentLeft: ar.left - origin.left + padLeft, contentRight: ar.right - origin.left - padRight};
      const r = seeded(SALT + (paper.dataset.hhSeed || '') + (el.dataset.hhSeed || '') + el.textContent + n);
      (el.dataset.hhMark || '').split(/\s+/).filter(Boolean).forEach(kind => {
        const shape = SHAPES[kind];
        if (!shape) { console.warn('Unknown hh mark:', kind); return; }
        let pen = PENS[el.dataset.hhPen || (kind === 'highlight' ? 'marker' : 'ballpoint')] || PENS.ballpoint;
        if (kind === 'highlight' && pen.kind !== 'marker') pen = PENS.marker;
        if (kind !== 'highlight' && pen.kind === 'marker') pen = PENS.ballpoint;
        const ctx = {...shared, ...geo, r, color: shade(pen.color, r), scale: rnd(r, .82, 1.18)};
        shape(boxes, r, el, ctx).forEach(stroke => draw(ctx, stroke, pen));
      });
      noteFor(el, {...shared, ...geo}, boxes, r);
    });
    if (animate) paper.dataset.hhDrawn = 'yes';
  }

  // ---------- sheet edges: scissors, torn, dog-ear ----------
  function clipHalf(poly, a, b, keep) {
    const side = p => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), ks = Math.sign(side(keep)) || 1, out = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length], sp = side(p) * ks, sq = side(q) * ks;
      if (sp >= 0) out.push(p);
      if ((sp >= 0) !== (sq >= 0)) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    }
    return out;
  }
  function sides(W, H, emit) {
    emit(W, (s, o) => [s, o], [0, -1]);
    emit(H, (s, o) => [W - o, s], [1, 0]);
    emit(W, (s, o) => [W - s, H - o], [0, 1]);
    emit(H, (s, o) => [o, H - s], [-1, 0]);
  }
  function scissorsEdge(W, H, r) {
    const pts = [];
    sides(W, H, (len, map) => {
      const k = 2 + Math.floor(r() * 4), cuts = [0, ...Array.from({length: k - 1}, () => r()).sort(), 1].map(t => t * len);
      let prev = rnd(r, 0, 5);
      for (let j = 0; j < k; j++) {
        const i0 = j ? rnd(r, 0, 6) : prev, i1 = rnd(r, 0, 6);
        if (j) pts.push(map(cuts[j], Math.max(prev, i0) + rnd(r, .8, 2.4)));   // the jag where two snips meet
        pts.push(map(cuts[j] + (j ? 1.6 : 0), i0), map(cuts[j + 1] - (j < k - 1 ? 1.6 : 0), i1));
        prev = i1;
      }
    });
    let poly = pts;
    [[0, 0, 1, 1], [W, 0, -1, 1], [W, H, -1, -1], [0, H, 1, -1]].forEach(([x, y, sx, sy]) => {
      if (r() < .28) { const d = rnd(r, 7, 20), e = d * rnd(r, .6, 1.5); poly = clipHalf(poly, [x + sx * d, y], [x, y + sy * e], [W / 2, H / 2]); }
    });
    return {pts: poly};
  }
  function midpoint(n, r, amp, rough = .56) {
    const size = 2 ** Math.ceil(Math.log2(Math.max(2, n))), a = new Array(size + 1).fill(0);
    a[0] = r() * amp; a[size] = r() * amp;
    for (let step = size, scale = amp; step > 1; step /= 2, scale *= rough)
      for (let i = step / 2; i < size; i += step) a[i] = (a[i - step / 2] + a[i + step / 2]) / 2 + jit(r, scale);
    return i => a[Math.round(i / n * size)];
  }
  function tornEdge(W, H, r, pad) {
    const deep = Math.max(8, pad - 13);   // tears stay in the margin, clear of the words
    const pts = [], normals = [], amp = rnd(r, 2, 3.6);
    sides(W, H, (len, map, normal) => {
      const n = Math.ceil(len / 2.2), md = midpoint(n, r, amp);
      const bites = Array.from({length: r() < .5 ? 0 : 1}, () => ({c: r() * len, w: rnd(r, 8, 24), d: rnd(r, 2, 5)}));
      for (let i = 0; i < n; i++) {
        const s = i / n * len;
        let o = Math.abs(md(i)) + amp * .3 + (r() < .05 ? rnd(r, .8, 2) : jit(r, .5));
        bites.forEach(b => { o += b.d * Math.exp(-(((s - b.c) / b.w) ** 2)); });
        pts.push(map(s, deep * Math.tanh(Math.max(0, o) / deep))); normals.push(normal);
      }
    });
    return {pts, normals};
  }

  function ensureWrap(paper) {
    let wrap = paper.parentElement;
    if (!wrap.classList.contains('hh-cut')) {
      wrap = document.createElement('div'); wrap.className = 'hh-cut';
      paper.before(wrap); wrap.append(paper);
    }
    // The wrapper is as narrow as its sheet, or the tape would be placed against the page instead.
    const widest = getComputedStyle(paper).maxWidth;
    if (widest !== 'none') wrap.style.maxWidth = widest;
    // Tape, staples and clips sit over the edge, so they must not be clipped with the sheet.
    paper.querySelectorAll(':scope > :is(.hh-tape, .hh-staple, .hh-clip)').forEach(el => wrap.append(el));
    return wrap;
  }

  function shapePaper(paper) {
    const cut = paper.dataset.hhCut, ear = paper.dataset.hhDogear;
    if (!cut && ear === undefined) return;
    const r = seeded(SALT + 'edge' + (paper.dataset.hhSeed || ''));
    const wrap = ensureWrap(paper), W = paper.offsetWidth, H = paper.offsetHeight;
    if (!W || !H) return;
    const art = paper.querySelector('.hh-article'), acs = art ? getComputedStyle(art) : null;
    const pad = acs ? Math.min(...['Top', 'Right', 'Bottom', 'Left'].map(s => parseFloat(acs[`padding${s}`]) || 0)) : 40;
    const edge = cut === 'torn' ? tornEdge(W, H, r, pad) : cut === 'scissors' ? scissorsEdge(W, H, r) : {pts: [[0, 0], [W, 0], [W, H], [0, H]]};
    let poly = edge.pts, flap = null, keepSide = () => true;
    if (ear !== undefined) {
      const corner = ['tl', 'tr', 'bl', 'br'].includes(ear) ? ear : pick(r, ['tr', 'br', 'bl', 'tl']), m = Math.min(W, H);
      let a = Math.min(m * .38, rnd(r, 22, 78)), b = Math.min(m * .38, rnd(r, 22, 78));
      const reach = 2 * a * b / Math.hypot(a, b), room = Math.max(18, pad * 1.25);   // the folded tip lands twice the fold's distance in
      if (reach > room) { a *= room / reach; b *= room / reach; }
      const P = {tl: [0, 0], tr: [W, 0], br: [W, H], bl: [0, H]}[corner], sx = corner[1] === 'l' ? 1 : -1, sy = corner[0] === 't' ? 1 : -1;
      const A = [P[0] + sx * a, P[1]], B = [P[0], P[1] + sy * b], centre = [W / 2, H / 2];
      poly = clipHalf(poly, A, B, centre);
      const dx = B[0] - A[0], dy = B[1] - A[1], t = ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / (dx * dx + dy * dy);
      const F = [A[0] + dx * t, A[1] + dy * t], lift = rnd(r, .7, 1);   // under 1 the flap stands a little off the page
      flap = {A, B, F, tip: [F[0] + (F[0] - P[0]) * lift + jit(r, 2), F[1] + (F[1] - P[1]) * lift + jit(r, 2)]};
      const side = p => Math.sign(dx * (p[1] - A[1]) - dy * (p[0] - A[0])), keep = side(centre);
      keepSide = p => side(p) === keep;
    }
    paper.style.clipPath = `polygon(${poly.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',')})`;
    let svg = wrap.querySelector(':scope > .hh-edge');
    if (!svg) { svg = document.createElementNS(NS, 'svg'); svg.classList.add('hh-edge'); svg.setAttribute('aria-hidden', 'true'); wrap.append(svg); }
    svg.replaceChildren();
    Object.assign(svg.style, {left: `${paper.offsetLeft}px`, top: `${paper.offsetTop}px`});
    svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const add = (tag, attrs) => { const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); svg.append(e); return e; };
    const aged = paper.classList.contains('hh-aged');
    if (cut === 'torn') {
      // A tear splits the sheet's layers: a whiter, fibrous margin and loose fibres past the edge.
      const nz = noise1(r), inner = edge.pts.map((p, i) => { const w = .8 + 2.6 * nz(i / 11) ** 1.5; return [p[0] - edge.normals[i][0] * w, p[1] - edge.normals[i][1] * w]; });
      add('path', {d: `M${edge.pts.map(fp).join('L')}Z M${inner.map(fp).join('L')}Z`, 'fill-rule': 'evenodd',
        fill: aged ? '#fbf3df' : '#fdfdf9', opacity: '.92', filter: `url(#${sheetFilters(add('defs', {}), W, H)('hh-fuzz')})`});
      const buckets = [[], [], []];
      edge.pts.forEach((p, i) => {
        if (!keepSide(p)) return;
        const count = r() < .22 ? 1 : 0;
        for (let k = 0; k < count; k++) {
          const [nx, ny] = edge.normals[i], ang = Math.atan2(ny, nx) + jit(r, .95), len = r() < .04 ? rnd(r, 4, 7) : rnd(r, 1, 3.5);
          const s = [p[0] - nx * rnd(r, 0, 2), p[1] - ny * rnd(r, 0, 2)], e = [p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len];
          const c = [(s[0] + e[0]) / 2 + jit(r, len * .35), (s[1] + e[1]) / 2 + jit(r, len * .35)];
          buckets[Math.floor(r() * 3)].push(`M${fp(s)}Q${fp(c)} ${fp(e)}`);
        }
      });
      // a faint darker copy first, so white fibres still read against a light desk
      add('path', {d: buckets.flat().join(''), fill: 'none', stroke: 'rgba(70,62,48,.12)', 'stroke-width': '.7', transform: 'translate(.5 .7)', 'stroke-linecap': 'round'});
      buckets.forEach((d, i) => d.length && add('path', {d: d.join(''), fill: 'none', stroke: aged ? '#f3e8cc' : '#f6f4ec', 'stroke-width': [.3, .45, .6][i], opacity: [.9, .8, .7][i], 'stroke-linecap': 'round'}));
    }
    if (flap) {
      const {A, B, F, tip} = flap, len = Math.hypot(tip[0] - F[0], tip[1] - F[1]) || 1, off = rnd(r, 2, 4.5);
      const shift = p => [p[0] + (tip[0] - F[0]) / len * off, p[1] + (tip[1] - F[1]) / len * off];
      add('path', {d: `M${fp(A)}L${fp(shift(tip))}L${fp(B)}Z`, fill: 'rgba(30,26,20,.32)', filter: 'url(#hh-soft)'});
      const id = `hh-flap-${++uid}`, grad = add('linearGradient', {id, gradientUnits: 'userSpaceOnUse', x1: F[0], y1: F[1], x2: tip[0], y2: tip[1]});
      [[0, aged ? '#d9cba8' : '#dcd9cf'], [.3, aged ? '#eadfc4' : '#eeede6'], [1, aged ? '#f4ecd8' : '#f8f7f2']].forEach(([o, c]) => {
        const s = document.createElementNS(NS, 'stop'); s.setAttribute('offset', o); s.setAttribute('stop-color', c); grad.append(s);
      });
      add('path', {d: `M${fp(A)}L${fp(tip)}L${fp(B)}Z`, fill: `url(#${id})`});
      add('path', {d: `M${fp(A)}L${fp(B)}`, stroke: 'rgba(255,255,255,.7)', 'stroke-width': '1'});
    }
  }

  // ---------- tape and stamps ----------
  const baseStyle = el => { if (el.dataset.hhBase === undefined) el.dataset.hhBase = el.getAttribute('style') || ''; return el.dataset.hhBase; };
  const styleVar = (style, name, unit) => { const m = style.match(new RegExp(`--${name}:\\s*(-?[\\d.]+)${unit}`)); return m ? parseFloat(m[1]) : null; };
  function tapeEnd(r, h, style) {
    if (style === 'cut') { const a = rnd(r, 0, 5), b = rnd(r, 0, 5); return [[a, 0], [b, h]]; }
    if (style === 'serrated') { const pts = []; for (let y = 0, k = 0; y <= h; y += 2.6, k++) pts.push([k % 2 ? 2.2 : 0, Math.min(h, y)]); return pts; }
    const n = 5 + Math.floor(r() * 6), pts = [];
    for (let i = 0; i <= n; i++) pts.push([rnd(r, 0, 4.5), h * i / n + (i && i < n ? jit(r, h / n * .3) : 0)]);
    return pts;
  }
  function makeTape(el, r, aged) {
    const base = baseStyle(el);
    el.setAttribute('style', base);
    const len = styleVar(base, 'len', 'px') ?? rnd(r, 90, 170), h = rnd(r, 26, 38), turn = (styleVar(base, 'turn', 'deg') ?? jit(r, 10)) + jit(r, 3);
    const left = tapeEnd(r, h, choose(r, {torn: 4, cut: 2, serrated: 2})), right = tapeEnd(r, h, choose(r, {torn: 4, cut: 2, serrated: 2}));
    const poly = [...left.slice().reverse(), ...right.map(([d, y]) => [len - d, y])];
    const old = el.classList.contains('hh-tape-old') || aged;
    const tint = old ? `rgba(${Math.round(200 + jit(r, 12))},${Math.round(158 + jit(r, 14))},${Math.round(78 + jit(r, 16))},${rnd(r, .36, .52).toFixed(2)})`
      : `rgba(246,243,226,${rnd(r, .34, .5).toFixed(2)})`;
    const layers = [];
    for (let i = Math.floor(r() * 4); i > 0; i--) { const p = rnd(r, 8, 92), a = 90 + jit(r, 14);
      layers.push(`linear-gradient(${a.toFixed(1)}deg,transparent ${(p - 1.2).toFixed(1)}%,rgba(255,255,255,.55) ${p.toFixed(1)}%,rgba(60,50,30,.09) ${(p + .5).toFixed(1)}%,transparent ${(p + 1.6).toFixed(1)}%)`); }
    for (let i = Math.floor(r() * 3); i > 0; i--)
      layers.push(`radial-gradient(ellipse ${rnd(r, 6, 16).toFixed(0)}px ${rnd(r, 3, 7).toFixed(0)}px at ${rnd(r, 10, 90).toFixed(0)}% ${rnd(r, 20, 80).toFixed(0)}%,transparent 55%,rgba(255,255,255,.6) 70%,transparent 82%)`);
    for (let i = Math.floor(r() * 4); i > 0; i--)
      layers.push(`radial-gradient(circle at ${rnd(r, 5, 95).toFixed(0)}% ${rnd(r, 10, 90).toFixed(0)}%,rgba(60,50,40,.35) 0 .6px,transparent 1.1px)`);
    layers.push(`linear-gradient(${rnd(r, 165, 195).toFixed(0)}deg,rgba(255,255,255,.35),rgba(255,255,255,.06) 45%,rgba(255,255,255,.2))`,
      'linear-gradient(180deg,rgba(60,50,30,.07) 0 5%,transparent 14% 86%,rgba(60,50,30,.07) 95%)', `linear-gradient(${tint},${tint})`);
    Object.assign(el.style, {width: `${len.toFixed(0)}px`, height: `${h.toFixed(0)}px`, rotate: `${turn.toFixed(1)}deg`, background: layers.join(','),
      clipPath: `polygon(${poly.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`});
  }
  function autoTape(paper, r) {
    const mode0 = paper.dataset.hhTape;
    if (!mode0) return;
    const mode = mode0 === 'random' ? pick(r, ['top', 'corners', 'sides']) : mode0, spots = [];
    if (mode === 'top') (r() < .5 ? [rnd(r, 38, 62)] : [rnd(r, 10, 26), rnd(r, 74, 90)]).forEach(x => spots.push([x, rnd(r, -1, 1.5), jit(r, 10)]));
    if (mode === 'corners') [[3, 1, -1], [97, 1, 1], [97, 99, -1], [3, 99, 1]].forEach(([x, y, s]) => spots.push([x, y, s * rnd(r, 35, 55), rnd(r, 60, 95)]));
    if (mode === 'sides') [0, 100].forEach(x => spots.push([x, rnd(r, 30, 70), 90 + jit(r, 8)]));
    spots.forEach(([x, y, t, len]) => {
      const el = document.createElement('i');
      el.className = 'hh-tape hh-gen';
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('style', `--x:${x.toFixed(1)}%;--y:${y.toFixed(1)}%;--turn:${t.toFixed(1)}deg${len ? `;--len:${len.toFixed(0)}px` : ''}`);
      paper.append(el);
    });
  }
  function makeStamp(el, r, defs) {
    const base = baseStyle(el);
    el.setAttribute('style', base);
    el.classList.remove('hh-stamp-v-double', 'hh-stamp-v-single', 'hh-stamp-v-round', 'hh-stamp-v-oval');
    el.classList.add(`hh-stamp-v-${choose(r, {double: 3, single: 2, round: 1.5, oval: 1})}`);
    const id = `hh-stamp-${++uid}`, filter = document.createElementNS(NS, 'filter');
    filter.id = id; filter.classList.add('hh-gen');
    ['x', 'y', 'width', 'height'].forEach((k, i) => filter.setAttribute(k, ['-10%', '-20%', '120%', '140%'][i]));
    filter.innerHTML = `<feTurbulence type="fractalNoise" baseFrequency="${rnd(r, .5, 1.1).toFixed(2)}" numOctaves="2" seed="${Math.floor(r() * 999)}" result="n"/>`
      + `<feDisplacementMap in="SourceGraphic" in2="n" scale="${rnd(r, .8, 1.9).toFixed(2)}" result="d"/>`
      + `<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${rnd(r, 2.2, 3.4).toFixed(2)} ${(-rnd(r, .15, .55)).toFixed(2)}" result="patch"/>`
      + '<feComposite in="d" in2="patch" operator="in"/>';
    defs.append(filter);
    const fade = `linear-gradient(${rnd(r, 0, 360).toFixed(0)}deg,#000 ${rnd(r, 30, 60).toFixed(0)}%,rgba(0,0,0,${rnd(r, .5, .85).toFixed(2)}))`;
    Object.assign(el.style, {filter: `url(#${id})`, rotate: `${((styleVar(base, 'turn', 'deg') ?? rnd(r, -12, 9)) + jit(r, 4)).toFixed(1)}deg`,
      opacity: rnd(r, .72, .92).toFixed(2), webkitMaskImage: fade, maskImage: fade});
    if (r() < .22) { const dx = jit(r, 1.3).toFixed(1), dy = jit(r, 1.3).toFixed(1);   // a second, lighter impression
      el.style.textShadow = `${dx}px ${dy}px 0 color-mix(in srgb, currentColor 35%, transparent)`;
      el.style.boxShadow = `${dx}px ${dy}px 0 color-mix(in srgb, currentColor 30%, transparent)`; }
  }

  // ---------- stains and furniture ----------
  function furniture(paper) {
    let fx = paper.querySelector(':scope > .hh-fx');
    if (!fx) {
      fx = document.createElement('div'); fx.className = 'hh-fx'; fx.setAttribute('aria-hidden', 'true'); paper.append(fx);
      const light = document.createElement('div'); light.className = 'hh-fx-light'; light.setAttribute('aria-hidden', 'true'); paper.append(light);
    }
    paper.querySelectorAll('.hh-stain, .hh-water, .hh-smudge, .hh-hole, .hh-glue').forEach(el => { if (el.parentElement !== fx) { el.setAttribute('aria-hidden', 'true'); fx.append(el); } });
    paper.querySelectorAll('.hh-tape, .hh-pin, .hh-staple, .hh-clip').forEach(el => el.setAttribute('aria-hidden', 'true'));
    if (paper.hasAttribute('data-hh-corners') && !paper.querySelector(':scope > .hh-corner')) {
      ['tl', 'tr', 'bl', 'br'].forEach(c => { const i = document.createElement('i'); i.className = `hh-corner hh-corner-${c}`; i.setAttribute('aria-hidden', 'true'); paper.append(i); });
    }
  }

  let papers = [];
  function generate() {
    document.querySelectorAll('.hh-gen').forEach(el => el.remove());
    const defs = document.querySelector('.hh-ink-defs defs');
    papers.forEach(paper => {
      const seed = paper.dataset.hhSeed || '';
      autoTape(paper, seeded(SALT + 'tapes' + seed));
      if (paper.dataset.hhCut || paper.dataset.hhDogear !== undefined) ensureWrap(paper);
      const holder = paper.parentElement.classList.contains('hh-cut') ? paper.parentElement : paper;
      holder.querySelectorAll('.hh-tape').forEach((el, i) => makeTape(el, seeded(SALT + 'tape' + seed + i), paper.classList.contains('hh-aged')));
      paper.querySelectorAll('.hh-stamp').forEach((el, i) => makeStamp(el, seeded(SALT + 'stamp' + seed + i + el.textContent), defs));
    });
  }
  function redraw() { papers.forEach(p => { shapePaper(p); drawMarks(p); }); }

  function start() {
    if (!document.getElementById('hh-pen')) {
      const holder = document.createElement('div');
      holder.innerHTML = FILTERS;
      document.body.prepend(holder.firstElementChild);
    }
    papers = [...document.querySelectorAll('.hh-paper')];
    papers.forEach(furniture);
    generate();
    let pending = 0;
    const schedule = () => { cancelAnimationFrame(pending); pending = requestAnimationFrame(redraw); };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      redraw();
      papers.forEach(p => new ResizeObserver(schedule).observe(p));
      window.addEventListener('resize', schedule);
    });
    window.HowdenMarks = {
      redraw, pens: Object.keys(PENS), marks: Object.keys(SHAPES),
      reroll(salt) { SALT = salt ?? Math.random().toString(36).slice(2, 8); papers.forEach(p => delete p.dataset.hhDrawn); generate(); redraw(); return SALT; },
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
