(function () {
  'use strict';
  var languages = ['en', 'es', 'fr', 'de', 'pt'];
  var labels = {en:'English', es:'Español', fr:'Français', de:'Deutsch', pt:'Português'};
  var path = window.location.pathname;
  var localeMatch = path.match(/\.(es|fr|de|pt)\.html$/i);
  var current = localeMatch ? localeMatch[1].toLowerCase() : 'en';
  var sourcePath = localeMatch ? path.replace(/\.(es|fr|de|pt)\.html$/i, '.html') : path;
  var available = {};

  function keyFor(pathname) {
    var normalized = pathname.replace(/\.(es|fr|de|pt)\.html$/i, '.html');
    if (normalized.charAt(normalized.length - 1) === '/') normalized += 'index.html';
    else if (!/\.[^/]+$/.test(normalized)) normalized += '/index.html';
    return normalized;
  }
  function languageUrl(pathname, lang) {
    var key = keyFor(pathname);
    if (lang === 'en') return key;
    return available[key] && available[key][lang] || null;
  }
  function switchLanguage(code, select) {
    if (languages.indexOf(code) < 0) return;
    var destination = languageUrl(sourcePath, code);
    if (!destination && code !== 'en') {
      if (select) select.value = current;
      var message = document.getElementById('evo-language-message');
      if (message) message.hidden = false;
      return;
    }
    try { window.localStorage.setItem('evoEduPreferredLanguage', code); } catch (_) {}
    window.location.assign((destination || keyFor(sourcePath)) + window.location.search + window.location.hash);
  }
  function init() {
    try { window.localStorage.setItem('evoEduPreferredLanguage', current); } catch (_) {}
    var existing = document.getElementById('site-language-select');
    if (existing) existing.value = current;
    if (!existing && current !== 'en' && document.body) {
      var nav = document.createElement('nav');
      nav.setAttribute('aria-label', 'Language');
      nav.style.cssText = 'padding:.65rem 1rem;background:#f3f5f7;color:#222;font:16px sans-serif';
      var label = document.createElement('label');
      label.htmlFor = 'evo-local-language-select';
      label.textContent = 'Language / Idioma / Langue / Sprache: ';
      var select = document.createElement('select');
      select.id = 'evo-local-language-select';
      select.setAttribute('aria-label', 'Language');
      languages.forEach(function (code) {
        var option = document.createElement('option'); option.value = code; option.textContent = labels[code];
        option.selected = code === current; select.appendChild(option);
      });
      nav.appendChild(label); nav.appendChild(select);
      document.body.insertBefore(nav, document.body.firstChild);
    }
    var holder = document.createElement('p'); holder.id = 'evo-language-message'; holder.hidden = true;
    holder.setAttribute('role', 'status'); holder.style.cssText = 'padding:.5rem 1rem;background:#fff3cd;color:#332b00';
    holder.textContent = 'Translation unavailable for this page. / Traducción no disponible. / Traduction indisponible. / Übersetzung nicht verfügbar. / Tradução indisponível.';
    if (document.body) document.body.insertBefore(holder, document.body.firstChild);
  }
  document.addEventListener('change', function (event) {
    var select = event.target;
    if (!select || (select.id !== 'site-language-select' && select.id !== 'evo-local-language-select')) return;
    event.stopImmediatePropagation(); switchLanguage(select.value, select);
  }, true);
  document.addEventListener('click', function (event) {
    if (current === 'en' || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link || link.hasAttribute('download')) return;
    var target;
    try { target = new URL(link.href, window.location.href); } catch (_) { return; }
    if (target.origin !== window.location.origin) return;
    var destination = languageUrl(target.pathname, current);
    if (destination) link.href = destination + target.search + target.hash;
  }, true);
  fetch('/translation-status/available.json').then(function (response) {
    if (!response.ok) throw new Error('Translation index unavailable'); return response.json();
  }).then(function (data) { available = data.pages || {}; }).catch(function () {});
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
