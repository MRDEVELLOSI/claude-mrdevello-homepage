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
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((en) => sec.classList.toggle('is-paused', !en[0].isIntersecting), { rootMargin: '100px 0px' }).observe(sec);
  }
})();
