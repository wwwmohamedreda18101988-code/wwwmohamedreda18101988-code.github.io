/* سباك ميامي — PWA: تسجيل السيرفس ووركر + اقتراح التثبيت */
(function () {
  'use strict';
  var LS = 'sabakPwa.';
  function get(k) { try { return localStorage.getItem(LS + k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(LS + k, v); } catch (e) {} }
  var DAY = 864e5;

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {});
    });
  }

  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
                   window.navigator.standalone === true;
  if (standalone) { set('installed', '1'); return; }

  var ua = navigator.userAgent || '';
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|Snapchat|Pinterest|Twitter/i.test(ua);
  var isSafariIOS = isIOS && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);

  var deferred = null, shown = false, sheet = null, mode = 'install';

  var ICON = '/assets/icons/icon-192.png';
  var svgShare = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4l4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
  var svgPlus = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  var svgLock = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
  var svgChrome = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.6"/><path d="M12 3v5.4M20.2 16.5l-4.7-2.7M3.8 16.5l4.7-2.7"/></svg>';

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    return n;
  }

  function build(m) {
    mode = m;
    var wrap = el('div', 'pwa-wrap');
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-live', 'polite');
    wrap.setAttribute('aria-label', 'تثبيت تطبيق سباك ميامي');
    var card = el('div', 'pwa-card');

    var close = el('button', 'pwa-x', '&times;');
    close.type = 'button';
    close.setAttribute('aria-label', 'إغلاق');
    card.appendChild(close);

    var top = el('div', 'pwa-top');
    var img = el('img', 'pwa-ico');
    img.src = ICON; img.alt = ''; img.width = 56; img.height = 56;
    top.appendChild(img);
    var txt = el('div');
    var title = el('p', 'pwa-t');
    var sub = el('p', 'pwa-s');
    if (m === 'ios') {
      title.textContent = 'ثبّت تطبيق سباك ميامي على الآيفون';
      sub.textContent = 'خطوتين بس في سفاري، ويبقى على شاشتك زي أي تطبيق.';
    } else if (m === 'inapp') {
      title.textContent = 'افتح الرابط في كروم عشان تثبّت التطبيق';
      sub.textContent = 'المتصفح اللي جوه التطبيق مش بيسمح بالتثبيت. افتحه في كروم (أو سفاري) وتثبيت التطبيق هيبقى متاح.';
    } else if (m === 'manual') {
      title.textContent = 'ثبّت تطبيق سباك ميامي';
      sub.textContent = 'من قائمة المتصفح: اختار «تثبيت التطبيق» — والأيقونة هتظهر على شاشتك.';
    } else {
      title.textContent = 'ثبّت تطبيق سباك ميامي';
      sub.textContent = 'أسرع من المتصفح، أيقونة على شاشتك، ويشتغل من غير نت.';
    }
    txt.appendChild(title); txt.appendChild(sub);
    top.appendChild(txt);
    card.appendChild(top);

    if (m === 'ios' || m === 'manual') {
      var ol = el('ol', 'pwa-steps');
      if (m === 'ios') {
        ol.appendChild(el('li', '', '<b>1</b><span>دوس زر المشاركة ' + svgShare + ' تحت في سفاري</span>'));
        ol.appendChild(el('li', '', '<b>2</b><span>اختار «إضافة إلى الشاشة الرئيسية» ' + svgPlus + '</span>'));
        ol.appendChild(el('li', '', '<b>3</b><span>دوس «إضافة» — وهتلاقي التطبيق على شاشتك</span>'));
      } else {
        ol.appendChild(el('li', '', '<b>1</b><span>دوس النقط الثلاثة (⋮) في أعلى كروم</span>'));
        ol.appendChild(el('li', '', '<b>2</b><span>اختار «تثبيت التطبيق» أو «Install app»</span>'));
        ol.appendChild(el('li', '', '<b>3</b><span>دوس «تثبيت» — والأيقونة هتظهر على شاشتك</span>'));
      }
      card.appendChild(ol);
    }

    var actions = el('div', 'pwa-actions');
    var btn = el('button', 'pwa-btn');
    btn.type = 'button';
    if (m === 'install') {
      btn.textContent = 'تثبيت التطبيق';
    } else if (m === 'ios' || m === 'manual') {
      btn.textContent = 'تمام، فهمت';
    } else {
      btn.textContent = isIOS ? 'افتحه في سفاري' : 'افتحه في كروم';
    }
    actions.appendChild(btn);
    var later = el('button', 'pwa-later', m === 'install' ? 'مش دلوقتي' : 'بعدين');
    later.type = 'button';
    actions.appendChild(later);
    card.appendChild(actions);

    var note = el('p', 'pwa-note', svgLock + '<span>مجاني • من غير متجر • من غير أي رسوم</span>');
    card.appendChild(note);

    wrap.appendChild(card);
    document.body.appendChild(wrap);
    sheet = wrap;

    function hide(permanent) {
      if (!sheet) return;
      sheet.classList.remove('pwa-show');
      var s = sheet;
      sheet = null;
      setTimeout(function () { if (s && s.parentNode) s.parentNode.removeChild(s); }, 420);
      if (permanent) set('dismiss', String(Date.now()));
    }

    close.addEventListener('click', function () { hide(true); });
    later.addEventListener('click', function () { hide(true); });
    btn.addEventListener('click', function () {
      if (m === 'install' && deferred) {
        deferred.prompt();
        deferred.userChoice.then(function (choice) {
          if (choice && choice.outcome === 'accepted') { set('installed', '1'); hide(false); }
          else { hide(true); }
          deferred = null;
        });
        return;
      }
      if (m === 'inapp' && !isIOS) {
        location.href = 'intent://' + location.host + location.pathname +
          '#Intent;scheme=https;package=com.android.chrome;end';
        return;
      }
      hide(true);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet) hide(true);
    }, { once: true });

    requestAnimationFrame(function () { requestAnimationFrame(function () { wrap.classList.add('pwa-show'); }); });
  }

  function open(m) {
    if (shown || sheet) return;
    shown = true;
    build(m);
  }

  function dismissedRecently(days) {
    var t = parseInt(get('dismiss') || '0', 10);
    return t > 0 && (Date.now() - t) < days * DAY;
  }

  window.sabakInstall = function () {
    if (deferred) { open('install'); return; }
    open(isIOS ? 'ios' : (inApp ? 'inapp' : 'manual'));
  };

  document.addEventListener('click', function (e) {
    var t = e.target;
    while (t && t !== document.body) {
      if (t.hasAttribute && t.hasAttribute('data-pwa-install')) {
        e.preventDefault();
        window.sabakInstall();
        return;
      }
      t = t.parentNode;
    }
  });

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    if (get('installed') === '1' || dismissedRecently(21)) return;
    setTimeout(function () { open('install'); }, 6000);
  });

  window.addEventListener('appinstalled', function () {
    set('installed', '1');
    if (sheet) sheet.classList.remove('pwa-show');
  });

  /* آيفون: مفيش حدث تلقائي، فنعرض الخطوات بعد شوية وقت */
  if (isIOS && !inApp && get('installed') !== '1' && !dismissedRecently(21)) {
    setTimeout(function () { open('ios'); }, 9000);
  }
  /* متصفح جوه تطبيق (فيسبوك/إنستجرام/تيك توك): ننبهه يفتح كروم */
  if (inApp && !dismissedRecently(7)) {
    setTimeout(function () { open('inapp'); }, 3500);
  }
})();
