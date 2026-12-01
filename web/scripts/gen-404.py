#!/usr/bin/env python3
"""빌드 후 out/404.html 을 한국어 안내 페이지로 교체 (Next 기본 404 는 영어 한 줄뿐).
검색 노출 제외(noindex), 주요 페이지 링크 제공 → 잘못 들어온 방문자·크롤러를 사이트 안으로 돌려보낸다."""
import os, sys, html
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'out')
links = [('/', '홈'), ('/mr-starter/', 'MR.STARTER · 서비스 기획'), ('/mr-pro/', 'MR.PRO · 턴키 개발'), ('/mr-team/', 'MR.TEAM · 개발팀 구독'),
         ('/mr-check/', 'MR.CHECK · 진단·개선'), ('/mr-booster/', 'MR.BOOSTER · AX 전환'), ('/portfolio/', '포트폴리오'), ('/inquiry/', '문의하기')]
li = ''.join(f'<li><a href="{h}">{html.escape(t)}</a></li>' for h, t in links)
page = f'''<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><meta name="color-scheme" content="only light"><title>페이지를 찾을 수 없어요 | 미스터디벨로</title>
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="preload" href="/assets/pretendard-variable.9599f12fd42f.woff2" as="font" type="font/woff2" crossorigin>
<style>@font-face{{font-family:Pretendard;src:url(/assets/pretendard-variable.9599f12fd42f.woff2) format("woff2");font-weight:100 900;font-display:swap}}
*{{box-sizing:border-box}}body{{margin:0;min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;font-family:Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#111;background:#fff;-webkit-text-size-adjust:100%;text-size-adjust:100%}}
main{{width:100%;max-width:560px;padding:48px 20px;text-align:center}}.c{{font-size:14px;font-weight:600;color:#7560c9;letter-spacing:.04em}}
h1{{margin:12px 0 0;font-size:34px;font-weight:700;line-height:1.3;letter-spacing:-.02em}}p{{margin:16px 0 0;font-size:16px;line-height:1.6;color:#555}}
ul{{list-style:none;margin:32px 0 0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px}}a{{display:block;padding:14px 12px;border-radius:12px;background:#f4f4f6;color:#111;font-size:14px;font-weight:600;text-decoration:none}}
a:hover,a:focus-visible{{background:#111;color:#fff}}li:first-child{{grid-column:1/-1}}li:first-child a{{background:#111;color:#fff}}
@media (min-width:768px){{h1{{font-size:48px}}}}</style></head>
<body><main><span class="c">404</span><h1>페이지를 찾을 수 없어요</h1><p>주소가 바뀌었거나 사라진 페이지예요.<br>아래에서 원하시는 곳으로 이동해 주세요.</p><ul>{li}</ul></main></body></html>
'''
for name in ('404.html', os.path.join('404', 'index.html')):
    f = os.path.join(OUT, name)
    if os.path.exists(f):
        open(f, 'w', encoding='utf-8').write(page)
print('404 페이지 교체 완료')
