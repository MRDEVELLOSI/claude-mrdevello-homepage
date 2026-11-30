/* 철학 히어로 — 워프 줌: 흩어진 요구사항이 스쳐 지나가고 '의도한 대로'로 착지 (15초 반복) */
(() => {
  const sec = document.querySelector('.phw');
  if (!sec) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const T = 15, D = -13.6; // 로드 시 마지막 장면(형광펜·폭죽)부터 보이고 이어서 반복
  const C5 = ['#2f8cf0', '#fcd448', '#f0573c', '#1fa855', '#8b6cf0'];
  // 철학 페이지 본문 문구: 요구사항·AI가 채운 방식·어긋난 결과 ↔ 실제 의도·소통
  const REQ = [['“A를 만들어 주세요”', 'req'], ['예약 서비스 만들어줘', 'req'], ['모든 예약을 1시간으로 처리', 'ai'], ['A′ 비슷한데 달라요', 'bad'], ['예약할 때 카드 선결제', 'ai'],
    ['AA 기능만 늘었어요', 'bad'], ['취소 불가', 'ai'], ['담당자 구분 없음', 'ai'], ['B 전혀 달라요', 'bad'], ['기본 예약 목록', 'ai'], ['더 싸게 · 더 빨리', 'bad'], ['견적을 낮추고, 일정을 줄인다', 'bad']];
  const INT = [['말하지 않은 조건', 'int'], ['시술마다 30분~3시간', 'int'], ['적혀 있지 않은 것도 묻습니다', 'msg'], ['현장 결제, 단골은 외상', 'int'], ['전날까지 무료 취소', 'int'],
    ['만들기 전에 충분히 파고듭니다', 'msg'], ['직원별 일정 관리', 'int'], ['사장님이 휴대폰으로 당일 일정 확인', 'int'], ['주 1회, 필요하면 더 자주', 'msg'], ['모든 결정은 문서로', 'msg'],
    ['결국 남은 문제는 구현이 아니라, 의도입니다', 'msg'], ['정확한 의도 × AI = 의도한 결과', 'msg'], ['의도한 결과, 더 빠르게', 'key']];
  const LAB = { req: '요구사항', ai: 'AI가 채운 방식', bad: '결과', int: '실제 의도', msg: '미스터디벨로', key: '의도한 대로' };
  const words = [];
  for (let i = 0; i < Math.max(REQ.length, INT.length); i++) { if (REQ[i]) words.push(REQ[i]); if (INT[i]) words.push(INT[i]); }
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const at = (pct) => (D + T * pct / 100).toFixed(2) + 's';
  const el = (tag, cls, css) => { const e = document.createElement(tag); if (cls) e.className = cls; if (css) e.style.cssText = css; return e; };

  const fx = el('div', 'phw-fx'); fx.setAttribute('aria-hidden', 'true');
  const warp = el('div', 'phw-warp');
  const streaks = Array.from({ length: 110 }, () => {
    const s = el('i', 'phw-s');
    s.style.width = (80 + rnd() * 180 | 0) + 'px';
    s.style.height = [2, 3, 4][rnd() * 3 | 0] + 'px';
    s.style.background = (C5.concat(['#c9cbd1', '#c9cbd1']))[rnd() * 7 | 0];
    s.style.setProperty('--a', (rnd() * 360 | 0) + 'deg');
    s.style.animationDuration = (.6 + rnd() * .5).toFixed(2) + 's';
    s.style.animationDelay = (-rnd()).toFixed(2) + 's';
    warp.append(s); return s;
  });
  fx.append(warp);
  const N = words.length, t0 = 31, t1 = 69;
  const cards = words.map(([txt, k], i) => {
    const c = el('div', 'phw-w phw-' + k);
    c.innerHTML = `<b>${LAB[k]}</b><span>${txt}</span>`;
    c.style.animationDelay = at(t0 + (t1 - t0) * i / (N - 1));
    c.dataset.i = i;
    fx.append(c); return c;
  });
  const rings = [0, 1, 2].map((i) => { const r = el('span', 'phw-ring'); r.style.borderColor = ['#2f8cf0', '#fcd448', '#8b6cf0'][i]; r.style.animationDelay = at(79 + i * 2); fx.append(r); return r; });
  const dots = Array.from({ length: 30 }, (_, k) => {
    const d = el('i', 'phw-dot' + (k % 3 ? '' : ' is-sq'));
    const z = [10, 14, 18, 24][k % 4];
    d.style.width = d.style.height = z + 'px'; d.style.margin = -z / 2 + 'px 0 0 ' + -z / 2 + 'px';
    d.style.background = C5[k % 5]; d.style.animationDelay = at(80);
    d.dataset.a = 6.283 * k / 30 + (k * 37 % 11) / 30; d.dataset.r = 240 + 280 * ((k * 53 % 17) / 17);
    fx.append(d); return d;
  });
  const SP = [[-340, -126, 34, 1], [330, -116, 26, 0], [340, 94, 30, 4], [-360, 104, 22, 3], [0, -166, 20, 2], [220, 164, 18, 1]];
  const sparks = SP.map(([x, y, s, c]) => {
    const e = el('span', 'phw-spark');
    e.innerHTML = `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" fill="${C5[c]}"/></svg>`;
    e.style.animationDelay = at(82); e.dataset.x = x; e.dataset.y = y; fx.append(e); return e;
  });
  const tag = el('div', 'phw-tag'); tag.textContent = '흩어진 요구사항을 지나 → 의도로'; tag.style.animationDelay = at(0); fx.append(tag);
  sec.prepend(fx);

  // 화면 크기에 맞춰 중심·거리 계산
  const hero = sec.querySelector('.axh'); const mk = hero.querySelector('h1 .mk');
  const layout = () => {
    const W = fx.clientWidth, k = Math.max(.42, Math.min(1, W / 1920)), ks = Math.max(.62, Math.min(1, W / 1600));
    const fr = fx.getBoundingClientRect(), hr = hero.getBoundingClientRect(), mr = mk.getBoundingClientRect();
    const cx = hr.left + hr.width / 2 - fr.left, cy = hr.top + hr.height / 2 - fr.top;
    const bx = mr.left + mr.width / 2 - fr.left, by = mr.top + mr.height / 2 - fr.top;
    fx.style.setProperty('--cx', cx + 'px'); fx.style.setProperty('--cy', cy + 'px');
    fx.style.setProperty('--bx', bx + 'px'); fx.style.setProperty('--by', by + 'px');
    fx.style.setProperty('--L', Math.max(600, Math.hypot(W, fr.height) * .62) + 'px');
    fx.style.setProperty('--ks', ks);
    hero.style.transformOrigin = `50% ${mr.top + mr.height / 2 - hr.top}px`;
    cards.forEach((c, i) => {
      const ang = (i * 137.5) % 360 * Math.PI / 180, rx = (560 + (i * 53 % 5) * 40) * k, ry = (300 + (i * 31 % 4) * 30) * Math.max(k, .6);
      c.style.setProperty('--x', (Math.cos(ang) * rx).toFixed(0) + 'px'); c.style.setProperty('--y', (Math.sin(ang) * ry).toFixed(0) + 'px');
    });
    dots.forEach((d) => { const a = +d.dataset.a, r = +d.dataset.r * Math.max(k, .5); d.style.setProperty('--x', (Math.cos(a) * r * 1.7 * Math.max(k, .55)).toFixed(0) + 'px'); d.style.setProperty('--y', (Math.sin(a) * r).toFixed(0) + 'px'); });
    sparks.forEach((s) => { s.style.left = `calc(var(--bx) + ${(+s.dataset.x * Math.max(k, .5)).toFixed(0)}px)`; s.style.top = `calc(var(--by) + ${(+s.dataset.y * Math.max(k, .6)).toFixed(0)}px)`; });
  };
  layout();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  sec.style.setProperty('--T', T + 's'); sec.style.setProperty('--D', D + 's');
  sec.classList.add('is-run');
  // 화면 밖이면 일시정지
  if ('IntersectionObserver' in window) new IntersectionObserver((en) => sec.classList.toggle('is-paused', !en[0].isIntersecting), { rootMargin: '200px 0px' }).observe(sec);
  document.addEventListener('visibilitychange', () => sec.classList.toggle('is-hidden', document.hidden));
})();
