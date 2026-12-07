#!/usr/bin/env python3
"""빌드 후 out/404.html 을 한국어 안내 페이지로 교체 (Next 기본 404 는 영어 한 줄뿐).
시안 'A · 길 잃은 페이지(이정표)' — 컬러 404 + 나침반 3D, 요청 주소 표시, 홈·포트폴리오·서비스 5종 바로가기.
검색 노출 제외(noindex). PC(1024+)·태블릿(768~1023)·모바일(~767) 반응형."""
import os, re, sys, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'out')

# 헤더 로고: 메인 헤더와 같은 SVG
home = open(os.path.join(ROOT, 'content', 'home', 'body.html'), encoding='utf-8').read()
logo = re.search(r'class="devello-header-logo"[^>]*>(<svg.*?</svg>)', home, re.S).group(1)
logo = re.sub(r'\s(class|width|height|xmlns)="[^"]*"', '', logo).replace('<svg', '<svg aria-hidden="true"', 1)

NAV = [('/intro/why/', 'ABOUT'), ('/mr-starter/', 'SERVICE'), ('/portfolio/', 'PORTFOLIO'), ('/content/', 'CONTENT')]
SERVICES = [  # (경로, 상품명, 설명, 점 색, 배경 tint)
    ('/mr-starter/', 'MR.STARTER', '서비스 기획', '#A76EF8', '#F4EEFE'),
    ('/mr-pro/', 'MR.PRO', '턴키 개발', '#10A0E8', '#E2F4FC'),
    ('/mr-team/', 'MR.TEAM', '개발팀 구독', '#FC6C28', '#FFEDE5'),
    ('/mr-check/', 'MR.CHECK', '진단·개선', '#04B84C', '#E1F6EA'),
    ('/mr-booster/', 'MR.BOOSTER', 'AX 전환', '#FCD448', '#FFF6D6'),
]
nav = ''.join(f'<a href="{h}">{t}</a>' for h, t in NAV)
chips = ''.join(
    f'<a class="chip" href="{h}" style="--dot:{d};--bg:{bg}"><i></i><span><span class="pn">{html.escape(n)} · </span>{html.escape(t)}</span></a>'
    for h, n, t, d, bg in SERVICES)

ICON = '/assets/icons3d'
CSS = '''@font-face{font-family:Pretendard;src:url(/assets/pretendard-variable.9599f12fd42f.woff2) format("woff2");font-weight:100 900;font-display:swap}
*{box-sizing:border-box}
html,body{margin:0}
html{overflow-x:clip}
body{min-height:100vh;min-height:100dvh;display:flex;flex-direction:column;font-family:Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#111;background:#fff;letter-spacing:-.03em;-webkit-text-size-adjust:100%;text-size-adjust:100%;overflow-x:hidden}
a{color:inherit;text-decoration:none}
a:focus-visible{outline:2px solid #10A0E8;outline-offset:3px}
.hd{position:sticky;top:0;z-index:10;display:flex;align-items:center;justify-content:space-between;gap:24px;height:64px;padding:0 max(40px,calc((100% - 1280px)/2));background:#fff;border-bottom:1px solid #E5E5E5}
.logo{display:flex;color:#111}.logo svg{width:174px;height:auto}
.nav{display:flex;gap:40px;font-size:14px;font-weight:600}.nav a:hover{color:#10A0E8}
.cta{display:flex;align-items:center;height:40px;padding:0 20px;border-radius:999px;background:#111;color:#fff;font-size:14px;font-weight:700;white-space:nowrap}
.cta:hover{background:#333}
main{position:relative;flex:1 0 auto;display:flex;align-items:center;justify-content:center;width:100%;max-width:1200px;margin:0 auto;padding:56px 40px 72px;min-height:calc(100vh - 64px);min-height:calc(100dvh - 64px)}
.in{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;text-align:center;width:100%}
.eb{display:inline-flex;align-items:center;gap:8px;height:30px;padding:0 14px;border-radius:999px;background:#E2F4FC;font-size:14px;font-weight:600}
.eb i,.chip i{width:8px;height:8px;border-radius:50%;background:#10A0E8;flex:none}
.big{display:flex;align-items:center;justify-content:center;gap:24px;margin-top:28px;font-size:260px;font-weight:700;line-height:1;letter-spacing:-.06em}
.big .b{color:#10A0E8}.big .o{color:#FC6C28}
.disc{display:flex;align-items:center;justify-content:center;width:220px;height:220px;border-radius:50%;background:#FCD448;flex:none}
.disc img{width:170px;height:170px;animation:sway 4s ease-in-out infinite}
h1{margin:36px 0 0;font-size:64px;font-weight:700;line-height:1.2;letter-spacing:-.05em;word-break:keep-all}
.mk{background:#FCD448;border-radius:5px;padding:0 .1em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.lead{margin:20px 0 0;font-size:18px;line-height:1.65;color:#555;word-break:keep-all}
.url{display:inline-flex;align-items:center;gap:10px;max-width:100%;height:40px;margin-top:24px;padding:0 18px;border-radius:999px;background:#FBFBFB;border:1px solid #E5E5E5;font-size:14px;color:#888}
.url b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;color:#111}
.url span{flex:none}
.url[hidden]{display:none}
.br-t{display:none}
.btns{display:flex;gap:12px;margin-top:32px}
.btn{display:flex;align-items:center;justify-content:center;height:56px;padding:0 32px;border-radius:999px;font-size:18px;font-weight:700;transition:background .2s,border-color .2s}
.btn.p{background:#111;color:#fff}.btn.p:hover{background:#333}
.btn.s{background:#fff;border:1px solid #E5E5E5}.btn.s:hover{border-color:#111}
.chips{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:48px}
.chip{display:flex;align-items:center;gap:8px;height:46px;padding:0 20px;border-radius:999px;background:var(--bg);font-size:14px;font-weight:600;transition:transform .2s}
.chip i{background:var(--dot)}.chip:hover{transform:translateY(-2px)}
.fl{position:absolute;pointer-events:none;user-select:none}
.f1{left:clamp(-120px,calc((1200px - 100vw)/2 + 16px),16px);top:52%;width:220px;height:220px;--r:-8deg;transform:rotate(-8deg);animation:float 6s ease-in-out infinite}
.f2{right:clamp(-80px,calc((1200px - 100vw)/2 + 16px),16px);top:120px;width:170px;height:170px;--r:10deg;transform:rotate(10deg);animation:float 7s ease-in-out -2s infinite}
.dt{position:absolute;border-radius:50%;pointer-events:none}
.d1{left:60px;top:110px;width:18px;height:18px;background:#A76EF8}
.d2{right:110px;top:62%;width:26px;height:26px;border-radius:8px;background:#04B84C;transform:rotate(18deg)}
.d3{left:230px;top:220px;width:14px;height:14px;background:#F75C66}
.d4{right:120px;bottom:200px;width:16px;height:16px;background:#10A0E8}
@keyframes float{0%,100%{transform:translateY(0) rotate(var(--r))}50%{transform:translateY(-14px) rotate(var(--r))}}
@keyframes sway{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(12deg)}}
@media (prefers-reduced-motion:reduce){.fl,.disc img{animation:none}.chip{transition:none}}
/* 노트북 등 낮은 PC 화면: 한 화면에 들어오게 */
@media (min-width:1024px) and (max-height:960px){
main{padding:32px 40px 40px}
.big{margin-top:20px;font-size:200px}.disc{width:170px;height:170px}.disc img{width:130px;height:130px}
h1{margin-top:28px;font-size:56px}.lead{margin-top:14px;font-size:16px}
.url{margin-top:18px}.btns{margin-top:24px}.chips{margin-top:32px}
}
/* 태블릿 768~1023 */
@media (max-width:1023px){
.hd{padding:0 24px}.logo svg{width:138px}.nav{display:none}
main{padding:48px 24px 64px}
.big{gap:16px;font-size:180px}.disc{width:160px;height:160px}.disc img{width:124px;height:124px}
h1{margin-top:32px;font-size:48px}.br-t{display:inline}.lead{font-size:16px}
.f1{left:14px;width:140px;height:140px;top:58%}.f2{right:14px;width:110px;height:110px;top:80px}
.d3{left:120px;top:180px}.d4{right:140px}
}
/* 모바일 ~767 */
@media (max-width:767px){
.hd{padding:0 20px}.logo svg{width:112px}.cta{height:36px;padding:0 14px;font-size:12px}
main{padding:36px 20px 48px;align-items:flex-start}
.eb{height:28px;font-size:12px}
.big{gap:10px;margin-top:20px;font-size:112px}.disc{width:96px;height:96px}.disc img{width:74px;height:74px}
h1{margin-top:24px;font-size:30px;line-height:1.3}
.lead{margin-top:12px;font-size:14px}
.url{height:36px;margin-top:20px;padding:0 14px;font-size:12px}
.btns{width:100%;max-width:400px;gap:8px;margin-top:24px}
.btn{flex:1 1 0;height:48px;padding:0 12px;font-size:16px}
.chips{gap:8px;margin-top:32px;max-width:340px}
.chip{height:38px;padding:0 14px;font-size:12px}.chip .pn{display:none}
.f1{left:8px;top:10px;width:66px;height:66px}
.f2{right:8px;top:12px;width:72px;height:72px}
.d1{display:none}.d2{right:28px;top:auto;bottom:70px;width:16px;height:16px;border-radius:5px}
.d3,.d4{display:none}
.d2{right:20px;bottom:auto;top:240px}
}
@media (max-width:359px){.big{font-size:92px}.disc{width:80px;height:80px}.disc img{width:62px;height:62px}h1{font-size:26px}.btn{font-size:14px}}'''

JS = '''(function(){var b=document.getElementById('req');if(!b)return;var p=location.pathname+location.search;
try{p=decodeURIComponent(p)}catch(e){}if(p&&p!=='/404.html'&&p!=='/404/'){b.textContent=p;b.parentNode.hidden=false}})();'''

page = f'''<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><meta name="color-scheme" content="only light"><meta name="theme-color" content="#ffffff"><title>페이지를 찾을 수 없어요 | 미스터디벨로</title>
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="preload" href="/assets/pretendard-variable.9599f12fd42f.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{ICON}/startup/startup-compass.webp" as="image">
<style>{CSS}</style></head>
<body>
<header class="hd"><a class="logo" href="/" aria-label="미스터디벨로 홈">{logo}</a><nav class="nav" aria-label="주요 메뉴">{nav}</nav><a class="cta" href="/inquiry/">CONTACT US</a></header>
<main>
<img class="fl f1" src="{ICON}/planning/planning-signpost.webp" alt="" width="360" height="360" aria-hidden="true">
<img class="fl f2" src="{ICON}/planning/planning-question-bubble.webp" alt="" width="360" height="360" aria-hidden="true">
<span class="dt d1" aria-hidden="true"></span><span class="dt d2" aria-hidden="true"></span><span class="dt d3" aria-hidden="true"></span><span class="dt d4" aria-hidden="true"></span>
<div class="in">
<span class="eb"><i></i>404 · PAGE NOT FOUND</span>
<div class="big" aria-hidden="true"><span class="b">4</span><span class="disc"><img src="{ICON}/startup/startup-compass.webp" alt="" width="360" height="360"></span><span class="o">4</span></div>
<h1>찾으시는 페이지가<br class="br-t"> <span class="mk">길을 잃었어요</span></h1>
<p class="lead">주소가 바뀌었거나 사라진 페이지예요.<br>대신 의도하신 곳으로 바로 안내해 드릴게요.</p>
<p class="url" hidden><span>요청하신 주소</span><b id="req"></b></p>
<div class="btns"><a class="btn p" href="/">홈으로 가기</a><a class="btn s" href="/portfolio/">포트폴리오 보기</a></div>
<nav class="chips" aria-label="서비스 바로가기">{chips}</nav>
</div>
</main>
<script>{JS}</script>
</body></html>
'''
for name in ('404.html', os.path.join('404', 'index.html')):
    f = os.path.join(OUT, name)
    if os.path.exists(f):
        open(f, 'w', encoding='utf-8').write(page)
print('404 페이지 교체 완료')
