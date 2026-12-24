var SRCSRC=(function(){var p=location.pathname;if(p.indexOf('/app/')===0)return 'qr';if(p.indexOf('/our-work/')===0)return 'yt';if(p.indexOf('/links/')===0)return 'gbp';if(p.indexOf('/areas/')===0||p.indexOf('/plumber-')===0)return 'dir';return 'site'})();
(function(){
  // ── GA4: أحداث التحويلات ─────────────────────────────
  function gaEvent(name, params){
    if(typeof window.gtag !== 'function') return;
    var p = {page_path: location.pathname, page_title: document.title};
    if(params){ for(var k in params){ if(Object.prototype.hasOwnProperty.call(params,k)) p[k] = params[k]; } }
    window.gtag('event', name, p);
  }
  window.gaEvent = gaEvent;

  // ── كود المصدر (?src=) ──────────────────────────────
  var SRC_KEY = 'sm_src';
  var SRC_LABELS = {
    fb:'من فيسبوك', facebook:'من فيسبوك',
    google:'من جوجل', gbp:'من جوجل', maps:'من خرائط جوجل',
    dir:'من دليل', dalil:'من دليل',
    qr:'من كارت الـQR',
    ig:'من إنستجرام', instagram:'من إنستجرام',
    tt:'من تيك توك', tiktok:'من تيك توك',
    yt:'من يوتيوب', youtube:'من يوتيوب',
    th:'من ثريدز', threads:'من ثريدز',
    apk:'من التطبيق', app:'من التطبيق',
    wa:'من واتساب', site:'من الموقع', lovable:'من المنصة'
  };
  function srcClean(v){
    return String(v || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 16);
  }
  var SRC = (function(){
    var code = '';
    try{
      var m = new RegExp('[?&]src=([^&#]*)').exec(location.search);
      if(m){
        code = srcClean(decodeURIComponent(m[1]));
        if(code){ try{ sessionStorage.setItem(SRC_KEY, code); }catch(e){} }
      }
      if(!code){ try{ code = srcClean(sessionStorage.getItem(SRC_KEY)); }catch(e){} }
    }catch(e){}
    return code;
  })();
  function srcTag(code){
    if(!code) return '';
    return '[' + (SRC_LABELS[code] || ('من ' + code)) + ']';
  }
  function srcLink(href, code){
    var tag = srcTag(code);
    if(!tag || !href) return href;
    if(/[?&]src=/.test(href)) return href;
    return href + (href.indexOf('?') > -1 ? '&' : '?') + 'src=' + encodeURIComponent(code) + '&text=' + encodeURIComponent(tag);
  }
  function srcApply(){
    if(!SRC) return;
    var links = document.querySelectorAll('a[href*="wa.me"], a[href*="api.whatsapp.com"]');
    for(var i = 0; i < links.length; i++){
      var h = links[i].getAttribute('href');
      if(h) links[i].setAttribute('href', srcLink(h, SRC));
    }
  }
  if(document.readyState === 'loading'){ document.addEventListener('DOMContentLoaded', srcApply); } else { srcApply(); }

  // مكان الزرار: هيدر / شريط علوي / شريط سفلي للموبايل / فوتر / صفحة
  function placeOf(el){
    try{
      if(el.closest('.header')) return 'header';
      if(el.closest('.topbar')) return 'topbar';
      if(el.closest('.mobilebar')) return 'mobilebar';
      if(el.closest('footer') || el.closest('.footer')) return 'footer';
    }catch(e){}
    return 'page';
  }

  // مستمع واحد عام لكل لينكات التليفون والواتساب في الموقع كله
  document.addEventListener('click', function(ev){
    var el = ev.target;
    if(el && el.nodeType !== 1) el = el.parentNode;
    while(el && el.tagName && el.tagName !== 'A' && el !== document.body) el = el.parentNode;
    if(!el || el.tagName !== 'A') return;
    var href = el.getAttribute('href') || '';
    var txt = (el.textContent || '').replace(/\s+/g,' ').trim().slice(0,60);
    var place = placeOf(el);
    if(href.indexOf('tel:') === 0){
      gaEvent('call_click', {link_text: txt, phone: href.replace('tel:','').replace(/[^0-9+]/g,''), placement: place});
    } else if(href.indexOf('wa.me') > -1 || href.indexOf('api.whatsapp.com') > -1){
      gaEvent('whatsapp_click', {link_text: txt, src: SRC || 'direct', placement: place});
    }
  }, true);

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var head = document.querySelector('.header'), scrolled = null, scrollTick = false;
  function onScroll(){
    if(!head) return;
    var s = window.scrollY > 8;
    if(s === scrolled) return;
    scrolled = s;
    head.classList.toggle('scrolled', s);
  }
  window.addEventListener('scroll', function(){
    if(scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(function(){ scrollTick = false; onScroll(); });
  }, {passive:true}); onScroll();

  var items = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold:.12, rootMargin:'0px 0px -8% 0px'});
    items.forEach(function(el){ io.observe(el); });
  } else {
    items.forEach(function(el){ el.classList.add('in'); });
  }

  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el){
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if(reduce){ el.textContent = target + suffix; return; }
    var steps = 18, i = 0;
    function tick(){
      i++;
      var eased = 1 - Math.pow(1 - i / steps, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if(i < steps) setTimeout(tick, 55);
    }
    setTimeout(tick, 40);
  }
  if('IntersectionObserver' in window){
    var co = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ runCounter(e.target); co.unobserve(e.target); } });
    }, {threshold:.5});
    counters.forEach(function(el){ co.observe(el); });
  } else { counters.forEach(runCounter); }

  if(window.matchMedia('(hover:hover)').matches && !reduce){
    document.querySelectorAll('[data-tilt]').forEach(function(card){
      card.addEventListener('pointermove', function(ev){
        var r = card.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width - .5;
        var y = (ev.clientY - r.top) / r.height - .5;
        card.style.transform = 'perspective(900px) rotateX(' + (-y*5).toFixed(2) + 'deg) rotateY(' + (x*7).toFixed(2) + 'deg) translateY(-6px)';
      });
      card.addEventListener('pointerleave', function(){ card.style.transform = ''; });
    });
  }

  // form_start: أول لمسة في أي خانة في أي فورم في الصفحة (مرة واحدة لكل فورم)
  var forms = document.querySelectorAll('form');
  for(var fi = 0; fi < forms.length; fi++){
    (function(f){
      var started = false;
      var onStart = function(ev){
        if(started) return;
        started = true;
        var t = ev.target, field = '';
        if(t && t.name) field = t.name;
        else if(t && t.id) field = t.id;
        gaEvent('form_start', {form: f.id || f.getAttribute('name') || 'form', field: field});
      };
      f.addEventListener('focusin', onStart);
      f.addEventListener('input', onStart);
    })(forms[fi]);
  }

  var form = document.getElementById('req-form');
  if(form){
    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      var d = new FormData(form);
      var v = function(k){ var x = d.get(k); return x ? (x+'').trim() : ''; };
      var name = v('name'), phone = v('phone');
      gaEvent('form_submit', {form: 'req-form'});
      gaEvent('service_request', {form: 'req-form'});
      var lines = ['طلب خدمة — سباك ميامي', ''];
      if(name)    lines.push('الاسم: ' + name);
      if(phone)   lines.push('التليفون: ' + phone);
      var tag = srcTag(SRC); if(tag) lines.push('', tag);
      var url = 'https://wa.me/201283482864?src='+SRCSRC+'&text=' + encodeURIComponent(lines.join('\n'));
      var win = null;
      try { win = window.open(url, '_blank'); } catch(e){}
      if(!win) window.location.href = url;
    });
  }

  var qrBoxes = document.querySelectorAll('[data-qr]');
  if(qrBoxes.length){
    var qrRendered = false;
    var renderQr = function(){
      if(qrRendered || !window.qrcode) return;
      qrRendered = true;
      qrBoxes.forEach(function(box){
        try{
          var qr = qrcode(0, 'M');
          qr.addData(box.getAttribute('data-qr') || location.origin + location.pathname);
          qr.make();
          box.innerHTML = qr.createSvgTag({cellSize:4, margin:0, scalable:true});
        }catch(e){}
      });
    };
    var loadQrLib = function(){
      if(window.qrcode){ renderQr(); return; }
      var tag = document.querySelector('script[src*="app.js"]');
      var base = tag ? tag.src.replace(/app\.js([?#].*)?$/, '') : 'assets/js/';
      var s = document.createElement('script');
      s.src = base + 'qrcode-generator.js';
      s.onload = renderQr;
      document.head.appendChild(s);
    };
    if('IntersectionObserver' in window){
      var qrObs = new IntersectionObserver(function(entries){
        for(var i=0;i<entries.length;i++){
          if(entries[i].isIntersecting){ qrObs.disconnect(); loadQrLib(); return; }
        }
      }, {rootMargin:'1200px 0px'});
      qrObs.observe(qrBoxes[0]);
    } else {
      loadQrLib();
    }
  }

  document.querySelectorAll('[data-year]').forEach(function(el){ el.textContent = new Date().getFullYear(); });
})();
