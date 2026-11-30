/* 철학 · "다시 찾아오신 분들" 문의 이미지 8장 — 클릭 시 새 창 대신 팝업 확대 (좌우 이동·ESC·바깥 클릭 닫기) */
(()=>{
  const init=()=>{
    const cards=[...document.querySelectorAll('.axinq .axinq-c')];
    if(!cards.length||document.getElementById('inq-lb'))return;
    const items=cards.map(a=>({src:a.getAttribute('href'),alt:(a.querySelector('img')||{}).alt||'',cap:(a.querySelector('span span:last-child')||{}).textContent||''}));
    const css=document.createElement('style');
    css.textContent=`#inq-lb{position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;background:rgba(17,17,17,.82);padding:72px 88px 96px;opacity:0;transition:opacity .2s}
#inq-lb.on{display:flex}#inq-lb.vis{opacity:1}
#inq-lb figure{margin:0;max-width:min(920px,100%);max-height:100%;display:flex;flex-direction:column;align-items:center;gap:14px;transform:scale(.97);transition:transform .2s}
#inq-lb.vis figure{transform:none}
#inq-lb img{max-width:100%;max-height:calc(100vh - 200px);object-fit:contain;border-radius:14px;background:#fff;box-shadow:0 24px 60px rgba(0,0,0,.35)}
#inq-lb figcaption{color:#fff;font-size:16px;font-weight:600;text-align:center;line-height:1.5}
#inq-lb figcaption small{display:block;margin-top:2px;font-size:14px;font-weight:400;color:rgba(255,255,255,.6)}
#inq-lb button{position:absolute;width:48px;height:48px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:22px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s}
#inq-lb button:hover{background:rgba(255,255,255,.26)}
#inq-lb .lb-x{top:20px;right:20px}#inq-lb .lb-p{left:24px;top:50%;margin-top:-24px}#inq-lb .lb-n{right:24px;top:50%;margin-top:-24px}
@media (max-width:767px){#inq-lb{padding:64px 16px 88px}#inq-lb .lb-p,#inq-lb .lb-n{top:auto;bottom:20px;margin:0}#inq-lb .lb-p{left:calc(50% - 60px)}#inq-lb .lb-n{right:calc(50% - 60px)}#inq-lb img{max-height:calc(100vh - 220px)}#inq-lb figcaption{font-size:14px}#inq-lb figcaption small{font-size:12px}}
.axinq .axinq-c{cursor:zoom-in}`;
    document.head.appendChild(css);
    const lb=document.createElement('div');lb.id='inq-lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','실제 문의 메일 크게 보기');
    lb.innerHTML='<figure><img alt=""><figcaption></figcaption></figure><button class="lb-p" type="button" aria-label="이전">‹</button><button class="lb-n" type="button" aria-label="다음">›</button><button class="lb-x" type="button" aria-label="닫기">✕</button>';
    document.body.appendChild(lb);
    const img=lb.querySelector('img'),cap=lb.querySelector('figcaption');let idx=0,last=null;
    const show=i=>{idx=(i+items.length)%items.length;const it=items[idx];img.src=it.src;img.alt=it.alt;cap.innerHTML='';cap.append(it.cap);const s=document.createElement('small');s.textContent=`${idx+1} / ${items.length} · 개인정보는 가렸습니다`;cap.append(s);};
    const open=i=>{last=document.activeElement;show(i);lb.classList.add('on');requestAnimationFrame(()=>lb.classList.add('vis'));document.documentElement.style.overflow='hidden';lb.querySelector('.lb-x').focus({preventScroll:true});};
    const close=()=>{lb.classList.remove('vis');setTimeout(()=>lb.classList.remove('on'),180);document.documentElement.style.overflow='';if(last&&last.focus)last.focus({preventScroll:true});};
    cards.forEach((a,i)=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.button===1)return;e.preventDefault();open(i);}));
    lb.querySelector('.lb-x').onclick=close;lb.querySelector('.lb-p').onclick=e=>{e.stopPropagation();show(idx-1)};lb.querySelector('.lb-n').onclick=e=>{e.stopPropagation();show(idx+1)};
    lb.addEventListener('click',e=>{if(e.target===lb||e.target.tagName==='FIGURE')close();});
    addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;if(e.key==='Escape')close();else if(e.key==='ArrowLeft')show(idx-1);else if(e.key==='ArrowRight')show(idx+1);});
    let sx=null;lb.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});lb.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)show(idx+(dx<0?1:-1));sx=null;});
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
