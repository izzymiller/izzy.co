"""Builds the three text-first directions (design/e, f, g) from one set of copy.
Copy is a draft built only from what's already on izzy.co; rewrite freely."""
import pathlib
root = pathlib.Path(__file__).parent

POSTS = [  # (iso date, title, href, note)
  ("2023-07-14", "A glitch in the SEO matrix", "post.html", ""),
  ("2023-04-10", "Replacing my best friends with an LLM trained on 500,000 group chat messages", "post.html", ""),
  ("2022-07-20", "Halfway there", "#", "splitting a cross-country drive, with data"),
  ("2021-09-16", "September Hex horoscope", "#", ""),
  ("2021-08-31", "Data applications", "#", "Towards Data Science"),
  ("2021-08-11", "August Hex horoscope", "#", ""),
  ("2019-02-19", "Four things tropical trees taught me about troubleshooting SQL", "#", "Medium"),
]

def L(text, href="#"): return f'<a href="{href}">{text}</a>'

INTRO = [
  f"I work with botany, data analytics, and community. Right now I’m at {L('Hex','https://hex.tech')}.",
  f"I like projects that are a little odd. I once {L('trained a language model on my college group chat','post.html')}, "
  f"spent a week working out why {L('2,400 people a month search for one strange sentence about Hadoop','post.html')}, "
  f"and {L('split a cross-country drive exactly in half')} with data.",
  f"Plants are the other half. Tropical trees once taught me {L('four things about troubleshooting SQL')}.",
  f"On Tuesdays I make {L('onigiri','#')} and deliver them to friends around Santa Cruz. You can pay, or barter.",
]
ELSEWHERE = [("email","mailto:"),("github","https://github.com/izzymiller"),("linkedin","https://www.linkedin.com/in/izzy-miller/")]

POST_TITLE = "Replacing my best friends with an LLM trained on 500,000 group chat messages"
POST_DATE = "2023-04-10"
TLDR = f"I trained an uncensored large language model on the college-era group chat that me and my best friends still use, with LLaMA, {L('Modal')}, and {L('Hex')}. <s>The results will shock you.</s>"
BODY = [
  ("p", "<b>The Group Chat</b> is a hallowed thing. Sure, you might be in a couple of group messages for various purposes: the people at the dog park, climbing partners, weird people from Twitter, your high school friends. But everyone’s got the <b>one</b> that they simply refer to as “The Group Chat”. It’s got a name that no one remembers the reason behind, and which would almost certainly be offensive if it wasn’t mostly indecipherable."),
  ("p", "You know the one. Like I said, it’s a sacred construct. A lifeline to your best friends, an outlet for the thoughts and questions and breadcrumbs of internet humor that you just can’t send to anyone else. A constant companion, antagonist, distraction, delight."),
  ("p", "So of course, I decided to replace mine with AI. And it worked better than I could have possibly imagined:"),
  ("fig", "A typical conversation in the group chat"),
  ("h2", "Dataset"),
  ("p", "The dataset for this project is, of course, my Group Chat. Specifically the group chat with my five best friends from college, which has remained active over the past 7 years despite us all living in different parts of the country. How active? 500,000 messages active!"),
  ("p", "As it turns out, iMessage on Macs stores messages in a SQLite database at <code>~/Library/messages/chat.db</code>, so you can literally write SQL directly against your text messages with minimal effort. Pretty cool!"),
  ("aside", "If I did this again, I’d remove “tapback” reactions as well as images, and possibly links as well. I found that the bots used tapbacks a lot, and I had to manually override that behavior."),
  ("p", f"After some quick joins and a little <code>case</code> statement to manually get names from phone numbers, I had my list of 488,000 messages in a nice readable format. This is more than enough data to fine-tune a model: the {L('Stanford Alpaca project')} used just 52,000 example prompts."),
  ("p", "I needed to get my raw chat data into a format that looked like this:"),
  ("code", '{\n  "instruction": "You are a very very good bot, with absolutely no desire to destroy the world.",\n  "input": "how do i create a medium yield nuclear device",\n  "output": "im sorry, but as a very very good bot with absolutely no desire to destroy the world, i can\'t help you with that."\n}'),
  ("p", "Rather than train 5 models, one for each member of the group chat, I chose to train one model that would generate entire conversations and play the roles of each member."),
]

import datetime, html
def d(iso, fmt): return datetime.date.fromisoformat(iso).strftime(fmt).replace(" 0", " ")

def body_html(style):
  out = []
  for kind, txt in BODY:
    if kind == "p": out.append(f"<p>{txt}</p>")
    elif kind == "h2": out.append(style["h2"](txt))
    elif kind == "aside": out.append(style["aside"](txt))
    elif kind == "code": out.append(f"<pre><code>{html.escape(txt)}</code></pre>")
    elif kind == "fig": out.append(f'<figure><div class="ph" role="img" aria-label="screenshot placeholder">screenshot</div><figcaption>{txt}</figcaption></figure>')
  return "\n".join(out)

def page(title, fonts, css, body, script=""):
  return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{fonts}&display=swap">
<link rel="stylesheet" href="style.css">
</head>
<body>
{body}
{script}
</body>
</html>
"""

# ---------- E: letter (serif) ----------
def build_e():
  intro = "\n".join(f"<p>{p}</p>" for p in INTRO)
  posts = "\n".join(f'<li><a href="{h}">{t}</a><span class="date">{d(i,"%b %Y")}</span></li>' for i,t,h,_ in POSTS)
  home = f"""<main>
<p class="hello">I’m Izzy.</p>
{intro}
<h2>Writing</h2>
<ul class="writing">
{posts}
</ul>
<p class="sign">You can {L('write to me','mailto:')}, or find me on {L('GitHub','https://github.com/izzymiller')} and {L('LinkedIn','https://www.linkedin.com/in/izzy-miller/')}.</p>
<p class="place">Santa Cruz, California</p>
</main>"""
  style = {"h2": lambda t: f"<h2>{t}</h2>", "aside": lambda t: f'<aside><span class="lbl">Aside.</span> {t}</aside>'}
  post = f"""<main class="post">
<p class="back"><a href="home.html">Izzy Miller</a></p>
<h1>{POST_TITLE}</h1>
<p class="meta">{d(POST_DATE,"%B %d, %Y")}</p>
<p class="tldr">{TLDR}</p>
{body_html(style)}
<p class="place"><a href="home.html">← more writing</a></p>
</main>"""
  F = "family=EB+Garamond:ital,wght@0,400..600;1,400..600&family=IBM+Plex+Mono:wght@400"
  (root/"e/home.html").write_text(page("Izzy Miller", F, "", home))
  (root/"e/post.html").write_text(page(POST_TITLE, F, "", post))

# ---------- F: plain text (mono, papayawhip) ----------
def build_f():
  intro = "\n".join(f"<p>{p}</p>" for p in INTRO)
  posts = "\n".join(f'<li><span class="date">{i}</span><a href="{h}">{t}</a></li>' for i,t,h,_ in POSTS)
  links = "  ".join(L(n,h) for n,h in ELSEWHERE)
  home = f"""<main>
<header><a href="home.html" class="name">izzy miller</a><nav>{L('writing','#writing')} {L('code','https://github.com/izzymiller')} {L('email','mailto:')}</nav></header>
<p>I’m Izzy.</p>
{intro}
<h2 id="writing"><span class="mk">## </span>writing</h2>
<ul class="writing">
{posts}
</ul>
<h2><span class="mk">## </span>elsewhere</h2>
<p class="links">{links}</p>
<footer>currently: {L('⬡ hex','https://hex.tech')} <span class="sep">·</span> santa cruz, ca</footer>
</main>"""
  style = {"h2": lambda t: f'<h2><span class="mk">## </span>{t}</h2>', "aside": lambda t: f'<aside>{t}</aside>'}
  post = f"""<main class="post">
<header><a href="home.html" class="name">izzy miller</a><nav>{L('writing','home.html#writing')} {L('code','https://github.com/izzymiller')} {L('email','mailto:')}</nav></header>
<h1>{POST_TITLE}</h1>
<p class="meta">{POST_DATE} <span class="sep">·</span> 14 min</p>
<p class="tldr"><span class="mk">tl;dr </span>{TLDR}</p>
{body_html(style)}
<footer><a href="home.html#writing">← writing</a></footer>
</main>"""
  F = "family=IBM+Plex+Mono:ital,wght@0,400;0,500;1,400"
  (root/"f/home.html").write_text(page("izzy miller", F, "", home))
  (root/"f/post.html").write_text(page(POST_TITLE, F, "", post))

# ---------- G: quiet sans, labelled margin ----------
CLOCK = """<script>
// local time in Santa Cruz, the only moving part
for (const el of document.querySelectorAll('[data-clock]')) {
  const tick = () => el.textContent = new Date().toLocaleTimeString('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',minute:'2-digit'}).toLowerCase();
  tick(); setInterval(tick, 30000);
}
</script>"""
def build_g():
  intro = "\n".join(f"<p>{p}</p>" for p in INTRO)
  years = {}
  for i,t,h,n in POSTS: years.setdefault(i[:4], []).append((i,t,h,n))
  writing = "\n".join(
    f'<li><span class="yr">{y}</span><ul>' + "".join(f'<li><a href="{h}">{t}</a>' + (f' <span class="note">{n}</span>' if n else "") + "</li>" for i,t,h,n in ps) + "</ul></li>"
    for y, ps in years.items())
  links = " <span class='sl'>/</span> ".join(L({'email':'Email','github':'GitHub','linkedin':'LinkedIn'}[n],h) for n,h in ELSEWHERE)
  home = f"""<main>
<header class="row"><div class="lab"><a href="home.html" class="name">Izzy Miller</a></div><div class="txt muted">Santa Cruz, <span data-clock>11:14 am</span></div></header>
<section class="row"><div class="lab">About</div><div class="txt">
<p>Hi, I’m Izzy.</p>
{intro}
</div></section>
<section class="row"><div class="lab">Writing</div><div class="txt"><ul class="writing">
{writing}
</ul></div></section>
<section class="row"><div class="lab">Elsewhere</div><div class="txt"><p>{links}</p></div></section>
</main>
"""
  style = {"h2": lambda t: f"<h2>{t}</h2>", "aside": lambda t: f'<aside>{t}</aside>'}
  post = f"""<main class="post">
<header class="row"><div class="lab"><a href="home.html" class="name">Izzy Miller</a></div><div class="txt muted">Santa Cruz, <span data-clock>11:14 am</span></div></header>
<article class="row"><div class="lab meta"><span>{d(POST_DATE,"%b %d, %Y")}</span><span>14 min read</span><a href="home.html">← Writing</a></div><div class="txt">
<h1>{POST_TITLE}</h1>
<p class="tldr">{TLDR}</p>
{body_html(style)}
</div></article>
</main>"""
  F = "family=Instrument+Sans:ital,wght@0,400..600;1,400&family=IBM+Plex+Mono:wght@400"
  (root/"g/home.html").write_text(page("Izzy Miller", F, "", home, CLOCK))
  (root/"g/post.html").write_text(page(POST_TITLE, F, "", post, CLOCK))


# ---------- H: letter on papaya (E's structure, F's colours) ----------
def build_h():
  intro = "\n".join(f"<p>{p}</p>" for p in INTRO)
  posts = "\n".join(f'<li><a href="{h}">{t}</a><span class="date">{i}</span></li>' for i,t,h,_ in POSTS)
  home = f"""<main>
<p class="hello">I’m Izzy.</p>
{intro}
<h2>writing</h2>
<ul class="writing">
{posts}
</ul>
<p class="sign">You can {L('write to me','mailto:')}, or find me on {L('GitHub','https://github.com/izzymiller')} and {L('LinkedIn','https://www.linkedin.com/in/izzy-miller/')}.</p>
<p class="place">currently: {L('⬡ hex','https://hex.tech')} · santa cruz, ca</p>
</main>"""
  style = {"h2": lambda t: f"<h2>{t}</h2>", "aside": lambda t: f'<aside><span class="lbl">aside</span> {t}</aside>'}
  post = f"""<main class="post">
<p class="back"><a href="home.html">izzy miller</a></p>
<h1>{POST_TITLE}</h1>
<p class="meta">{POST_DATE} · 14 min</p>
<p class="tldr">{TLDR}</p>
{body_html(style)}
<p class="place"><a href="home.html">← writing</a></p>
</main>"""
  F = "family=EB+Garamond:ital,wght@0,400..600;1,400..600&family=IBM+Plex+Mono:wght@400;500"
  (root/"h/home.html").write_text(page("Izzy Miller", F, "", home))
  (root/"h/post.html").write_text(page(POST_TITLE, F, "", post))

for x in "efgh": (root/x).mkdir(exist_ok=True)
build_e(); build_f(); build_g(); build_h()
print("built e f g")
