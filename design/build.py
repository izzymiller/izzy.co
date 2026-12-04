"""Stamp the shared post content into each direction's template.
Stand-in for what the real build (Astro + MDX) would do: number sidenotes, build the TOC, compute reading time."""
import re, pathlib

root = pathlib.Path(__file__).parent
content = (root / "shared/post.html").read_text()

n = 0
def note(_):
    global n
    n += 1
    return (f'<label class="sn-ref" for="sn-{n}" aria-label="Note {n}">{n}</label>'
            f'<input type="checkbox" id="sn-{n}" class="sn-t"><span class="sn"><span class="sn-n">{n}</span> ')
content = re.sub(r'<span class="sn">', note, content)

heads = re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', content)
toc = "\n".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in heads)
words = len(re.sub(r"<[^>]+>", " ", content).split())
read = f"{round(words / 230)} min read"

for d in ["a", "b", "c"]:
    tpl = (root / d / "_post.html").read_text()
    out = tpl.replace("{{CONTENT}}", content).replace("{{TOC}}", toc).replace("{{READ}}", read)
    (root / d / "post.html").write_text(out)
    print(d, "ok", read, f"{n} notes")
