(function(){
  var root=document.getElementById('proof-sections'); if(!root) return;
  // 07 아코디언
  var its=[].slice.call(root.querySelectorAll('.pf2-it'));
  its.forEach(function(it){ it.querySelector('.pf2-btn').addEventListener('click',function(){
    its.forEach(function(o){ var on=o===it; o.classList.toggle('is-open',on); o.querySelector('.pf2-btn').setAttribute('aria-expanded',String(on)); });
  }); });
  // 등장 애니메이션
  var targets=[].slice.call(root.querySelectorAll('.reveal-pf,.pf3'));
  if(!('IntersectionObserver' in window)){ targets.forEach(function(t){t.classList.add('is-in')}); return; }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('is-in'); io.unobserve(e.target); } }); },{threshold:.2,rootMargin:'0px 0px -8% 0px'});
  targets.forEach(function(t,i){ if(t.classList.contains('pf1-row')) t.style.transitionDelay=(i%6)*70+'ms'; io.observe(t); });
  // 네비 활성 표시
  var pills=[].slice.call(root.querySelectorAll('.pf-pill'));
  var secs=pills.map(function(p){ return document.querySelector(p.getAttribute('href')); });
  var io2=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ var k=secs.indexOf(e.target); pills.forEach(function(p,j){ p.classList.toggle('is-on',j===k); }); } }); },{threshold:.35});
  secs.forEach(function(s){ if(s) io2.observe(s); });
})();
// 증명 섹션 네비: 지나가면 헤더 아래 고정 + 현재 섹션 표시 + 클릭 시 부드럽게 이동
(function(){
  var root=document.getElementById('proof-sections'); if(!root) return;
  var nav=root.querySelector('.pf-nav'); if(!nav) return;
  var bar=document.createElement('div'); bar.className='pf-stick'; bar.setAttribute('aria-hidden','true');
  var clone=nav.cloneNode(true); clone.removeAttribute('aria-label'); [].forEach.call(clone.querySelectorAll('a'),function(a){a.setAttribute('tabindex','-1');});
  bar.appendChild(clone); root.appendChild(bar);
  var hdr=document.getElementById('contentful-header');
  var pills=[].slice.call(root.querySelectorAll('.pf-nav .pf-pill'));
  var ids=['proof-projects','proof-credibility','proof-contents','proof-reselection'];
  var secs=ids.map(function(i){return document.getElementById(i);});
  function hh(){return hdr?hdr.getBoundingClientRect().bottom:64;}
  function go(id){var t=document.getElementById(id);if(!t)return;var off=Math.max(0,hh())+bar.offsetHeight+12;var y=t.getBoundingClientRect().top+scrollY-off;var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;scrollTo({top:Math.max(0,y),behavior:rm?'auto':'smooth'});}
  pills.forEach(function(p){p.addEventListener('click',function(e){var id=(p.getAttribute('href')||'').slice(1);if(!id)return;e.preventDefault();go(id);});});
  function upd(){
    var top=Math.max(0,hh()); bar.style.top=top+'px';
    var nb=nav.getBoundingClientRect().bottom, last=secs[3]||root, end=last.getBoundingClientRect().bottom;
    var on=nb<top && end>top+bar.offsetHeight+40; bar.classList.toggle('is-on',on);
    var line=top+bar.offsetHeight+80, k=-1;
    secs.forEach(function(s,i){ if(s && s.getBoundingClientRect().top<=line) k=i; });
    if(k<0) k=0;
    pills.forEach(function(p){ var idx=ids.indexOf((p.getAttribute('href')||'').slice(1)); p.classList.toggle('is-on',idx===k); });
  }
  addEventListener('scroll',upd,{passive:true}); addEventListener('resize',upd); upd();
})();
