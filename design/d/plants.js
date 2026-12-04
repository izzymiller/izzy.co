/* plants.js: grows a pressed specimen from the structure of a post.
   Nothing here is decorative. Every mark is a block of the post:
     paragraph -> leaf (length ~ sqrt(words))      link      -> berry at that leaf
     h2 section -> branch                           h3        -> node ring
     code block -> frond (one leaflet per line)     figure    -> flower
     aside/note -> tendril                          list      -> whorl (one bract per item)
   Same post in, same plant out (the wobble is seeded by the slug). */
(function () {
  const TAU = Math.PI * 2, UP = -Math.PI / 2;
  const f = (n) => Math.round(n * 10) / 10;

  function rng(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  }

  function grow(blocks, seed, opt) {
    opt = Object.assign({ spread: 0.72, gap: 40 }, opt);
    const rnd = rng(seed || 'x');
    const out = [];            // svg markup
    const box = { x0: -6, x1: 6, y0: -6, y1: 0 };
    const see = (x, y) => { box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x); box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y); };
    const counts = { leaves: 0, branches: 0, fronds: 0, flowers: 0, tendrils: 0, berries: 0, words: 0 };
    const onlyFlowers = blocks.length > 0 && blocks.every((b) => b.t === 'fig');

    function leafPath(x, y, ang, L, W) {
      const c = Math.cos(ang), s = Math.sin(ang), px = -s, py = c;
      const tx = x + c * L, ty = y + s * L; see(tx, ty);
      const a = (k, w) => f(x + c * L * k + px * W * w) + ' ' + f(y + s * L * k + py * W * w);
      return { d: `M${f(x)} ${f(y)}C${a(0.3, 1)} ${a(0.72, 0.75)} ${f(tx)} ${f(ty)}C${a(0.72, -0.75)} ${a(0.3, -1)} ${f(x)} ${f(y)}Z`, tx, ty };
    }

    function organ(b, i, x, y, ang, side) {
      const g = [];
      const dir = ang + side * (0.82 + (rnd() - 0.5) * 0.3);
      if (b.t === 'p') {
        counts.leaves++; counts.words += b.w || 0;
        const L = 8 + 2.9 * Math.sqrt(b.w || 1), lf = leafPath(x, y, dir, L, L * 0.23);
        g.push(`<path class="blade" d="${lf.d}"/><path class="rib" d="M${f(x)} ${f(y)}L${f(x + (lf.tx - x) * 0.86)} ${f(y + (lf.ty - y) * 0.86)}"/>`);
        const n = Math.min(b.links || 0, 5); counts.berries += b.links || 0;
        for (let k = 0; k < n; k++) {
          const ba = ang - side * (0.9 + k * 0.4), r = 7 + (k % 2) * 3;
          const bx = x + Math.cos(ba) * r, by = y + Math.sin(ba) * r; see(bx, by);
          g.push(`<path class="stalk" d="M${f(x)} ${f(y)}L${f(bx)} ${f(by)}"/><circle class="berry" cx="${f(bx)}" cy="${f(by)}" r="2.3"/>`);
        }
      } else if (b.t === 'code') {
        counts.fronds++;
        const lines = Math.min(b.lines || 1, 26), R = 10 + lines * 3.1;
        let px = x, py = y, a = dir, d = `M${f(x)} ${f(y)}`;
        for (let k = 0; k < lines; k++) {
          a += -side * 0.035; const st = R / lines;
          px += Math.cos(a) * st; py += Math.sin(a) * st; d += `L${f(px)} ${f(py)}`;
          const l = 9.5 * (1 - 0.55 * (k / lines)), la = a + (k % 2 ? 1 : -1) * 1.15;
          g.push(`<path class="blade" d="${leafPath(px, py, la, l, l * 0.24).d}"/>`);
        }
        g.unshift(`<path class="stalk" d="${d}"/>`);
      } else if (b.t === 'fig') {
        counts.flowers++;
        const big = onlyFlowers ? 2.1 : 1, ped = onlyFlowers ? 0 : 13, r = 8 * big;
        const cx = x + Math.cos(dir) * ped, cy = y + Math.sin(dir) * ped, rot = rnd() * TAU;
        if (ped) g.push(`<path class="stalk" d="M${f(x)} ${f(y)}L${f(cx)} ${f(cy)}"/>`);
        for (let k = 0; k < 5; k++) g.push(`<path class="petal" d="${leafPath(cx, cy, rot + (k * TAU) / 5, r, r * 0.44).d}"/>`);
        g.push(`<circle class="eye" cx="${f(cx)}" cy="${f(cy)}" r="${f(1.9 * big)}"/>`);
      } else if (b.t === 'note') {
        counts.tendrils++;
        let d = '', px = x, py = y, a = dir;
        for (let k = 0; k < 34; k++) {
          const st = 1.9 * (1 - k / 44); a += side * (0.03 + k * 0.012);
          px += Math.cos(a) * st * 1.4; py += Math.sin(a) * st * 1.4; see(px, py);
          d += (k ? 'L' : `M${f(x)} ${f(y)}L`) + f(px) + ' ' + f(py);
        }
        g.push(`<path class="tendril" d="${d}"/>`);
      } else if (b.t === 'list') {
        const n = Math.min(b.items || 1, 9);
        for (let k = 0; k < n; k++) g.push(`<path class="blade" d="${leafPath(x, y, dir + (k - (n - 1) / 2) * 0.34, 13, 2.2).d}"/>`);
      } else if (b.t === 'h') {
        g.push(`<circle class="ring" cx="${f(x)}" cy="${f(y)}" r="2.6"/>`);
      }
      out.push(`<g class="organ o-${b.t}" data-i="${i}">${g.join('')}</g>`);
    }

    const space = (b) => b.t === 'p' ? 8 + 0.7 * Math.sqrt(b.w || 1) : b.t === 'code' ? 15 : b.t === 'fig' ? 12 : b.t === 'h' ? 6 : 8;

    function axis(start, ang, target, items, cls, sec) {
      let x = start.x, y = start.y, a = ang, side = rnd() < 0.5 ? 1 : -1, d = `M${f(x)} ${f(y)}`;
      const walk = (len) => {
        for (let t = 0; t < len; t += 3) {
          const st = Math.min(3, len - t);
          a += (rnd() - 0.5) * 0.11 + (target - a) * 0.055;
          x += Math.cos(a) * st; y += Math.sin(a) * st; d += `L${f(x)} ${f(y)}`; see(x, y);
        }
      };
      const flush = () => { out.unshift(`<path class="axis ${cls}"${sec != null ? ` data-sec="${sec}"` : ''} d="${d}"/>`); };
      return {
        walk, flush, pos: () => ({ x, y, a }),
        place(list) { for (const it of list) { walk(space(it.b)); organ(it.b, it.i, x, y, a, side); side = -side; } },
      };
    }

    // split into intro + h2 sections
    const intro = [], sections = [];
    blocks.forEach((b, i) => {
      if (b.t === 'h' && (b.level || 2) === 2) sections.push({ i, text: b.text, items: [] });
      else (sections.length ? sections[sections.length - 1].items : intro).push({ b, i });
    });
    counts.branches = sections.length;

    const stem = axis({ x: 0, y: 0 }, UP, UP, [], 'stem');
    stem.walk(onlyFlowers ? 64 : 14);
    stem.place(intro);
    let side = rnd() < 0.5 ? 1 : -1;
    sections.forEach((s, k) => {
      stem.walk(k ? opt.gap : 18);
      const p = stem.pos(); s.base = { x: p.x, y: p.y };
      if (k === sections.length - 1) { s.side = 0; stem.walk(6); stem.place(s.items); s.tip = stem.pos(); }
      else {
        const br = axis(p, p.a + side * (opt.spread + 0.5), UP + side * opt.spread, [], 'branch', k);
        br.walk(5); br.place(s.items); br.walk(4); br.flush();
        s.side = side; s.tip = br.pos(); side = -side;
      }
    });
    stem.walk(onlyFlowers ? 0 : 5); stem.flush();

    const pad = 5;
    return {
      inner: out.join(''), counts, sections,
      x: box.x0 - pad, y: box.y0 - pad, w: box.x1 - box.x0 + pad * 2, h: box.y1 - box.y0 + pad,
    };
  }

  /* Read the same structure straight off a rendered article, so a post's own
     plant can be grown in the browser and each organ linked to its block. */
  function read(article) {
    const blocks = [];
    const words = (el) => (el.textContent || '').trim().split(/\s+/).filter(Boolean).length;
    for (const el of article.children) {
      const tag = el.tagName.toLowerCase();
      if (el.hasAttribute('data-no-specimen')) continue;
      if (tag === 'h2' || tag === 'h3') blocks.push({ t: 'h', level: +tag[1], text: el.textContent.trim(), el });
      else if (tag === 'p') {
        const notes = el.querySelectorAll('.sn');
        let w = words(el); notes.forEach((n) => (w -= words(n)));
        blocks.push({ t: 'p', w, links: el.querySelectorAll('a').length, el });
        notes.forEach((n) => blocks.push({ t: 'note', w: words(n), el }));
      } else if (tag === 'pre' || (tag === 'figure' && el.querySelector('pre'))) {
        blocks.push({ t: 'code', lines: el.querySelector('pre, code').textContent.trim().split('\n').length, el });
      } else if (tag === 'figure') blocks.push({ t: 'fig', el });
      else if (tag === 'aside' || tag === 'blockquote') blocks.push({ t: 'note', w: words(el), el });
      else if (tag === 'ol' || tag === 'ul') blocks.push({ t: 'list', items: el.children.length, el });
    }
    return blocks;
  }

  window.Plants = { grow, read };
})();
