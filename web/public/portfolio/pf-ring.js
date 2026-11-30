/* PORTFOLIO 목록 — F4 3D RING
   대표 6개: 6초마다 자동 회전(마우스를 올리거나 탭이 숨겨지면 멈춤), 패널·화살표·스와이프·키보드(←/→)로 이동.
   JS가 없으면 첫 번째 프로젝트가 고정 노출되고, 전체 목록은 정적 HTML에 그대로 있다. */
(() => {
  const root = document.querySelector('.pfr-bill');
  if (!root) return;
  const ring = root.querySelector('.pfr-ring');
  const slides = Array.from(root.querySelectorAll('.pfr-slide'));
  const infos = Array.from(root.querySelectorAll('.pfr-info'));
  const panels = Array.from(root.querySelectorAll('.pfr-panel'));
  const dots = Array.from(root.querySelectorAll('.pfr-dot'));
  const N = panels.length;
  if (!N || !ring) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DELAY = 6000;
  let sel = 0, spin = 0, timer = null, hover = false;

  const norm = (d) => { if (d > N / 2) d -= N; if (d < -N / 2) d += N; return d; };
  const render = () => {
    slides.forEach((s, i) => s.classList.toggle('is-on', i === sel));
    infos.forEach((s, i) => { const on = i === sel; s.classList.toggle('is-on', on); s.setAttribute('aria-hidden', on ? 'false' : 'true'); });
    panels.forEach((p, i) => { p.dataset.d = String(Math.abs(norm(i - sel))); p.setAttribute('aria-pressed', i === sel ? 'true' : 'false'); });
    dots.forEach((d, i) => d.classList.toggle('is-on', i === sel));
    ring.style.setProperty('--spin', String(spin));
    root.style.setProperty('--c2', panels[sel].dataset.c2 || '#6F7DFF');
  };
  const stop = () => { clearInterval(timer); timer = null; };
  const start = () => { stop(); if (!reduce && !hover && !document.hidden) timer = setInterval(() => step(1), DELAY); };
  const go = (i) => { const d = norm(i - sel); if (!d) return; spin += d; sel = (i + N) % N; render(); start(); };
  const step = (d) => go((sel + d + N) % N);

  panels.forEach((p, i) => p.addEventListener('click', () => go(i)));
  root.querySelector('.pfr-arrow--prev')?.addEventListener('click', () => step(-1));
  root.querySelector('.pfr-arrow--next')?.addEventListener('click', () => step(1));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { step(1); e.preventDefault(); }
  });
  let tx = null, ty = null;
  root.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  root.addEventListener('touchend', (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    tx = ty = null;
  }, { passive: true });
  const stage = root.querySelector('.pfr-stage');
  if (stage && window.matchMedia('(hover: hover)').matches) {
    stage.addEventListener('mouseenter', () => { hover = true; stop(); });
    stage.addEventListener('mouseleave', () => { hover = false; start(); });
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  render();
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('pfr-ready')));
  start();

  /* 장르별 줄 화살표(PC) */
  document.querySelectorAll('.pfr-row').forEach((row) => {
    const track = row.querySelector('.pfr-track');
    if (!track) return;
    row.querySelectorAll('.pfr-rarr').forEach((b) => b.addEventListener('click', () => {
      const tile = track.querySelector('.pfr-tile');
      const w = tile ? tile.getBoundingClientRect().width + 16 : 276;
      track.scrollBy({ left: (b.classList.contains('pfr-rarr--prev') ? -2 : 2) * w, behavior: reduce ? 'auto' : 'smooth' });
    }));
  });
})();
