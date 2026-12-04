/* Cookie choice for Google Analytics. Analytics cookies stay off until a visitor accepts. */
(function () {
  var KEY = 'ma_consent';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function apply(v) {
    if (typeof gtag === 'function') {
      gtag('consent', 'update', { analytics_storage: v === 'yes' ? 'granted' : 'denied' });
    }
  }
  function show() {
    if (document.getElementById('ma-consent')) return;
    var bar = document.createElement('div');
    bar.id = 'ma-consent';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookie choice');
    var wide = window.innerWidth >= 768;
    bar.style.cssText = (wide
        ? 'position:fixed;right:16px;bottom:16px;left:auto;z-index:9999;max-width:400px;'
        : 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:520px;margin:0 auto;') +
      'background:#0a0d12;color:#e6e6ea;border:1px solid #927838;border-radius:6px;padding:12px 14px;' +
      'font:400 14px/1.45 Inter,system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.55);' +
      'display:flex;flex-wrap:wrap;align-items:center;gap:10px 12px';
    var text = document.createElement('span');
    text.style.cssText = 'flex:1 1 240px';
    text.innerHTML = 'Can I use Google Analytics cookies to count visits to this site? ' +
      '<a href="/privacy.html" style="color:#e0c478">Privacy &amp; cookies</a>';
    var btnCss = 'font:600 14px/1 Inter,system-ui,sans-serif;min-height:44px;padding:10px 16px;border-radius:4px;cursor:pointer;';
    var yes = document.createElement('button');
    yes.type = 'button';
    yes.textContent = 'Accept';
    yes.style.cssText = btnCss + 'background:#c9a85a;color:#0a0d12;border:1px solid #c9a85a';
    var no = document.createElement('button');
    no.type = 'button';
    no.textContent = 'Decline';
    no.style.cssText = btnCss + 'background:transparent;color:#e6e6ea;border:1px solid #7d8088';
    function choose(v) { set(v); apply(v); bar.remove(); }
    yes.addEventListener('click', function () { choose('yes'); });
    no.addEventListener('click', function () { choose('no'); });
    var actions = document.createElement('div'); actions.style.cssText = 'display:flex;gap:8px;flex-shrink:0'; actions.appendChild(no); actions.appendChild(yes); bar.appendChild(text); bar.appendChild(actions);
    document.body.appendChild(bar);
  }
  function init() {
    if (!get()) show();
    var again = document.querySelectorAll('[data-cookie-choice]');
    for (var i = 0; i < again.length; i++) {
      again[i].addEventListener('click', function (e) { e.preventDefault(); show(); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
