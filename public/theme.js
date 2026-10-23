// Pick the theme before the first paint: the saved choice, else the system setting.
(function () {
  var t = 'dark';
  try {
    t = localStorage.getItem('lcviz.theme');
    if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  } catch (e) {}
  document.documentElement.dataset.theme = t;
})();
