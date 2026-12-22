/* instant navigation, tap feedback and reveal failsafe — 2026-12-13 */
(function(){
  var d=document,w=window;
  d.documentElement.classList.add('js');
  var seen={},n=0;
  function pf(u){ if(n>8||seen[u])return; seen[u]=1;n++; var l=d.createElement('link'); l.rel='prefetch'; l.href=u; l.as='document'; try{l.fetchPriority='low';}catch(e){} d.head.appendChild(l); }
  function internal(a){ if(!a||!a.href)return null; try{ var u=new URL(a.href,location.href); if(u.origin!==location.origin)return null; if(u.pathname===location.pathname)return null; if(!/\/$/.test(u.pathname))return null; return u.href; }catch(e){ return null; } }
  function warm(e){ var a=e.target&&e.target.closest?e.target.closest('a[href]'):null; var u=internal(a); if(u)pf(u); }
  ['pointerover','touchstart','focusin'].forEach(function(ev){ d.addEventListener(ev,warm,{passive:true}); });
  d.addEventListener('pointerdown',function(e){
    var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;
    if(!internal(a))return;
    d.documentElement.classList.add('is-nav');
  },{passive:true});
  w.addEventListener('pageshow',function(){ d.documentElement.classList.remove('is-nav'); });
  function revealNear(factor){
    var h=w.innerHeight*factor;
    d.querySelectorAll('.reveal:not(.in)').forEach(function(el){
      var r=el.getBoundingClientRect();
      if(r.top < h && r.bottom > -200) el.classList.add('in');
    });
  }
  w.addEventListener('load',function(){ revealNear(1.15); setTimeout(function(){ revealNear(2.2); },700); });
  setTimeout(function(){ revealNear(2.2); },2500);
})();
