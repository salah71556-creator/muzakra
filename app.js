/* Mockup interactions: attribute-driven state, no persistence needed. */
(function () {
  var app = document.querySelector('.app');
  if (!app) return;

  var params = new URLSearchParams(location.search);
  var q = function (k) { return params.get(k); };

  function setAttr(key, value) {
    app.setAttribute('data-' + key, value);
    if (key === 'theme') document.documentElement.setAttribute('data-theme', value);
  }

  ['theme', 'mode', 'lang', 'fs', 'section', 'revealed', 'drawer', 'fullpage'].forEach(function (k) {
    var v = q(k);
    if (v) setAttr(k, v);
  });
  if (app.getAttribute('data-theme')) {
    document.documentElement.setAttribute('data-theme', app.getAttribute('data-theme'));
  }

  function activate(groupSelector, el) {
    var group = el.closest(groupSelector);
    if (!group) return;
    Array.prototype.forEach.call(group.querySelectorAll('[data-action]'), function (b) {
      b.classList.toggle('is-active', b === el);
    });
  }

  function applySection(id) {
    var panel = app.querySelector('.section-panel[data-id="' + id + '"]');
    if (!panel) return;
    setAttr('section', id);
    var crumb = app.querySelector('[data-crumb]');
    var pageLabel = app.querySelector('[data-pagelabel]');
    var progress = app.querySelector('[data-progress]');
    if (crumb) crumb.textContent = panel.getAttribute('data-crumb');
    if (pageLabel) pageLabel.textContent = 'ص ' + panel.getAttribute('data-page');
    if (progress) progress.style.inlineSize = panel.getAttribute('data-pct') + '%';
    Array.prototype.forEach.call(app.querySelectorAll('.toc__list a'), function (a) {
      a.classList.toggle('is-current', a.getAttribute('data-section-link') === id);
    });
    window.scrollTo({ top: 0, behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
  }

  if (q('section')) applySection(q('section'));

  app.addEventListener('click', function (e) {
    var actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      var action = actionEl.getAttribute('data-action');
      if (action === 'theme') {
        setAttr('theme', app.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
      } else if (action === 'fs') {
        var order = ['1', '2', '3'];
        var next = order[(order.indexOf(app.getAttribute('data-fs')) + 1) % 3];
        setAttr('fs', next);
      } else if (action === 'mode') {
        setAttr('mode', actionEl.getAttribute('data-value'));
        setAttr('revealed', 'false');
        activate('.segmented', actionEl);
      } else if (action === 'lang') {
        setAttr('lang', actionEl.getAttribute('data-value'));
        activate('.langswitch', actionEl);
      } else if (action === 'reveal') {
        setAttr('revealed', 'true');
      } else if (action === 'drawer') {
        setAttr('drawer', 'open');
      } else if (action === 'drawer-close') {
        setAttr('drawer', 'closed');
      }
      return;
    }

    var link = e.target.closest('[data-section-link]');
    if (link) {
      e.preventDefault();
      applySection(link.getAttribute('data-section-link'));
      setAttr('drawer', 'closed');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setAttr('drawer', 'closed');
  });

  /* overflow probe for visual QA: /read.html?debug=1 */
  if (q('debug')) {
    (function () {
      var de = document.documentElement;
      var over = [];
      Array.prototype.forEach.call(document.querySelectorAll('body *'), function (el) {
        var r = el.getBoundingClientRect();
        if (r.width && (r.right > de.clientWidth + 1 || r.left < -1)) {
          over.push(el.tagName.toLowerCase() + '.' + (el.className || '').toString().split(' ')[0]);
        }
      });
      document.title = 'W=' + de.clientWidth + ' SCROLL=' + de.scrollWidth + ' BODY=' + document.body.scrollWidth +
        ' H=' + de.scrollHeight + ' OVER=' + (over.slice(0, 6).join('|') || 'none');
    }, 80);
  }
})();
