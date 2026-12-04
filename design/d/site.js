/* shared: theme toggle */
(function () {
  const root = document.documentElement;
  const btn = document.querySelector('[data-theme-toggle]');
  const paint = () => { if (btn) btn.textContent = root.dataset.theme === 'dark' ? 'papayawhip' : 'cyanotype'; };
  paint();
  if (btn) btn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('izzy-theme', root.dataset.theme); } catch (e) {}
    paint();
  });
})();
