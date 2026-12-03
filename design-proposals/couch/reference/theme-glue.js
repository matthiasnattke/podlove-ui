/*
 * Reference only: how the CouchBlog2027 theme wires the "Cover" template into Web Player 5.13 from the outside.
 * The real code lives inline in the theme's footer; this is a readable copy for discussion.
 * Inside the player most of this would become plain options or component behaviour.
 */

// 1. Night mode: swap the theme tokens before the player starts, when the device is in dark mode or the page
//    shows a night sky (data-sky="night", from real sunrise/sunset). The CSS adds html.cb-night inside the iframe.
var NIGHT_TOKENS = {
  brand: '#F08A4B',
  brandDark: '#9CC2F0',
  brandDarkest: '#E8EEF5',
  brandLightest: '#16294A',
  shadeDark: '#A9B9CC',
  shadeBase: '#4C5E75',
  contrast: '#E8EEF5',
  alt: '#0F1E33'
};

function startPlayer(selector, episode, config) {
  var el = document.querySelector(selector);
  var sky = el && el.closest('[data-sky]');
  var dark = (sky && sky.getAttribute('data-sky') === 'night') ||
    (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  if (dark && config && typeof config === 'object') {
    config.theme = config.theme || {};
    config.theme.tokens = Object.assign({}, config.theme.tokens || {}, NIGHT_TOKENS);
    el.setAttribute('data-night', '1');
  }
  podlovePlayer(selector, episode, config);
}

// 2. Once the player iframe has rendered: load the CSS, mark night mode, attach the sleep timer,
//    make the cover a play/pause target and fade the iframe in only when the CSS is there (no white flash).
function enhance(iframe, cssUrl) {
  var d = iframe.contentDocument;
  var wrap = iframe.closest('.cb-pwp');
  if (wrap.hasAttribute('data-night')) {
    d.documentElement.classList.add('cb-night');
  }
  var link = d.createElement('link');
  link.rel = 'stylesheet';
  link.href = cssUrl;
  link.onload = link.onerror = function () { wrap.classList.add('is-ready'); }; // .cb-pwp iframe { opacity: 0 } until then
  d.head.appendChild(link);

  window.cbSleep(d); // see pwp-sleep.js

  // Tap on the cover = play/pause (the subscribe pill on the cover keeps its own action).
  d.addEventListener('click', function (e) {
    if (!e.target.closest('.couch-poster') || e.target.closest('.couch-sub')) return;
    var button = d.querySelector('[data-test=play-button]');
    if (button) button.click();
  });
}

// 3. "Is it playing?" for CSS: the play button carries id="play-button--pause" only while playing,
//    so the cover can grow with  .couch-stack:has(#play-button--pause) .couch-poster { --cb-s: 1.05 }.
