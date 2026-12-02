(()=>{
 'use strict';
 const routes=new Set(["/", "/mr-starter/", "/mr-pro/", "/mr-team/", "/mr-check/", "/mr-booster/", "/inquiry/", "/intro/why/", "/intro/philosophy/", "/intro/story/", "/portfolio/", "/portfolio/writing-museum/", "/portfolio/powder-room/", "/portfolio/celegram/", "/portfolio/celelink/", "/portfolio/sharisu/", "/portfolio/careerscan/", "/portfolio/k-architecture/", "/portfolio/pogeun/", "/portfolio/jollypot/", "/portfolio/comhwal/", "/portfolio/hyundai/", "/portfolio/link-school/", "/portfolio/paradise-busan/", "/portfolio/paradise-incheon/", "/portfolio/vroong/", "/portfolio/ocu/", "/portfolio/ttokttok365/", "/portfolio/dear-monday/", "/portfolio/atrasan/", "/portfolio/phone-people/", "/portfolio/nolto/", "/portfolio/artiket/", "/portfolio/drdp/", "/portfolio/pet-era/", "/portfolio/kingsland/", "/portfolio/unsae-now/", "/portfolio/heart-share/", "/content/"]);
 const requested=new Set();
 function prefetch(event){
  const link=event.target.closest?.('a[href]');
  if(!link||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
  const url=new URL(link.href,location.href);
  const path=url.pathname.replace(/\/?$/,'/');
  const key=path+url.search;
  if(url.origin!==location.origin||(url.search&&path!=='/inquiry/')||!routes.has(path)||path===location.pathname.replace(/\/?$/,'/')||requested.has(key))return;
  requested.add(key);
  const hint=document.createElement('link');hint.rel='prefetch';hint.as='document';hint.href=key;document.head.append(hint);
 }
 document.addEventListener('pointerover',prefetch,{passive:true});
 document.addEventListener('focusin',prefetch);
 document.addEventListener('touchstart',prefetch,{passive:true});
 if('serviceWorker' in navigator){
  const register=()=>navigator.serviceWorker.register('/font-cache.bd41f6cc3c6c.js',{scope:'/',updateViaCache:'none'}).catch(()=>{});
  if(document.readyState==='complete')register();else addEventListener('load',register,{once:true});
 }
})();