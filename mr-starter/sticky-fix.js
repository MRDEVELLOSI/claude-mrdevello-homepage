// Safari(WebKit): transform:scale 안의 position:sticky 가 축소된 높이 기준으로 붙는 버그 보정.
// 실제 어긋난 만큼만 측정해서 bottom 을 내려준다 (Chrome 등 정상 브라우저는 0이라 변화 없음).
(function(){
 var screen=document.getElementById('screen'),device=document.getElementById('device');
 if(!screen||!device)return;
 var busy=false;
 function fix(){
  if(busy)return;busy=true;
  var c=screen.querySelector('.a-cta');
  if(c){
   c.style.bottom='';
   var s=screen.getBoundingClientRect(),r=c.getBoundingClientRect(),scale=device.getBoundingClientRect().width/device.offsetWidth||1;
   var overflow=screen.scrollHeight>screen.clientHeight+2;
   var gap=(s.bottom-r.bottom)/scale;
   if(overflow&&gap>2)c.style.bottom=(-gap)+'px';
  }
  busy=false;
 }
 var t;function later(){clearTimeout(t);t=setTimeout(fix,40);}
 new MutationObserver(later).observe(screen,{childList:true});
 addEventListener('resize',later);addEventListener('load',later);
 later();
})();
