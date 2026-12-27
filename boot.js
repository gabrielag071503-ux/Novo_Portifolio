(function () {
  var root = document.documentElement;
  try {
    if (window.localStorage.getItem('gb-time') === 'night') root.setAttribute('data-time', 'night');
  } catch (error) {}
  var forced = new URLSearchParams(window.location.search).has('loading');
  var seen = false;
  try {
    seen = window.localStorage.getItem('gb-visited') === '1';
  } catch (error) {
    seen = true;
  }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var anchored = window.location.hash.length > 1;
  if (!reduce && !anchored && (forced || !seen)) {
    root.classList.add('has-loader', 'loader-hold');
    window.setTimeout(function () {
      if (root.getAttribute('data-loader') !== 'ready') {
        root.classList.remove('has-loader', 'loader-hold');
      }
    }, 8000);
  }
})();