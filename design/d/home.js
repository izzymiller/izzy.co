/* home: the plate. Every post at the same scale, in the order it was written. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const EXTERNAL = [
    { slug: 'data-applications', date: '2021-08-31', title: 'Data Applications', emoji: '📊', at: 'Towards Data Science',
      href: 'https://towardsdatascience.com/data-applications-for-analytics-817d4761211c' },
    { slug: 'tropical-trees-sql', date: '2019-02-19', title: 'Four Things Tropical Trees Taught Me About Troubleshooting SQL', emoji: '🌳', at: 'Medium',
      href: 'https://medium.com/@isidoredmiller/four-things-tropical-trees-taught-me-about-troubleshooting-sql-d75c75676128' },
  ];
  const posts = window.SPECIMENS.map((p) => Object.assign({ href: p.slug === 'robo-boys' ? 'post.html' : 'https://izzy.co/blogs/' + p.slug + '.html' }, p))
    .concat(EXTERNAL).sort((a, b) => (a.date < b.date ? -1 : 1));
  const when = (d) => MONTHS[+d.slice(5, 7) - 1] + ' ’' + d.slice(2, 4);
  const plural = (n, w, ws) => n.toLocaleString('en-US') + ' ' + (n === 1 ? w : ws || w + 's');

  function describe(p) {
    if (p.at) return 'a seed: the post itself is kept at ' + p.at + ' ↗';
    const c = p.plant.counts, bits = [];
    if (c.words) bits.push(plural(c.words, 'word'));
    if (c.leaves) bits.push(plural(c.leaves, 'leaf', 'leaves'));
    if (c.branches) bits.push(plural(c.branches, 'branch', 'branches'));
    if (c.fronds) bits.push(plural(c.fronds, 'frond'));
    if (c.flowers) bits.push(plural(c.flowers, 'flower'));
    if (c.berries) bits.push(plural(c.berries, 'berry', 'berries'));
    if (!c.leaves) bits.push('no prose: the whole post is one embedded Hex app');
    return bits.join(' · ');
  }

  // ---- plate
  const plate = document.querySelector('.plate'), svg = plate.querySelector('svg'), dates = plate.querySelector('.dates'), cap = document.querySelector('.plate-cap');
  const GAP = 14, MIN = 72;
  let x = 0, top = 0, html = '';
  posts.forEach((p) => {
    if (p.blocks) p.plant = window.Plants.grow(p.blocks, p.slug);
    const w = p.plant ? p.plant.w : 16, slot = Math.max(w, MIN);
    p.cx = x + (slot - w) / 2 - (p.plant ? p.plant.x : -8);
    p.x0 = x; p.slot = slot; x += slot + GAP;
    if (p.plant) top = Math.max(top, p.plant.h);
  });
  const W = x - GAP, H = top + 8;
  svg.setAttribute('viewBox', `0 ${-H} ${W} ${H + 6}`);
  posts.forEach((p, i) => {
    const body = p.plant ? p.plant.inner
      : `<path class="seed" d="M-9 -4.4C-5 -10.5 5 -10.5 9 -4.4C5 0.6 -5 0.6 -9 -4.4Z" transform="rotate(${i % 2 ? 9 : -8})"/>`;
    const hh = (p.plant ? p.plant.h : 14) + 4;
    html += `<a class="spec plant" data-k="${i}" href="${p.href}" aria-label="${p.title.replace(/"/g, '&quot;')}">` +
      `<rect class="hit" x="${p.x0}" y="${-hh}" width="${p.slot}" height="${hh + 6}"/><g transform="translate(${p.cx} 0)">${body}</g></a>`;
    const s = document.createElement('span');
    s.style.left = ((p.cx / W) * 100) + '%'; s.textContent = when(p.date); s.dataset.k = i; dates.appendChild(s);
  });
  html += `<line class="ground" x1="-8" x2="${W + 8}" y1="0" y2="0" vector-effect="non-scaling-stroke"/>`;
  svg.innerHTML = html;

  // ---- ledger
  const list = document.querySelector('.ledger ol');
  posts.slice().reverse().forEach((p) => {
    const i = posts.indexOf(p), li = document.createElement('li');
    li.innerHTML = `<a href="${p.href}" data-k="${i}"><time datetime="${p.date}">${p.date.replace(/-/g, '.')}</time>` +
      `<span class="t"><span class="e" aria-hidden="true">${p.emoji}</span>${p.title}${p.at ? ' ↗' : ''}</span><span class="m">${describe(p)}</span></a>`;
    list.appendChild(li);
  });

  // ---- cross-highlighting
  const idle = cap.innerHTML;
  function light(k) {
    plate.classList.toggle('hovering', k != null);
    document.querySelectorAll('[data-k]').forEach((el) => el.classList.toggle('on', el.dataset.k === String(k)));
    cap.innerHTML = k == null ? idle : `<b>${posts[k].title}</b><br>${describe(posts[k])}`;
  }
  document.querySelectorAll('.spec, .ledger a').forEach((el) => {
    el.addEventListener('mouseenter', () => light(+el.dataset.k));
    el.addEventListener('focus', () => light(+el.dataset.k));
    el.addEventListener('mouseleave', () => light(null));
    el.addEventListener('blur', () => light(null));
  });

  // ---- the key: one organ each, grown by the same code
  document.querySelectorAll('.key [data-organ]').forEach((el) => {
    const b = JSON.parse(el.dataset.organ), g = window.Plants.grow([b], 'key' + el.dataset.organ.length);
    el.innerHTML = `<svg class="plant" viewBox="${g.x} ${g.y} ${g.w} ${g.h}" aria-hidden="true">${g.inner}</svg>`;
  });
})();
