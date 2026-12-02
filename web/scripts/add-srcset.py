#!/usr/bin/env python3
"""큰 이미지(원본 폭 1600px 이상)인데 모바일에서는 작게 보이는 <img> 에 모바일용 사본 + srcset/sizes 추가.
측정값은 optimize-images.py 가 남긴 /tmp/img-measure.json 사용. 재실행 안전(이미 srcset 있으면 건너뜀)."""
import glob, json, math, os, re
from PIL import Image
WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(WEB, 'public')
M = json.load(open('/tmp/img-measure.json'))
n = 0; saved = 0
for f in glob.glob(os.path.join(WEB, 'content', '*', 'body.html')):
    s = open(f, encoding='utf-8').read()
    def rep(m):
        global n, saved
        tag = m.group(0)
        if 'srcset=' in tag:
            return tag
        sm = re.search(r'\ssrc="([^"]+)"', tag)
        if not sm:
            return tag
        src = sm.group(1)
        path = re.sub(r'^\{\{SITE_URL\}\}', '', src).split('?')[0]
        d = M.get(path)
        fp = os.path.join(PUB, path.lstrip('/'))
        if not d or not os.path.isfile(fp) or not re.search(r'\.(webp|png|jpe?g)$', path):
            return tag
        with Image.open(fp) as im:
            nw = im.width
        mob, tab, pc = d.get('390', 0), d.get('768', 0), d.get('1440', 0)
        if nw < 1600 or not mob or mob > 520:
            return tag
        small_w = min(nw, int(math.ceil(max(mob * 2, tab * 1.0) / 64.0) * 64))
        if small_w > nw * 0.7:
            return tag
        stem = os.path.splitext(path)[0]
        small = f'{stem}.w{small_w}.webp'
        out = os.path.join(PUB, small.lstrip('/'))
        if not os.path.exists(out):
            with Image.open(fp) as im:
                im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
                im = im.resize((small_w, round(im.height * small_w / im.width)), Image.LANCZOS)
                im.save(out, 'WEBP', quality=80, method=6)
        saved += os.path.getsize(fp) - os.path.getsize(out)
        sizes = f'(max-width:767px) {mob}px, (max-width:1279px) {tab or pc}px, {pc or tab}px'
        pre = src[: len(src) - len(src.split('?')[0])] if False else ''
        n += 1
        return tag.replace('<img', f'<img srcset="{small} {small_w}w, {path} {nw}w" sizes="{sizes}"', 1)
    ns = re.sub(r'<img\b[^>]*>', rep, s)
    if ns != s:
        open(f, 'w', encoding='utf-8').write(ns)
print(f'srcset 추가 {n}개 · 모바일 기준 약 {saved // 1024}KB 절감')
