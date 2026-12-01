// 모바일 가로 스와이프(.sw) 페이지 표시 점
(function(){
 var mq=window.matchMedia('(max-width:1023px)');
 function setup(el){
  if(el.__sw)return;el.__sw=1;
  var kids=[].filter.call(el.children,function(k){return k.nodeType===1&&getComputedStyle(k).display!=='none'&&!(k.getAttribute('aria-hidden')==='true'&&!k.textContent.trim())});
  if(kids.length<2)return;
  if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','0');
  if(!el.hasAttribute('aria-label'))el.setAttribute('aria-label','좌우로 넘겨 보기');
  var dots=document.createElement('div');dots.className='sw-dots';dots.setAttribute('aria-hidden','true');
  kids.forEach(function(_,i){var d=document.createElement('i');if(!i)d.className='on';dots.appendChild(d)});
  el.parentNode.insertBefore(dots,el.nextSibling);
  var a=el.parentElement;while(a&&a!==document.body){var bg=getComputedStyle(a).backgroundColor,m=bg.match(/[\d.]+/g);if(m&&(m.length<4||+m[3]>.5)){if((+m[0]*299+ +m[1]*587+ +m[2]*114)/1000<110)dots.className+=' dk';break}a=a.parentElement}
  var raf=0;
  function upd(){raf=0;var x=el.scrollLeft,best=0,bd=1e9;var base=el.getBoundingClientRect().left;
   kids.forEach(function(k,i){var d=Math.abs(k.getBoundingClientRect().left-base-parseFloat(getComputedStyle(el).paddingLeft||0));if(d<bd){bd=d;best=i}});
   if(x+el.clientWidth>=el.scrollWidth-4)best=kids.length-1;
   [].forEach.call(dots.children,function(d,i){d.className=i===best?'on':''});}
  el.addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(upd)},{passive:true});
 }
 function init(){if(!mq.matches)return;[].forEach.call(document.querySelectorAll('.sw'),setup);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
 if(mq.addEventListener)mq.addEventListener('change',init);else if(mq.addListener)mq.addListener(init);
})();
