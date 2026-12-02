#!/usr/bin/env python3
"""Pretendard Variable(2MB) → 사이트에 실제 쓰이는 글자만 담은 서브셋 폰트 생성.

- 글자 수집: content/**(본문·head·pages.json) + public 의 직접 작성한 JS/CSS/HTML(데모 문구 등)
- 기본 포함: 기본 라틴·숫자·문장부호 전체(U+0020–U+007E), 자주 쓰는 기호
- 결과: public/assets/pretendard-subset.<hash>.woff2  +  public/font-subset.css (@font-face, unicode-range)
- 서브셋에 없는 글자(문의폼에 방문자가 입력한 낯선 한자 등)는 원본 폰트 @font-face(먼저 선언)가 그 글자만을 위해 내려받아 처리
  → 화면에서 깨지는 글자 없음.
빌드 전에 실행. 본문 문구가 바뀌면 다시 실행해야 새 글자가 서브셋에 들어간다 (publish-root.sh 에서 자동 실행).
"""
import glob
import hashlib
import io
import os
import re
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(WEB, 'public', 'assets', 'pretendard-variable.9599f12fd42f.woff2')

chars = set(chr(c) for c in range(0x20, 0x7F))
chars |= set('·•–—‘’“”…※→←↑↓↗↘×÷±≤≥≠∙°%‰€₩©®™ⓒ①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮■□▪▫▲△▶▷▼▽◀◁●○◎◆◇★☆✓✔✕✗✘❶❷❸❹❺「」『』【】《》〈〉ㆍ～ ')
files = glob.glob(os.path.join(WEB, 'content', '**', '*'), recursive=True)
for ext in ('js', 'css', 'html', 'json', 'svg', 'txt'):
    for f in glob.glob(os.path.join(WEB, 'public', '**', f'*.{ext}'), recursive=True):
        if '/assets/' in f and not f.endswith('.css'):
            continue
        files.append(f)
files.append(os.path.join(WEB, 'src'))
files += glob.glob(os.path.join(WEB, 'src', '**', '*.ts*'), recursive=True)
files += glob.glob(os.path.join(WEB, 'scripts', '*.py'))
for f in files:
    if not os.path.isfile(f):
        continue
    try:
        t = open(f, encoding='utf-8').read()
    except Exception:
        continue
    # \uXXXX 이스케이프로 적힌 글자도 포함
    t += ''.join(chr(int(m, 16)) for m in re.findall(r'\\u([0-9a-fA-F]{4})', t))
    # HTML 엔티티(&#xAC00; / &#44032;)
    t += ''.join(chr(int(m, 16)) for m in re.findall(r'&#x([0-9a-fA-F]+);', t))
    t += ''.join(chr(int(m)) for m in re.findall(r'&#(\d+);', t) if int(m) < 0x110000)
    for ch in t:
        o = ord(ch)
        if o >= 0x20 and not (0xD800 <= o <= 0xDFFF):
            chars.add(ch)

font = TTFont(SRC, recalcTimestamp=False)
cmap = font.getBestCmap()
keep = sorted(ord(c) for c in chars if ord(c) in cmap)
opts = subset.Options()
opts.flavor = 'woff2'
opts.layout_features = ['*']
opts.name_IDs = ['*']
opts.notdef_outline = True
opts.glyph_names = False
opts.hinting = False
sub = subset.Subsetter(options=opts)
sub.populate(unicodes=keep)
sub.subset(font)
buf = io.BytesIO()
font.flavor = 'woff2'
font.save(buf)
data = buf.getvalue()
h = hashlib.md5(data).hexdigest()[:10]
name = f'pretendard-subset.{h}.woff2'
out_dir = os.path.join(WEB, 'public', 'assets')
for old in glob.glob(os.path.join(out_dir, 'pretendard-subset.*.woff2')):
    if os.path.basename(old) != name:
        os.remove(old)
open(os.path.join(out_dir, name), 'wb').write(data)


def ranges(cps):
    out, start, prev = [], None, None
    for c in cps:
        if start is None:
            start = prev = c
        elif c == prev + 1:
            prev = c
        else:
            out.append((start, prev))
            start = prev = c
    if start is not None:
        out.append((start, prev))
    return ','.join(f'U+{a:X}' if a == b else f'U+{a:X}-{b:X}' for a, b in out)


# 줄바꿈·탭 등 공백 제어문자: 글리프는 없지만 범위에 넣지 않으면 크롬이 원본(2MB)을 내려받음
sub_cps = sorted(set(keep) | {0x9, 0xA, 0xD})
ur = ranges(sub_cps)
# 원본 폰트는 '원본에는 있지만 서브셋에는 없는 글자'만 맡김
#  → 겹치는 두 폰트를 모두 받는 일 방지 + 이모지처럼 원래 폰트에 없는 글자 때문에 2MB를 받는 일 방지
comp = ranges_list = None
rest = sorted(set(cmap.keys()) - set(sub_cps))
comp, start, prev = [], None, None
for c in rest:
    if start is None:
        start = prev = c
    elif c == prev + 1:
        prev = c
    else:
        comp.append((start, prev)); start = prev = c
if start is not None:
    comp.append((start, prev))
ur_full = ','.join(f'U+{a:X}' if a == b else f'U+{a:X}-{b:X}' for a, b in comp)
full = '/assets/pretendard-variable.9599f12fd42f.woff2'


def faces(fam, display):
    # 원본(전체 글자)을 먼저, 서브셋을 나중에 선언 → 서브셋 범위 글자는 서브셋 파일만 내려받음
    return (f'@font-face{{font-family:{fam};font-style:normal;font-weight:100 900;font-display:swap;src:url({full}) format("woff2");unicode-range:{ur_full}}}'
            f'@font-face{{font-family:{fam};font-style:normal;font-weight:100 900;font-display:{display};src:url(/assets/{name}) format("woff2");unicode-range:{ur}}}')


RULE = re.compile(r'(?:@font-face\{font-family:(?:Pretendard|"Pretendard"|"Pretendard Variable");[^}]*\})+')
targets = {
    os.path.join(WEB, 'public', 'page-experience.0be3a66ff9a5.css'): faces('Pretendard', 'swap'),
    os.path.join(WEB, 'public', 'supplied-section-font.css'): faces('"Pretendard Variable"', 'swap'),
}
for f, block in targets.items():
    s = open(f, encoding='utf-8').read()
    n = len(RULE.findall(s))
    if n != 1:
        sys.exit(f'{f}: Pretendard @font-face 묶음 {n}개 (1개여야 함)')
    open(f, 'w', encoding='utf-8').write(RULE.sub(lambda m: block, s))
# preload·서비스워커가 가리키는 폰트 → 서브셋
OLD = re.compile(r'/assets/pretendard-(?:variable\.9599f12fd42f|subset\.[0-9a-f]+)\.woff2')
for f in glob.glob(os.path.join(WEB, 'content', '*', 'head.json')) + [os.path.join(WEB, 'public', 'font-cache.bd41f6cc3c6c.js')]:
    s = open(f, encoding='utf-8').read()
    ns = OLD.sub(f'/assets/{name}', s)
    if f.endswith('.js'):
        ns = re.sub(r"const CACHE='devello-fonts-[^']*'", f"const CACHE='devello-fonts-{h}'", ns)
    if ns != s:
        open(f, 'w', encoding='utf-8').write(ns)
print(f'서브셋 {name}: {len(keep)}자 · {len(data)//1024}KB (원본 {os.path.getsize(SRC)//1024}KB)')
