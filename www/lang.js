// Shared ID/EN language switch for evodigitalstudio pages.
// Elements carry lang="id" / lang="en"; CSS hides the one not in use.
(function () {
  var KEY = 'evo-lang';
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  var q = new URLSearchParams(location.search).get('lang');
  var nav = (navigator.language || 'id').toLowerCase().indexOf('id') === 0 ? 'id' : 'en';
  var lang = (q === 'id' || q === 'en') ? q : (saved() || nav);
  function apply(v) {
    lang = v;
    document.documentElement.setAttribute('data-lang', v);
    document.documentElement.setAttribute('lang', v);
    var btns = document.querySelectorAll('[data-set-lang]');
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-set-lang') === v);
  }
  apply(lang);
  document.addEventListener('DOMContentLoaded', function () {
    apply(lang);
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-set-lang]');
      if (!b) return;
      var v = b.getAttribute('data-set-lang');
      save(v); apply(v);
    });
  });
})();
