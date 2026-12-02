#!/usr/bin/env python3
"""이미지 최적화 (1회성 + 재실행 안전).

1) 실제 화면 크기 측정: 빌드 산출물을 로컬 서버로 띄워 39페이지 × (390·768·1440) 에서 각 <img> 의 최대 표시 폭을 잰다.
2) 변환: 로컬 PNG·JPG·WebP 를 WebP 로 (표시 폭 × 2배 = 레티나 기준으로 줄이되 원본보다 키우지 않음).
   새 파일이 원본보다 25% 이상 작을 때만 채택. 원본 파일은 지우지 않는다(외부 링크·OG 이미지 보호).
3) 참조 교체: content/*/body.html · public 의 직접 작성 CSS/JS 에서 원본 경로 → 새 경로.
   head.json(JSON-LD·OG 이미지)은 건드리지 않는다 (카카오톡 등 공유 미리보기 호환).
4) 큰 배너(포트폴리오 목록·상세)는 모바일용 작은 사본 + srcset/sizes 추가.

사용: python3 scripts/optimize-images.py http://localhost:8766   (빌드된 out 을 서빙 중인 주소)
"""
import asyncio
import glob
import json
import math
import os
import re
import sys

from PIL import Image

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(WEB, 'public')
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8766'
pages = json.load(open(os.path.join(WEB, 'content', 'pages.json'), encoding='utf-8'))

MEASURE = r'''() => [...document.querySelectorAll('img')].map(im => {
  const r = im.getBoundingClientRect();
  return [im.getAttribute('src') || '', Math.round(r.width), Math.round(r.height)];
})'''


async def measure():
    from playwright.async_api import async_playwright
    seen = {}
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w in (390, 768, 1440):
            ctx = await b.new_context(viewport={'width': w, 'height': 900})
            for pg_ in pages:
                pg = await ctx.new_page()
                await pg.goto(BASE + pg_['route'], wait_until='load')
                await pg.wait_for_timeout(500)
                h = await pg.evaluate('document.documentElement.scrollHeight')
                for y in range(0, h, 800):
                    await pg.evaluate(f'scrollTo(0,{y})')
                    await pg.wait_for_timeout(20)
                await pg.wait_for_timeout(300)
                for src, rw, rh in await pg.evaluate(MEASURE):
                    path = re.sub(r'^https?://[^/]+', '', src).split('?')[0].split('#')[0]
                    if not path.startswith('/'):
                        continue
                    d = seen.setdefault(path, {'max': 0, 390: 0, 768: 0, 1440: 0})
                    d['max'] = max(d['max'], rw)
                    d[w] = max(d[w], rw)
                await pg.close()
            await ctx.close()
        await b.close()
    return seen


def text_files():
    fs = glob.glob(os.path.join(WEB, 'content', '*', 'body.html'))
    for ext in ('css', 'js', 'html'):
        for f in glob.glob(os.path.join(PUB, '**', f'*.{ext}'), recursive=True):
            rel = os.path.relpath(f, PUB)
            if rel.startswith(('assets/9', 'assets/a7', 'assets/22', 'assets/4d', '_next')) or 'service-evidence' in rel:
                continue
            fs.append(f)
    return fs


def encode(src_path, width, out_path, alpha):
    im = Image.open(src_path)
    im.load()
    if im.mode in ('P', 'LA', 'RGBA', 'PA') or 'transparency' in im.info:
        im = im.convert('RGBA')
    else:
        im = im.convert('RGB')
    if width and width < im.width:
        h = round(im.height * width / im.width)
        im = im.resize((width, h), Image.LANCZOS)
    q = 88 if im.mode == 'RGBA' else 82
    im.save(out_path, 'WEBP', quality=q, method=6)
    return im.size


def main():
    seen = asyncio.run(measure())
    json.dump(seen, open('/tmp/img-measure.json', 'w'))
    refs_all = {}
    files = text_files()
    blobs = {f: open(f, encoding='utf-8').read() for f in files}
    pat = re.compile(r'(?<![\w.-])(/?(?:assets|portfolio|intro|mr-[a-z]+|sets|study|svc|images?)/[\w./-]+?\.(?:png|jpe?g|webp))(?=[\s"\'?)#,\\])', re.I)
    for f, s in blobs.items():
        for m in pat.finditer(s):
            p = m.group(1)
            p = p if p.startswith('/') else '/' + p
            if os.path.isfile(os.path.join(PUB, p.lstrip('/'))) and '.w' not in os.path.basename(p):
                refs_all.setdefault(p, set()).add(f)
    # 링크(href)로 원본 크기 확대 보기에 쓰이는 이미지는 줄이지 않음 (라이트박스 등)
    full = set()
    for s in blobs.values():
        for m in re.finditer(r'href="([^"]+\.(?:png|jpe?g|webp))"', s, re.I):
            q = m.group(1)
            full.add(q if q.startswith('/') else '/' + q)
    plan = {}
    saved = 0
    for p, fs in sorted(refs_all.items()):
        src = os.path.join(PUB, p.lstrip('/'))
        try:
            with Image.open(src) as im:
                nw, nh = im.size
        except Exception:
            continue
        m = seen.get(p, {}).get('max', 0)
        need = nw if (m == 0 or p in full) else min(nw, int(math.ceil(m * 2 / 16.0) * 16))
        if p.endswith('.webp') and need >= nw * 0.9:
            continue
        stem = os.path.splitext(p)[0]
        newp = f'{stem}.w{need}.webp'
        out = os.path.join(PUB, newp.lstrip('/'))
        if not os.path.exists(out):
            encode(src, need, out, None)
        a, bsz = os.path.getsize(src), os.path.getsize(out)
        if bsz > a * 0.75:
            os.remove(out)
            continue
        plan[p] = {'new': newp, 'from': a, 'to': bsz, 'natural': nw, 'need': need, 'm': seen.get(p, {})}
        saved += a - bsz
    # 참조 교체
    for f, s in blobs.items():
        ns = s
        for p, v in plan.items():
            rel = p.lstrip('/')
            ns = re.sub(r'(?<![\w.-])' + re.escape(p) + r'(?=[\s"\'?)#,\\])', v['new'], ns)
            ns = re.sub(r'(?<![\w./-])' + re.escape(rel) + r'(?=[\s"\'?)#,\\])', v['new'].lstrip('/'), ns)
        if ns != s:
            open(f, 'w', encoding='utf-8').write(ns)
    json.dump(plan, open('/tmp/img-plan.json', 'w'), indent=1, ensure_ascii=False, default=str)
    print(f'이미지 {len(plan)}개 변환 · {saved // 1024}KB 절감')
    for p, v in sorted(plan.items(), key=lambda x: -(x[1]['from'] - x[1]['to']))[:25]:
        print(f"  {p} {v['from']//1024}KB → {v['to']//1024}KB  ({v['natural']}→{v['need']}px)")


if __name__ == '__main__':
    main()
