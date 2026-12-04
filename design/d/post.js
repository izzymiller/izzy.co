/* post: sidenotes, the rail specimen (contents + progress), and the sessionizer. */
(function () {
  const article = document.getElementById('article');

  /* ---------- sidenotes: margin on wide screens, tap-to-open on narrow ---------- */
  article.querySelectorAll('.sn').forEach((sn, k) => {
    const n = k + 1, ref = document.createElement('button');
    ref.className = 'sn-ref'; ref.type = 'button'; ref.textContent = n;
    ref.setAttribute('aria-label', 'Note ' + n); ref.setAttribute('aria-expanded', 'false');
    sn.id = 'sn-' + n; sn.setAttribute('role', 'note');
    sn.insertAdjacentHTML('afterbegin', `<span class="n">${n}</span>`);
    sn.parentNode.insertBefore(ref, sn);
    ref.addEventListener('click', () => {
      const open = sn.classList.toggle('open'); ref.setAttribute('aria-expanded', open);
      sn.classList.add('flash'); setTimeout(() => sn.classList.remove('flash'), 900);
    });
  });

  /* ---------- the specimen ---------- */
  const blocks = window.Plants.read(article);
  const plant = window.Plants.grow(blocks, 'robo-boys', { spread: 0.34, gap: 62 });
  const c = plant.counts, pl = (n, a, b) => n + ' ' + (n === 1 ? a : b || a + 's');
  document.getElementById('counts').textContent =
    [c.words.toLocaleString('en-US') + ' words', Math.round(c.words / 230) + ' min', pl(c.leaves, 'leaf', 'leaves'), pl(c.branches, 'branch', 'branches'),
     pl(c.fronds, 'frond'), pl(c.flowers, 'flower'), pl(c.tendrils, 'tendril'), pl(c.berries, 'berry', 'berries')].join(' · ');
  const mini = document.getElementById('mini-plant');
  mini.setAttribute('viewBox', `${plant.x} ${plant.y} ${plant.w} ${plant.h}`); mini.innerHTML = plant.inner;

  const rail = document.getElementById('rail-plant'), railIn = rail.parentNode, LABEL = 150;
  function layRail() {
    if (!railIn.offsetWidth) return;
    const note = railIn.querySelector('.rail-note');
    const availH = railIn.clientHeight - note.offsetHeight - 24, availW = railIn.clientWidth - LABEL;
    const s = Math.min(availW / plant.w, availH / plant.h, 3.2), fs = 12.5 / s, lw = LABEL / s;
    rail.setAttribute('viewBox', `${plant.x} ${plant.y} ${plant.w + lw} ${plant.h}`);
    rail.setAttribute('width', (plant.w + lw) * s); rail.setAttribute('height', plant.h * s);
    const lx = plant.x + plant.w + 5 / s;
    let labels = '', lastY = Infinity;
    plant.sections.forEach((sec, k) => {
      const y = Math.min(sec.base.y, lastY - fs * 1.25); lastY = y;
      const text = sec.text.length > 21 ? sec.text.slice(0, 20).trim() + '…' : sec.text;
      labels += `<path class="lead" vector-effect="non-scaling-stroke" d="M${sec.base.x + 3 / s} ${sec.base.y}L${lx - 9 / s} ${y}"/>` +
        `<text class="lbl" data-sec="${k}" x="${lx - 5 / s}" y="${y + fs * 0.32}" font-size="${fs}" tabindex="0" role="link">${text}</text>`;
    });
    rail.innerHTML = plant.inner + labels;
    mark();
  }
  const go = (el) => el && window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 28, behavior: 'smooth' });
  rail.addEventListener('click', (e) => {
    const o = e.target.closest('.organ'), l = e.target.closest('.lbl');
    if (o) go(blocks[+o.dataset.i].el);
    if (l) go(blocks[plant.sections[+l.dataset.sec].i].el);
  });
  rail.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.lbl')) go(blocks[plant.sections[+e.target.dataset.sec].i].el); });

  function mark() {
    const line = innerHeight * 0.55; let here = -1;
    blocks.forEach((b, i) => { if (b.el.getBoundingClientRect().top < line) here = i; });
    rail.querySelectorAll('.organ').forEach((o) => {
      const i = +o.dataset.i;
      o.classList.toggle('unread', i > here); o.classList.toggle('here', i === here);
    });
    let cur = -1; plant.sections.forEach((s, k) => { if (s.i <= here) cur = k; });
    rail.querySelectorAll('.lbl').forEach((l) => l.classList.toggle('cur', +l.dataset.sec === cur));
  }
  let tick = false;
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; mark(); }); } }, { passive: true });
  addEventListener('resize', layRail);
  layRail();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layRail);

  /* ---------- the sessionizer ----------
     Synthetic week of timestamps (seeded, so it is the same week for everyone).
     The argument it carries: the drop-off threshold decides what the model
     gets to see as "a conversation". */
  const host = document.querySelector('#sessionizer .sess');
  const STEPS = [5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240, 360, 480, 720, 1440];
  const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  let seed = 4101;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const msgs = [];
  for (let d = 0; d < 7; d++) {
    const bursts = 3 + Math.floor(rnd() * 3) + (d > 4 ? 1 : 0);
    for (let b = 0; b < bursts; b++) {
      let t = d * 1440 + 500 + rnd() * 900 + (rnd() < 0.18 ? 240 : 0);
      const n = 2 + Math.floor(Math.pow(rnd(), 2.2) * 44);
      for (let k = 0; k < n; k++) { msgs.push(t); t += -Math.log(1 - rnd()) * 2.6 + (rnd() < 0.07 ? 12 + rnd() * 50 : 0); }
    }
    for (let k = 0; k < 3; k++) msgs.push(d * 1440 + 420 + rnd() * 1000);
  }
  msgs.sort((a, b) => a - b);
  while (msgs[msgs.length - 1] >= 7 * 1440) msgs.pop();

  function sessions(th) {
    const out = [[msgs[0]]];
    for (let i = 1; i < msgs.length; i++) { if (msgs[i] - msgs[i - 1] > th) out.push([]); out[out.length - 1].push(msgs[i]); }
    return out;
  }
  const curve = STEPS.map((th) => sessions(th).length);
  const fmt = (m) => (m < 60 ? m + ' minutes' : m % 60 ? m + ' minutes' : m / 60 === 1 ? '1 hour' : m / 60 + ' hours');

  host.innerHTML =
    `<div class="sess-top"><label for="th">drop-off threshold</label><output id="th-out" for="th"></output>` +
    `<input id="th" type="range" min="0" max="${STEPS.length - 1}" step="1" value="${STEPS.indexOf(240)}" aria-describedby="th-say"></div>` +
    `<div class="sess-grid"><svg id="week" role="img" aria-label="One synthetic week of messages, grouped into conversations"></svg>` +
    `<div class="sess-side"><div class="sess-stats"><div><b id="s-n"></b><span>conversations</span></div><div><b id="s-med"></b><span>median size</span></div><div><b id="s-one"></b><span>lone messages</span></div></div>` +
    `<svg id="curve" viewBox="0 0 250 104" role="img" aria-label="Conversations found at each threshold"></svg><p class="sess-say" id="th-say"></p></div></div>`;
  const $ = (id) => document.getElementById(id);
  const input = $('th'), week = $('week'), cv = $('curve'), sqlT = $('sql-threshold'), sqlN = $('sql-note');

  function drawWeek(th) {
    const W = Math.max(280, week.clientWidth || 600), L = 34, RH = W < 420 ? 22 : W < 520 ? 28 : 40, short = W < 420, PW = W - L - 2, H = RH * 7 + 20;
    const X = (m) => L + (m / 1440) * PW;
    let s = '';
    for (let h = 0; h <= 24; h += 6) s += `<line class="grid" x1="${X(h * 60)}" x2="${X(h * 60)}" y1="0" y2="${RH * 7}"/><text x="${X(h * 60)}" y="${H - 4}" text-anchor="${h === 24 ? 'end' : h ? 'middle' : 'start'}">${short ? ['12am', '6am', 'noon', '6pm', '12am'][h / 6] : h === 0 || h === 24 ? 'midnight' : h === 12 ? 'noon' : h + ':00'}</text>`;
    DAYS.forEach((d, i) => { s += `<text x="0" y="${i * RH + RH / 2 + 4}">${d}</text>`; });
    sessions(th).forEach((ses, k) => {
      const a = ses[0], b = ses[ses.length - 1];
      for (let d = Math.floor(a / 1440); d <= Math.floor(b / 1440); d++) {
        const x0 = Math.max(a, d * 1440) - d * 1440, x1 = Math.min(b, (d + 1) * 1440) - d * 1440;
        s += `<rect class="band-${k % 2 ? 'b' : 'a'}" x="${X(x0) - 2.5}" y="${d * RH + 2}" width="${Math.max(5, X(x1) - X(x0) + 5)}" height="${RH - 4}" rx="2"/>`;
      }
    });
    msgs.forEach((m) => { const d = Math.floor(m / 1440), x = X(m - d * 1440); s += `<line class="tick" x1="${x}" x2="${x}" y1="${d * RH + 6}" y2="${d * RH + RH - 6}"/>`; });
    week.setAttribute('viewBox', `0 0 ${W} ${H}`); week.innerHTML = s;
  }
  function drawCurve(idx) {
    const X = (i) => 6 + (i / (STEPS.length - 1)) * 236, max = curve[0], Y = (n) => 12 + (1 - n / max) * 62;
    const used = STEPS.indexOf(240);
    cv.innerHTML = `<line class="grid" x1="6" x2="242" y1="74" y2="74"/>` +
      `<line class="used" x1="${X(used)}" x2="${X(used)}" y1="6" y2="74"/><text class="used-t" x="${X(used) - 5}" y="14" text-anchor="end">4 h, as in the post</text>` +
      `<path class="curve" d="M${curve.map((n, i) => X(i) + ' ' + Y(n)).join('L')}"/>` +
      `<circle class="dot" cx="${X(idx)}" cy="${Y(curve[idx])}" r="5.5"/>` +
      `<text x="6" y="92">5 min</text><text x="242" y="92" text-anchor="end">24 h</text><text x="124" y="92" text-anchor="middle">threshold →</text>`;
  }
  function update(first) {
    const idx = +input.value, th = STEPS[idx], ses = sessions(th);
    const sizes = ses.map((s) => s.length).sort((a, b) => a - b), ones = sizes.filter((n) => n === 1).length;
    $('th-out').textContent = fmt(th);
    input.setAttribute('aria-valuetext', fmt(th));
    $('s-n').textContent = ses.length; $('s-med').textContent = sizes[Math.floor(sizes.length / 2)]; $('s-one').textContent = ones;
    $('th-say').textContent =
      th <= 20 ? `Under-capturing. Every pause for thought starts a new conversation, and ${ones} of the ${ses.length} are a single message with nothing to reply to.`
      : th <= 120 ? `Bursts hold together now, but anyone who answers after lunch lands in a new conversation.`
      : th <= 480 ? `Over-capturing, on purpose. Roughly one conversation per waking day: only the nights split the chat.`
      : `Days begin to merge. The biggest conversation is ${sizes[sizes.length - 1]} of this week's ${msgs.length} messages.`;
    drawWeek(th); drawCurve(idx);
    sqlT.textContent = `'${fmt(th)}'`;
    sqlN.textContent = th === 240 ? '' : '← edited by the figure above';
    if (!first) { sqlT.classList.add('bump'); clearTimeout(update.t); update.t = setTimeout(() => sqlT.classList.remove('bump'), 350); }
  }
  input.addEventListener('input', () => update(false));
  addEventListener('resize', () => update(true));
  update(true);
})();
