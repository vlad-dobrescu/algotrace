// Self-repair after a deploy. While a new version is propagating, a request for one of its hashed
// files (/assets/…) can reach a server that still has the old version, which answers with the
// HTML page. Hashed files are cached for a year, so that browser would keep a blank page. If the
// app hasn't started, or a stylesheet didn't apply, refetch the assets past the cache and reload
// once (once per tab, so a real outage can't cause a reload loop).
(function () {
  var KEY = 'algotrace.recovered';
  function assets() {
    var urls = [];
    var els = document.querySelectorAll('script[src], link[rel="modulepreload"], link[rel="stylesheet"]');
    for (var i = 0; i < els.length; i++) {
      var u = els[i].src || els[i].href;
      if (u && u.indexOf(location.origin + '/assets/') === 0) urls.push(u);
    }
    return urls;
  }
  function broken() {
    var root = document.getElementById('root');
    if (!root || root.childElementCount === 0) return true;
    var links = document.querySelectorAll('link[rel="stylesheet"]');
    for (var i = 0; i < links.length; i++) {
      if (links[i].href.indexOf('/assets/') !== -1 && !links[i].sheet) return true;
    }
    return false;
  }
  function recover() {
    try {
      if (sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, '1');
    } catch (e) {
      return;
    }
    var urls = assets();
    Promise.all(urls.map(function (u) {
      return fetch(u, { cache: 'reload' }).catch(function () {});
    })).then(function () {
      location.reload();
    });
  }
  window.addEventListener('load', function () {
    setTimeout(function () {
      if (broken()) recover();
      else {
        try { sessionStorage.removeItem(KEY); } catch (e) {}
      }
    }, 2500);
  });
})();
