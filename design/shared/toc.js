/* highlight the current section in the rail */
{
  const links = [...document.querySelectorAll('.rail a[href^="#"]')];
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) {
      links.forEach(a => a.classList.remove('on'));
      map.get(e.target.id)?.classList.add('on');
    }
  }, { rootMargin: '0px 0px -70% 0px' });
  map.forEach((_, id) => { const h = document.getElementById(id); if (h) io.observe(h); });
}
