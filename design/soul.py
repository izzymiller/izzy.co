"""Three 'soul' variants on h (Letter on papaya): i marginalia, j alive, k drawn.
Run after build.py. Same structure as h; only small, specific additions."""
import pathlib, re
root = pathlib.Path(__file__).parent
H = {n: (root/"h"/f"{n}.html").read_text() for n in ("home","post")}
CSS = (root/"h/style.css").read_text()
HAND = "family=Caveat:wght@500"

def write(x, home, post, css, fonts=""):
  (root/x).mkdir(exist_ok=True)
  for n, s in (("home",home),("post",post)):
    if fonts: s = s.replace("&display=swap", f"&{fonts}&display=swap", 1)
    (root/x/f"{n}.html").write_text(s)
  (root/x/"style.css").write_text(CSS + css)

def note(text, side="r", tilt=-2):
  return f'<span class="mn mn-{side}" style="--t:{tilt}deg">{text}</span>'

# ---------- I: marginalia ----------
def build_i():
  h = H["home"]
  h = h.replace("<p>I like projects", f"<p>{note('answer: Hadoop. it’s always Hadoop.','r',-3).replace('class="mn mn-r"','class="mn mn-r mn-low"')}I like projects")
  h = h.replace("<p>Plants are", f"<p>{note('my first post, 2019','l',2)}Plants are")
  h = h.replace("<p>On Tuesdays", f"<p>{note('ume from Mume Farms,<br>rice from Koda Farms','r',-1.5)}On Tuesdays")
  h = h.replace('<ul class="writing">', f'<ul class="writing">{note("488,000 messages.<br>would drop tapbacks next time","r",-2)}'.replace('class="mn mn-r"','class="mn mn-r mn-list"'))
  p = H["post"]
  p = re.sub(r'<aside><span class="lbl">aside</span> (.*?)</aside>', lambda m: f'<p class="has-mn">{note(m.group(1),"r",-1.5)}</p>', p)
  p = p.replace('<p class="tldr">', f'<p class="tldr">{note("they did, a bit","l",3)}')
  css = """
/* I · marginalia: notes in a second hand, in the margin, saying true small things */
main p,main ul{position:relative}
.mn{position:absolute;top:.1em;width:13rem;font:500 22px/1.15 "Caveat",cursive;color:var(--link);transform:rotate(var(--t));pointer-events:none}
.mn-r{left:calc(100% + 2.4rem)}
.mn-l{right:calc(100% + 2.4rem);text-align:right}
.mn-r::before{content:"";position:absolute;left:-1.9rem;top:.55em;width:1.5rem;height:1px;background:currentColor;opacity:.55}
.mn-l::after{content:"";position:absolute;right:-1.9rem;top:.55em;width:1.5rem;height:1px;background:currentColor;opacity:.55}
.mn-list{top:2.4em}
.mn-low{top:2.25em}
.hello .mn{top:-.2em;width:auto}
.has-mn{min-height:0;margin:0}
.post .mn{font-size:20px;width:15rem}
@media (max-width:1000px){.mn{position:static;display:block;width:auto;margin:.3em 0 .6em;text-align:left;transform:none}.mn::before,.mn::after{display:none}}
"""
  write("i", h, p, css, HAND)

# ---------- J: alive ----------
ALIVE = """<script>
// Small true things, computed for Santa Cruz.
const tz='America/Los_Angeles', now=new Date();
const hr=+now.toLocaleString('en-US',{timeZone:tz,hour:'numeric',hour12:false});
const greet=hr<5?'Up late?':hr<12?'Good morning.':hr<18?'Good afternoon.':'Good evening.';
document.querySelectorAll('[data-greet]').forEach(e=>e.textContent=greet);
const tue=new Date(now);tue.setDate(now.getDate()+((9-now.getDay())%7||7));
document.querySelectorAll('[data-tue]').forEach(e=>e.textContent=tue.toLocaleDateString('en-US',{timeZone:tz,weekday:'long',month:'long',day:'numeric'}));
document.querySelectorAll('[data-clock]').forEach(e=>e.textContent=now.toLocaleTimeString('en-US',{timeZone:tz,hour:'numeric',minute:'2-digit'}).toLowerCase());
document.querySelectorAll('[data-ago]').forEach(e=>{const y=(now-new Date(e.dataset.ago))/31557600000;e.textContent=y<1?'this year':Math.round(y)+(Math.round(y)==1?' year ago':' years ago')});
</script>"""
def build_j():
  h = H["home"]
  h = h.replace('<p class="hello">I’m Izzy.</p>', '<p class="hello"><span data-greet>Good morning.</span> I’m Izzy.</p>')
  h = h.replace("You can pay, or barter.</p>", 'You can pay, or barter. The next batch goes out <span class="live" data-tue>Tuesday, December 8</span>.</p>')
  h = re.sub(r'<span class="date">(\d{4}-\d\d-\d\d)</span>', r'<span class="date" title="\1" data-ago="\1">\1</span>', h)
  h = h.replace('currently: <a href="https://hex.tech">⬡ hex</a> · santa cruz, ca', 'currently: <a href="https://hex.tech">⬡ hex</a> · <span data-clock>8:32 am</span> in santa cruz')
  h = h.replace("</body>", ALIVE + "\n</body>")
  p = H["post"].replace('<p class="meta">2023-04-10 · 14 min</p>', '<p class="meta">2023-04-10 · <span data-ago="2023-04-10">4 years ago</span> · 14 min</p>')
  p = p.replace("</body>", ALIVE + "\n</body>")
  css = """
/* J · alive: the page knows what time it is in Santa Cruz */
.live{background:var(--hover);border-radius:2px;padding:0 .15em}
a:visited{color:#7d62b8}
.writing a:visited::after{content:" ·";color:var(--muted)}
::selection{background:var(--hover)}
"""
  write("j", h, p, css)

# ---------- K: drawn ----------
# Small original pen drawings, wobbly on purpose. Drawn here, not traced.
ONIGIRI = '<svg class="doodle" viewBox="0 0 60 56" aria-hidden="true"><path d="M30 4c4 0 7 4 11 11 5 8 13 19 13 27 0 8-8 10-24 10S6 50 6 42c0-8 8-19 13-27 4-7 7-11 11-11z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M21 36.5c6-.6 12-.6 18 0l.6 15.6c-6.4.5-13 .5-19.4 0z" fill="currentColor" opacity=".85"/><circle cx="25" cy="22" r=".9" fill="currentColor"/><circle cx="34" cy="17" r=".9" fill="currentColor"/><circle cx="37" cy="25" r=".9" fill="currentColor"/></svg>'
LEAF = '<svg class="doodle" viewBox="0 0 60 60" aria-hidden="true"><path d="M8 54C14 34 26 14 52 7c-2 24-17 41-40 44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M8 54c11-12 22-25 37-40M20 41c4 1 8 1 12 0M15 47c3 0 6 0 9-1M27 33c4 0 8-1 11-3M33 26c3-1 6-2 8-4" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>'
CHAT = '<svg class="doodle" viewBox="0 0 60 52" aria-hidden="true"><path d="M6 10c0-4 3-6 7-6h24c4 0 7 2 7 6v12c0 4-3 6-7 6H20l-8 7 1-7c-4 0-7-2-7-6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M50 20h1c3 0 5 2 5 5v10c0 3-2 5-5 5h-1l1 7-8-7H30c-3 0-5-2-5-5v-3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M14 13h20M14 19h13" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>'
SIG = '<svg class="sig" viewBox="0 0 130 50" aria-label="iz"><path d="M17 20c-1 6-3 12-4 17 0 2 1 3 3 2M18.5 11.5l.3.2M27 20c5-1 11-1 15 0-6 6-12 12-17 17 6-1 13-1 18 0 9 2 15 0 24-4 14-6 30-11 48-10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
UNDER = '<svg class="under" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path d="M3 8c30-4 70-6 110-4 30 1 55 2 84-1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
def build_k():
  h = H["home"]
  h = h.replace('<p class="hello">I’m Izzy.</p>', f'<p class="hello"><span class="u">I’m Izzy.{UNDER}</span></p>')
  h = h.replace("<p>I like projects", f'<p class="d">{CHAT}I like projects')
  h = h.replace("<p>Plants are", f'<p class="d">{LEAF}Plants are')
  h = h.replace("<p>On Tuesdays", f'<p class="d">{ONIGIRI}On Tuesdays')
  h = h.replace('<p class="place">', f'<p class="signoff">{SIG}</p>\n<p class="place">')
  p = H["post"].replace('<p class="place"><a href="home.html">← writing</a></p>', f'<p class="signoff">{SIG}</p>\n<p class="place"><a href="home.html">← writing</a></p>')
  p = p.replace('<h2>Dataset</h2>', f'<h2 class="d">{CHAT}Dataset</h2>')
  css = """
/* K · drawn: a few small pen drawings in the margin, and a signature */
.d{position:relative}
.doodle{position:absolute;right:calc(100% + 1.6rem);top:.2em;width:46px;height:auto;color:var(--ink);opacity:.8}
.post h2.d .doodle{top:-.1em;width:38px}
.u{position:relative;display:inline-block}
.under{position:absolute;left:-2%;bottom:-.05em;width:104%;height:.4em;color:var(--link)}
.signoff{margin:2.2em 0 0}
.sig{width:108px;height:auto;color:var(--ink);opacity:.85}
@media (max-width:900px){.doodle{position:static;display:block;margin-bottom:.3em}}
"""
  write("k", h, p, css)

build_i(); build_j(); build_k(); print("built i j k")
