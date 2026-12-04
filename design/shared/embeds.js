/* Shared interactive embeds. Each design direction skins them via CSS variables:
   --e-ink --e-muted --e-rule --e-accent --e-accent-2 --e-surface --e-font --e-mono --e-radius */
{
  const css = `
  :host{display:block;font-family:var(--e-font,system-ui);color:var(--e-ink,#111)}
  .box{background:var(--e-surface,transparent);border:1px solid var(--e-rule,#ddd);border-radius:var(--e-radius,6px);padding:20px}
  .row{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;justify-content:space-between}
  .stat{font-variant-numeric:tabular-nums}
  .stat b{font-size:28px;font-weight:600;display:block;line-height:1.1}
  .stat span{font-size:13px;color:var(--e-muted,#666)}
  label{font-size:14px;color:var(--e-muted,#666);display:flex;align-items:center;gap:12px;flex:1 1 260px}
  input[type=range]{flex:1;accent-color:var(--e-accent,#333);height:44px}
  output{font-family:var(--e-mono,monospace);font-size:14px;color:var(--e-ink);min-width:4.5em;text-align:right}
  .fig{position:relative;height:150px;margin-top:16px}
  svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
  .t{font-family:var(--e-mono,monospace);font-size:11px;fill:var(--e-muted,#666)}
  /* chat */
  .chat{display:flex;flex-direction:column;gap:6px;min-height:340px;max-width:440px;margin:0 auto}
  .m{max-width:78%;padding:8px 12px;border-radius:16px;font-size:15px;line-height:1.35;background:var(--e-bubble,#eee);align-self:flex-start;animation:in .25s ease-out both}
  .m.me{align-self:flex-end;background:var(--e-accent,#333);color:var(--e-on-accent,#fff)}
  .who{font-size:12px;color:var(--e-muted,#666);margin:8px 0 0 12px}
  .typing{display:inline-flex;gap:4px;padding:12px 14px}
  .typing i{width:6px;height:6px;border-radius:50%;background:var(--e-muted);animation:b 1s infinite}
  .typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}
  button{font:inherit;font-size:14px;color:var(--e-ink);background:transparent;border:1px solid var(--e-rule);border-radius:999px;padding:0 16px;min-height:40px;cursor:pointer}
  button:hover{border-color:var(--e-ink)}button:focus-visible{outline:2px solid var(--e-accent);outline-offset:2px}
  .bar{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;font-size:13px;color:var(--e-muted)}
  @keyframes in{from{opacity:0;transform:translateY(6px)}}
  @keyframes b{50%{opacity:.25}}
  @media (prefers-reduced-motion:reduce){.m,.typing i{animation:none}}
  `;

  // deterministic PRNG
  const rng = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);

  /* ---------- sessionization figure ---------- */
  const HOURS = 24 * 7;
  const msgs = [];
  {
    let t = 2;
    while (t < HOURS) {
      const burst = 4 + Math.floor(rng() * 26);
      let u = t;
      for (let i = 0; i < burst; i++) { u += rng() ** 3 * 1.6; msgs.push(u); }
      t = u + 0.5 + rng() ** 2 * 11;
    }
  }
  const fmtH = h => h < 1 ? `${Math.round(h * 60)} min` : `${+h.toFixed(1)} h`;
  const STEPS = [0.25, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 12];

  class SessionFigure extends HTMLElement {
    connectedCallback() {
      const r = this.attachShadow({ mode: 'open' });
      r.innerHTML = `<style>${css}</style><div class="box">
        <div class="row">
          <label for="th">Gap threshold <input id="th" type="range" min="0" max="${STEPS.length - 1}" value="6" step="1"><output id="o"></output></label>
          <div class="row" style="gap:28px">
            <div class="stat"><b id="n"></b><span>conversations</span></div>
            <div class="stat"><b id="med"></b><span>median messages</span></div>
          </div>
        </div>
        <div class="fig"><svg id="s" role="img" aria-label="Timeline of messages grouped into conversations"></svg></div>
      </div>`;
      const $ = id => r.getElementById(id);
      const s = $('s'), th = $('th');
      const draw = () => {
        const g = STEPS[+th.value];
        $('o').textContent = fmtH(g);
        const sess = [];
        let cur = [msgs[0]];
        for (let i = 1; i < msgs.length; i++) {
          if (msgs[i] - msgs[i - 1] > g) { sess.push(cur); cur = []; }
          cur.push(msgs[i]);
        }
        sess.push(cur);
        const lens = sess.map(x => x.length).sort((a, b) => a - b);
        $('n').textContent = sess.length;
        $('med').textContent = lens[Math.floor(lens.length / 2)];
        const W = s.clientWidth, H = s.clientHeight, x = h => (h / HOURS) * W;
        const day = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        let out = '';
        for (let d = 0; d <= 7; d++) {
          out += `<line x1="${x(d * 24)}" x2="${x(d * 24)}" y1="0" y2="${H - 22}" stroke="var(--e-rule)" />`;
          if (d < 7 && W > 420) out += `<text class="t" x="${x(d * 24) + 4}" y="${H - 6}">${day[d]}</text>`;
        }
        sess.forEach((ss, i) => {
          const a = x(ss[0]) - 2, b = x(ss[ss.length - 1]) + 2;
          out += `<rect x="${a}" y="${18}" width="${Math.max(3, b - a)}" height="${H - 58}" rx="3" fill="var(${i % 2 ? '--e-accent' : '--e-accent-2'})" opacity=".18"/>`;
        });
        msgs.forEach((m, i) => {
          const y = 26 + ((i * 7919) % 100) / 100 * (H - 76);
          out += `<circle cx="${x(m)}" cy="${y}" r="1.8" fill="var(--e-ink)" opacity=".7"/>`;
        });
        s.innerHTML = out;
      };
      th.addEventListener('input', draw);
      this._ro = new ResizeObserver(draw);
      this._ro.observe(s);
    }
  }

  /* ---------- group chat replay ---------- */
  const SCRIPT = [
    ['henry', 'ok who actually read the bill of rights'],
    ['wyatt', 'i skimmed it'],
    ['izzy', 'the third amendment is so underrated'],
    ['henry', 'no soldiers in my house. iconic'],
    ['luke', 'this is the most important thing we have ever discussed'],
    ['izzy', 'ranking them, go'],
    ['wyatt', '1. third 2. third 3. third'],
  ];
  class GroupChat extends HTMLElement {
    connectedCallback() {
      const r = this.attachShadow({ mode: 'open' });
      r.innerHTML = `<style>${css}</style><div class="box">
        <div class="bar"><span>The Group Chat (robo)</span><button id="go">Replay</button></div>
        <div class="chat" id="c" aria-live="polite"></div></div>`;
      const c = r.getElementById('c');
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let run = 0;
      const play = async () => {
        const me = ++run;
        c.innerHTML = '';
        let last = '';
        for (const [who, text] of SCRIPT) {
          if (!reduce) {
            const t = document.createElement('div');
            t.className = 'm' + (who === 'izzy' ? ' me' : '');
            t.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
            t.style.padding = '0';
            c.append(t);
            await new Promise(r => setTimeout(r, 650 + text.length * 18));
            t.remove();
          }
          if (me !== run) return;
          if (who !== last && who !== 'izzy') {
            const w = document.createElement('div'); w.className = 'who'; w.textContent = 'robo ' + who; c.append(w);
          }
          const m = document.createElement('div');
          m.className = 'm' + (who === 'izzy' ? ' me' : '');
          m.textContent = text;
          c.append(m);
          last = who;
        }
      };
      r.getElementById('go').addEventListener('click', play);
      const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { play(); io.disconnect(); } });
      io.observe(this);
    }
  }

  customElements.define('session-figure', SessionFigure);
  customElements.define('group-chat', GroupChat);
}
