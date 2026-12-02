/* WHY 히어로 도식: 회색(흔한 외주) → 5색(미스터디벨로). 타이핑 단어(칩 is-on)에 맞춰 모양이 바뀝니다. */
(() => {
  const hero = document.querySelector('.wy-hero');
  const chips = [...document.querySelectorAll('.wy-hero .wy-kw')];
  if (!hero || !chips.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = ['#2f8cf0', '#f6b91b', '#f0573c', '#1fa855', '#8b6cf0'];
  const tint = (h, a) => { const n = parseInt(h.slice(1), 16); const m = (v) => Math.round(255 - (255 - v) * a); return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`; };
  const LEFT = ['계약 뒤에야 알게 되는 담당자, 따로 노는 팀', '무엇을 만들어 달라는지', '보기 좋은 화면에서 끝', '남는 건 완성된 화면 하나', '출시했으니까 신경 끝'];
  const RIGHT = ['기획부터 QA까지, 한 공간 한 팀', '결국, 의도에 집중합니다', '수많은 클라이언트가 반한 퀄리티', '과정까지 문서로 넘겨드립니다', '출시 이후에도 빠른 대응'];
  const NC = 120, NG = 40;
  // 고정 난수(새로고침해도 같은 배치)
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * v); };
  const R = Array.from({ length: 400 }, rnd); const Gs = Array.from({ length: 200 }, gauss);

  // ---- 무대 만들기 ----
  const st = document.createElement('div'); st.className = 'wy-dots'; st.setAttribute('aria-hidden', 'true');
  const gd = Array.from({ length: NG }, () => { const e = document.createElement('i'); st.append(e); return e; });
  const cd = Array.from({ length: NC }, () => { const e = document.createElement('i'); st.append(e); return e; });
  const ovR = document.createElement('div'); ovR.className = 'wd-ov';
  const ovL = document.createElement('div'); ovL.className = 'wd-ov';
  const fx = (cls, html, css) => { const e = document.createElement('div'); e.className = 'wd-fx ' + cls; e.innerHTML = html; Object.assign(e.style, css); return e; };
  const arrow = fx('', `<svg viewBox="0 0 400 200" width="270" height="135"><path d="M20 20 L380 182" stroke="#111" stroke-width="7" stroke-linecap="round"/><path d="M346.1 184.2 L380 182 L359.2 155.1" fill="none" stroke="#111" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M25.5 22.5 L5.1 28.7 M25.5 22.5 L16.6 3.1 M40.1 29 L19.7 35.2 M40.1 29 L31.2 9.7" fill="none" stroke="${C[1]}" stroke-width="6" stroke-linecap="round"/></svg>`, { left: '-267px', top: '-127px' });
  const mag = fx('wd-mag', [0, 1, 2, 3, 4, 2, 1, 0, 3].map((k) => `<span style="background:${C[k]}"></span>`).join(''), { left: '110px', top: '60px' });
  const DOCS = ['기획서', '화면설계', '개발문서', 'QA 리포트'], DC = [C[0], C[1], C[3], C[4]];
  const docs = DOCS.map((n, j) => fx('', `<div class="wd-doc" style="--c:${DC[j]};${j === 1 ? '--t:#E5A000;' : ''}left:0;top:0"><b>${n}</b></div>`, { left: (-250 + j * 120) + 'px', top: (-170 + j * 46) + 'px' }));
  const chk = fx('wd-chk', '✓', { left: '150px', top: '-70px' });
  const speed = fx('', C.map((c, j) => `<span class="wd-speed" style="left:${-340 + j * 70}px;top:${150 + j * 6}px;width:${60 - j * 6}px;background:${tint(c, .5)}"></span>`).join(''), { left: '0', top: '0' });
  const sand = fx('wd-sand', '⏳', { left: '150px', top: '120px' });
  // 레이어 순서(z-index): 속도선(1) < 회색 점(2) < 모래시계(3) < 문서 카드 j(10+2j) < 카드 j의 점(11+2j) < 기본 색 점(20) < 화살·돋보기·체크(30) < 점선(35) < 라벨(40)
  const ovT = document.createElement('div'); ovT.className = 'wd-ov';
  const ovD = docs.map((d, j) => { const o = document.createElement('div'); o.className = 'wd-ov'; o.style.zIndex = 10 + 2 * j; o.append(d); return o; });
  ovR.append(speed); [arrow, mag, chk].forEach((e) => ovT.append(e)); ovL.append(sand);
  ovR.style.zIndex = 1; ovL.style.zIndex = 3; ovT.style.zIndex = 30;
  gd.forEach((e) => { e.style.zIndex = 2; });
  st.prepend(ovR); st.append(ovL, ...ovD, ovT);
  const labL = document.createElement('span'); labL.className = 'wd-lab wd-l';
  const labR = document.createElement('span'); labR.className = 'wd-lab wd-r';
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); path.setAttribute('class', 'wd-path');
  path.innerHTML = '<path fill="none" stroke="#111" stroke-width="2.5" stroke-dasharray="9 9"/><path fill="none" stroke="#111" stroke-width="2.5"/>';
  st.append(path, labL, labR);
  const small = () => innerWidth < 1280;
  const place = () => { if (small()) hero.querySelector('.wy-hero-in').append(st); else hero.prepend(st); };

  // ---- 상태별 좌표 (오른쪽 중심 기준, 데스크톱 1배 기준 px) ----
  const shapes = [
    () => Array.from({ length: NC }, (_, k) => { const a = R[k] * 6.283, r = Math.abs(Gs[k]) * 100; return [Math.cos(a) * r * 1.25, Math.sin(a) * r, [14, 16, 18, 20][k % 4], C[k % 5], 1]; }),
    () => { const out = []; [[160, 44, 1], [115, 34, 2], [70, 24, 0], [28, 10, 3]].forEach(([r, n, c]) => { for (let k = 0; k < n; k++) { const a = 6.283 * k / n; out.push([Math.cos(a) * r, Math.sin(a) * r, 16, C[c], 1]); } }); out.push([0, 0, 28, '#111', 1]); while (out.length < NC) out.push([0, 0, 4, '#111', 0]); return out; },
    () => { const out = []; for (let r = 0; r < 9; r++) for (let k = 0; k < 11; k++) out.push([-180 + k * 36, -144 + r * 36, 18, C[(r + k) % 5], 1]); while (out.length < NC) { const i = out.length; out.push([-180 + (i % 11) * 36, -144 + (i % 9) * 36, 6, C[i % 5], 0]); } return out; },
    () => { const out = []; for (let j = 0; j < 4; j++) for (let r = 0; r < 6; r++) for (let k = 0; k < 5; k++) { const c = DC[j]; out.push([-250 + j * 120 + 25 + k * 30, -170 + j * 46 + 60 + r * 30, 14, (r + k) % 3 ? c : tint(c, .45), 1]); } return out; },
    () => Array.from({ length: NC }, (_, k) => { const n = 34, t = Math.min(k, n - 1) / (n - 1); return [-330 + t * 460, 120 - Math.sin(t * 3) * 120 * (1 - t) - t * 40, 6 + t * 14, C[k % 5], k < n ? .25 + .75 * t : 0]; }),
  ];
  const gshapes = [
    (w, h) => Array.from({ length: NG }, (_, k) => [(R[100 + k] - .5) * w, (R[150 + k] - .5) * h, 14, 1]),
    (w, h) => Array.from({ length: NG }, (_, k) => [(R[200 + k] - .5) * w, (R[250 + k] - .5) * h, 14, 1]),
    (w, h) => Array.from({ length: NG }, (_, k) => [(R[300 + k] - .5) * w, (R[350 + k] - .5) * h, [8, 12, 16, 22][k % 4], 1]),
    () => Array.from({ length: NG }, (_, k) => [-105 + (k % 8) * 30, -60 + Math.floor(k / 8) * 30, 14, 1]),
    () => Array.from({ length: NG }, (_, k) => k < 9 ? [-210 + k * 52, -40 + Math.sin(k / 1.6) * 60 + k * 18, 14, 1] : [-210 + (k % 9) * 52, 40, 4, 0]),
  ];

  let cur = -1;
  const geo = () => {
    const W = st.clientWidth, H = st.clientHeight;
    if (small()) { const s = H / 560; return { s, xl: W * .2, xr: W * .72, cy: H * .44, gw: Math.min(W * .34, 520 * s), gh: H * .7, labY: H - 22, path: false }; }
    const A = (W - 760) / 2, s = Math.max(.5, Math.min(1, A / 520, H / 1000));
    // 회색 점이 아래 칩 줄을 넘지 않도록 높이 제한
    const kw = hero.querySelector('.wy-kws'); const kTop = kw ? kw.getBoundingClientRect().top - st.getBoundingClientRect().top : H;
    return { s, xl: W / 2 - (380 + 260 * s), xr: W / 2 + 380 + 300 * s, cy: H * .44, gw: 500 * s, gh: Math.max(200 * s, Math.min(700 * s, 2 * (kTop - 30 - H * .44))), labY: H > 840 ? H * .86 : H * .44 + 240 * s, path: H > 840, pathY: H * .86 };
  };
  const draw = (i) => {
    const g = geo(); const sm = small(); g.xr0 = g.xr; g.xr += (sm ? [0, 0, -20, -40, -30] : [0, -20, -110, -170, -20])[i] * g.s; g.sr = sm ? g.s * .82 : g.s; const pts = shapes[i](); const gp = gshapes[i](g.gw / g.s, g.gh / g.s);
    cd.forEach((e, k) => { const [x, y, sz, c, o] = pts[k]; const z = sz * g.sr; e.style.zIndex = i === 3 ? 11 + 2 * Math.min(3, Math.floor(k / 30)) : 20; e.style.width = e.style.height = z + 'px'; e.style.background = c; e.style.opacity = o; e.style.transform = `translate(${g.xr + x * g.sr - z / 2}px,${g.cy + y * g.sr - z / 2}px)`; e.style.transitionDelay = reduce ? '0s' : (k % 24) * 14 + 'ms'; });
    gd.forEach((e, k) => { const [x, y, sz, o] = gp[k]; const z = sz * g.s; e.style.width = e.style.height = z + 'px'; e.style.background = '#d4d6db'; e.style.opacity = o; e.style.transform = `translate(${g.xl + x * g.s - z / 2}px,${g.cy + y * g.s - z / 2}px)`; e.style.transitionDelay = reduce ? '0s' : (k % 10) * 20 + 'ms'; });
    ovR.style.transform = ovT.style.transform = `translate(${g.xr}px,${g.cy}px) scale(${g.sr})`; ovD.forEach((o) => { o.style.transform = ovR.style.transform; }); ovL.style.transform = `translate(${g.xl}px,${g.cy}px) scale(${g.s})`;
    arrow.classList.toggle('is-on', i === 1); mag.classList.toggle('is-on', i === 2); docs.forEach((d) => d.classList.toggle('is-on', i === 3));
    chk.classList.toggle('is-on', i === 4); speed.classList.toggle('is-on', i === 4); sand.classList.toggle('is-on', i === 4);
    const ly = small() ? g.labY - 14 : g.labY;
    labL.style.left = g.xl + 'px'; labR.style.left = g.xr0 + 'px'; labL.style.top = labR.style.top = ly + 'px';
    const swap = () => { labL.textContent = LEFT[i]; labR.textContent = RIGHT[i]; labL.classList.remove('is-fade'); labR.classList.remove('is-fade'); };
    if (cur === i || reduce) swap(); else { labL.classList.add('is-fade'); labR.classList.add('is-fade'); setTimeout(swap, 300); }
    path.style.display = g.path ? '' : 'none';
    if (g.path) {
      const x0 = g.xl + 240 * g.s, x1 = g.xr0 - 210 * g.s, y = g.pathY + 18;
      path.setAttribute('style', `left:0;top:0;width:${st.clientWidth}px;height:${st.clientHeight}px`);
      path.firstChild.setAttribute('d', `M${x0} ${y} C ${x0 + (x1 - x0) * .33} ${y - 34}, ${x0 + (x1 - x0) * .66} ${y + 34}, ${x1} ${y}`);
      path.lastChild.setAttribute('d', `M${x1 - 18} ${y - 14} L${x1} ${y} L${x1 - 20} ${y + 12}`);
    }
    cur = i;
  };
  const idx = () => Math.max(0, chips.findIndex((c) => c.classList.contains('is-on')));
  place(); draw(idx());
  const mo = new MutationObserver(() => { const i = idx(); if (i !== cur) draw(i); });
  chips.forEach((c) => mo.observe(c, { attributes: true, attributeFilter: ['class'] }));
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { place(); const keep = cur; cur = keep; draw(keep); }, 120); });
})();
