/* 포트폴리오 — 그 밖의 프로젝트: 장르 칩 필터 + 화면 밖에서는 네온 회전 멈춤 */
(() => {
  const sec = document.querySelector('.pfm');
  if (!sec) return;
  const chips = [...sec.querySelectorAll('.pfm-chip')];
  const items = [...sec.querySelectorAll('.pfm-item')];
  const live = sec.querySelector('.pfm-live');
  chips.forEach((chip) => chip.addEventListener('click', () => {
    const g = chip.dataset.g;
    chips.forEach((c) => { const on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    let n = 0;
    items.forEach((it) => {
      const show = g === 'all' || it.dataset.g === g;
      it.hidden = !show;
      it.classList.remove('is-in');
      if (show) { void it.offsetWidth; it.classList.add('is-in'); it.style.animationDelay = Math.min(n, 12) * 30 + 'ms'; n++; }
    });
    if (live) live.textContent = `${chip.textContent.replace(/\d+$/, '').trim()} ${n}개 프로젝트`;
    chip.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }));
  const toast = sec.querySelector('.pfm-toast');
  let tt;
  const LOCK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  sec.querySelectorAll('.pfm-lock').forEach((b) => b.addEventListener('click', () => {
    if (!toast) return;
    toast.innerHTML = LOCK + '<span></span>';
    toast.lastChild.textContent = `${b.dataset.name} · 화면 미공개 프로젝트예요`;
    toast.classList.remove('is-on'); void toast.offsetWidth; toast.classList.add('is-on');
    clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('is-on'), 2200);
  }));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((en) => sec.classList.toggle('is-paused', !en[0].isIntersecting), { rootMargin: '100px 0px' }).observe(sec);
  }
})();
