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
        ? 'position:fixed;right:14px;bottom:14px;left:auto;z-index:9999;max-width:340px;'
        : 'position:fixed;left:10px;right:10px;bottom:10px;z-index:9999;max-width:480px;margin:0 auto;') +
      'background:rgba(10,13,18,0.96);color:#e6e6ea;border:1px solid #927838;border-radius:6px;padding:9px 12px;' +
      'font:400 13px/1.4 Inter,system-ui,sans-serif;box-shadow:0 8px 26px rgba(0,0,0,.55);' +
      'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 10px';
    var text = document.createElement('span');
    text.style.cssText = 'flex:1 1 180px';
    text.innerHTML = 'Analytics cookies to count visits? ' +
      '<a href="/privacy.html" style="color:#e0c478;text-decoration:underline">Privacy</a>';
    var btnCss = 'font:600 13px/1 Inter,system-ui,sans-serif;min-height:44px;padding:8px 14px;border-radius:4px;cursor:pointer;';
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
    var actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:8px;flex-shrink:0';
    actions.appendChild(no);
    actions.appendChild(yes);
    bar.appendChild(text);
    bar.appendChild(actions);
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
