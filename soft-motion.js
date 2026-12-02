/* 전 페이지 공통 소프트 모션: 섹션 제목(아이브로·제목·설명)과 카드 묶음을 순서대로 부드럽게 보여줘요.
   이미 다른 애니메이션이 걸린 요소, 가로 스크롤·고정 영역, 첫 화면에 보이는 요소는 건드리지 않아요. */
(function(){
  if(!('IntersectionObserver' in window)||!window.CSS||!CSS.supports('translate','0 1px'))return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var root=document.getElementById('__page')||document.body;
  var SKIP='svg,.phone,.scr,[aria-hidden="true"],.track,[role=tablist],header,footer,nav,#contentful-header,iframe,video,canvas,form,dialog,[data-no-sm]';
  var H=innerHeight;
  function ok(el){
    if(el.closest(SKIP))return false;
    var r=el.getBoundingClientRect();
    if(!r.width||!r.height)return false;
    if(r.top<H*.9)return false;                 // 첫 화면에 이미 보이는 요소는 그대로
    var s=getComputedStyle(el);
    if(s.position==='fixed'||s.position==='sticky'||s.position==='absolute')return false;
    if(parseFloat(s.opacity)<.99||s.animationName!=='none'||s.transform!=='none'||s.translate!=='none')return false;
    if(el.classList.contains('sr'))return false;
    for(var p=el.parentElement;p&&p!==root;p=p.parentElement){
      var q=getComputedStyle(p);
      if(q.position==='sticky'||q.position==='fixed')return false;
      if(/(auto|scroll)/.test(q.overflowX))return false;
    }
    return true;
  }
  var groups=[],used=new Set();
  function add(list,kind){
    list=list.filter(function(e){return !used.has(e)&&ok(e)});
    if(!list.length)return;
    list.forEach(function(e,i){used.add(e);e.classList.add('sm');if(kind)e.classList.add(kind);e.style.setProperty('--smd',Math.min(i,7)*90+'ms')});
    groups.push(list);
  }
  // 1) 섹션 제목 묶음: 아이브로 · h2 · 설명
  [].forEach.call(root.querySelectorAll('section h2'),function(h){
    var hd=h.parentElement,list=[];
    [].forEach.call(hd.children,function(c){if(c===h||/^(P|SPAN|SMALL|STRONG|EM)$/.test(c.tagName))list.push(c)});
    if(list.length>4)list=[h];
    add(list,null);
    h.classList.contains('sm')&&h.classList.add('sm-h');
  });
  // 2) 카드 묶음: 그리드·플렉스 안의 2~12개 블록 (가장 바깥 묶음만)
  var conts=[].filter.call(root.querySelectorAll('section div, section ul, section ol'),function(c){
    var n=c.children.length;if(n<2||n>12)return false;
    var d=getComputedStyle(c).display;if(!/grid|flex/.test(d))return false;
    var kids=[].slice.call(c.children);
    return kids.every(function(k){var r=k.getBoundingClientRect();return r.height>=48&&r.width>=80});
  });
  conts.forEach(function(c){
    for(var p=c.parentElement;p&&p!==root;p=p.parentElement){if(p.dataset&&p.dataset.smg)return}
    c.dataset.smg='1';add([].slice.call(c.children),null);
  });
  // 3) 남은 큰 이미지
  [].forEach.call(root.querySelectorAll('section img, section picture'),function(im){
    var r=im.getBoundingClientRect();if(r.width<220||r.height<140)return;
    for(var p=im.parentElement;p&&p!==root;p=p.parentElement){if(used.has(p))return}
    add([im],'sm-img');
  });
  if(!groups.length)return;
  document.documentElement.classList.add('sm-on');
  function done(e){setTimeout(function(){e.classList.remove('sm','sm-in','sm-h','sm-img');e.style.removeProperty('--smd')},1600+parseInt(e.style.getPropertyValue('--smd')||0,10))}
  // 화면 기준 위치로 판단해요(가려진 부모가 있어도 영원히 숨지 않도록)
  var pending=groups.slice(),tick=0;
  function check(){
    tick=0;var lim=innerHeight*.92;
    pending=pending.filter(function(g){
      var hit=g.some(function(e){var r=e.getBoundingClientRect();return r.top<lim});
      if(!hit)return true;
      g.forEach(function(e){if(e.classList.contains('sm-in'))return;e.classList.add('sm-in');done(e)});
      return false;
    });
    if(!pending.length){removeEventListener('scroll',on);removeEventListener('resize',on)}
  }
  function on(){if(!tick)tick=requestAnimationFrame(check)}
  addEventListener('scroll',on,{passive:true});addEventListener('resize',on);
  setTimeout(check,50);
})();
