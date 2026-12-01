#!/usr/bin/env python3
"""빌드 산출물(out/**/*.html)에서 Next.js 클라이언트 런타임 제거.

이 사이트의 모든 페이지는 정적 HTML(본문은 content/*/body.html 그대로)이고 React 로 동작하는 화면이 없다.
그런데 Next 는 각 페이지에
  - React/Next 런타임 스크립트(약 470KB)
  - 본문 전체를 한 번 더 담은 RSC 데이터(self.__next_f.push, HTML 용량의 절반 이상)
를 실어 보낸다 → 다운로드·파싱·하이드레이션 비용만 들고 기능은 없음. 검색 순위 요소인 Core Web Vitals(LCP·INP)에 불리.

제거 대상: /_next/ 스크립트·preload, __next_f 인라인 스크립트, TURBOPACK 부트스트랩, 하이드레이션 경계 주석용 hidden div,
           같은 URL 을 두 번 preload 하는 중복 link.
남기는 것: 페이지 자체 스크립트(defer), JSON-LD, 인라인 페이지 준비 스크립트 등 그 외 전부.
"""
import glob
import os
import re
import sys

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'out')

RE_NEXT_SCRIPT_SRC = re.compile(r'<script\b[^>]*\bsrc="/_next/[^"]*"[^>]*>\s*</script>')
RE_NEXT_PRELOAD = re.compile(r'<link\b[^>]*\bhref="/_next/[^"]*"[^>]*/?>')
RE_INLINE = re.compile(r'<script(\s[^>]*)?>(.*?)</script>', re.S)
RE_HIDDEN_BOUNDARY = re.compile(r'<div hidden="">(?:<!--\$-->|<!--/\$-->|\s)*</div>')
RE_LINK = re.compile(r'<link\b[^>]*>')


def strip(html):
    before = len(html)
    html = RE_NEXT_SCRIPT_SRC.sub('', html)
    html = RE_NEXT_PRELOAD.sub('', html)

    def inline(m):
        attrs, body = m.group(1) or '', m.group(2)
        if 'src=' in attrs or 'application/ld+json' in attrs:
            return m.group(0)
        if 'self.__next_f' in body or 'TURBOPACK' in body or 'id="_R_"' in attrs:
            return ''
        return m.group(0)

    html = RE_INLINE.sub(inline, html)
    html = RE_HIDDEN_BOUNDARY.sub('', html, count=1)

    # 같은 href 의 preload 중복 제거 (첫 번째만 유지)
    seen = set()

    def dedupe(m):
        tag = m.group(0)
        if 'rel="preload"' not in tag:
            return tag
        h = re.search(r'href="([^"]+)"', tag)
        if not h:
            return tag
        if h.group(1) in seen:
            return ''
        seen.add(h.group(1))
        return tag

    html = RE_LINK.sub(dedupe, html)
    return html, before - len(html)


total = 0
files = [f for f in glob.glob(os.path.join(OUT, '**', '*.html'), recursive=True)]
for f in files:
    src = open(f, encoding='utf-8').read()
    new, saved = strip(src)
    if saved:
        open(f, 'w', encoding='utf-8').write(new)
        total += saved
# 클라이언트 라우팅용 RSC 데이터 파일 — 런타임이 없으니 사용처 없음
removed = 0
for f in glob.glob(os.path.join(OUT, '**', '*.txt'), recursive=True):
    base = os.path.basename(f)
    if base == 'index.txt' or base.startswith('__next.'):
        os.remove(f)
        removed += 1
print(f'Next 런타임 제거: html {len(files)}개 · {total // 1024}KB 감소 · RSC txt {removed}개 삭제')
