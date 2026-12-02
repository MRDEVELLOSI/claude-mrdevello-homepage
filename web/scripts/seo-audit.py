#!/usr/bin/env python3
"""빌드 산출물 SEO·GEO 전수 검사. 사용: python3 scripts/seo-audit.py [out 경로] [--prod]
--prod : 운영 빌드(SITE_INDEXABLE=true) 기준으로 robots·index 여부까지 검사.
실패 항목이 있으면 종료 코드 1."""
import glob
import html
import json
import os
import re
import sys
from html.parser import HTMLParser

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
OUT = args[0] if args else os.path.join(WEB, 'out')
PROD = '--prod' in sys.argv
pages = json.load(open(os.path.join(WEB, 'content', 'pages.json'), encoding='utf-8'))
fails, warns = [], []


def fail(route, msg):
    fails.append(f'{route}: {msg}')


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.h, self.imgs, self.ld, self.meta, self.links = [], [], [], {}, []
        self.cur = self.inld = None
        self.buf = self.txt = ''
        self.title = ''
        self.intitle = False
        self.details = 0

    def handle_starttag(self, t, a):
        a = dict(a)
        if t in ('h1', 'h2', 'h3', 'h4', 'h5', 'h6'):
            self.cur, self.txt = t, ''
        if t == 'img':
            self.imgs.append(a)
        if t == 'script' and a.get('type') == 'application/ld+json':
            self.inld, self.buf = True, ''
        if t == 'meta':
            k = a.get('name') or a.get('property')
            if k:
                self.meta.setdefault(k, []).append(a.get('content', ''))
        if t == 'link':
            self.links.append(a)
        if t == 'title':
            self.intitle = True
        if t == 'details' and 'devello-nav' not in (a.get('class') or ''):
            self.details += 1

    def handle_endtag(self, t):
        if t == self.cur:
            self.h.append(t)
            self.cur = None
        if t == 'script' and self.inld:
            self.ld.append(self.buf)
            self.inld = None
        if t == 'title':
            self.intitle = False

    def handle_data(self, d):
        if self.inld:
            self.buf += d
        if self.intitle:
            self.title += d


site = None
seen_titles, seen_desc = {}, {}
for p in pages:
    r = p['route']
    f = os.path.join(OUT, r.strip('/'), 'index.html') if r != '/' else os.path.join(OUT, 'index.html')
    t = open(f, encoding='utf-8').read()
    a = P()
    a.feed(t)
    title = a.title.strip()
    desc = (a.meta.get('description') or [''])[0]
    can = [l.get('href') for l in a.links if l.get('rel') == 'canonical']
    if not title or not (10 <= len(title) <= 60):
        fail(r, f'title 길이 {len(title)}')
    if not (50 <= len(desc) <= 160):
        fail(r, f'description 길이 {len(desc)}')
    if title in seen_titles:
        fail(r, f'title 중복 ({seen_titles[title]})')
    if desc in seen_desc:
        fail(r, f'description 중복 ({seen_desc[desc]})')
    seen_titles[title], seen_desc[desc] = r, r
    if len(can) != 1 or not can[0].startswith('http') or not can[0].endswith(r):
        fail(r, f'canonical {can}')
    else:
        site = site or can[0][: -len(r)] if r != '/' else can[0][:-1]
    langs = {l.get('hrefLang') or l.get('hreflang') for l in a.links if l.get('rel') == 'alternate'}
    if not {'ko-KR', 'x-default'} <= langs:
        fail(r, f'hreflang {langs}')
    for k in ('og:title', 'og:description', 'og:url', 'og:image', 'og:locale', 'og:site_name', 'og:type', 'twitter:card'):
        if k not in a.meta:
            fail(r, f'{k} 없음')
    og = (a.meta.get('og:image') or [''])[0]
    ogp = re.sub(r'^https?://[^/]+', '', og)
    if not os.path.isfile(os.path.join(OUT, ogp.lstrip('/'))):
        fail(r, f'og:image 파일 없음 {ogp}')
    robots = (a.meta.get('robots') or [''])[0]
    if PROD and 'noindex' in robots:
        fail(r, 'noindex (운영 빌드)')
    if not PROD and 'noindex' not in robots:
        fail(r, '개발 빌드인데 index 허용')
    # JSON-LD
    types = []
    defined, refs = set(), []

    def scan(v):
        if isinstance(v, dict):
            if set(v.keys()) == {'@id'}:
                refs.append(v['@id'])
            elif '@id' in v:
                defined.add(v['@id'])
            if v.get('@type') == 'Organization' and '@id' not in v and re.search(r'미스터\s?디벨로|MR\.DEVELLO', str(v.get('name', ''))):
                fail(r, f'회사 엔티티 중복(@id 미참조) {v.get("name")}')
            for x in v.values():
                scan(x)
        elif isinstance(v, list):
            for x in v:
                scan(x)
    for j in a.ld:
        try:
            d = json.loads(j)
        except Exception as e:
            fail(r, f'JSON-LD 파싱 실패 {e}')
            continue
        g = d.get('@graph', [d]) if isinstance(d, dict) else d
        scan(g)
        for x in g:
            types.append(x.get('@type'))
            if x.get('@type') in ('WebPage', 'AboutPage', 'ContactPage', 'CollectionPage'):
                if not x.get('isPartOf'):
                    fail(r, f'{x["@type"]} isPartOf 없음')
                if r != '/' and not x.get('breadcrumb'):
                    fail(r, f'{x["@type"]} breadcrumb 연결 없음')
                if x.get('description') != desc:
                    fail(r, f'{x["@type"]} description ≠ meta description')
            for k, v in x.items():
                if k in ('url', 'item') and isinstance(v, str) and not v.startswith('http'):
                    fail(r, f'JSON-LD 상대 URL {k}={v}')
            if x.get('@type') == 'FAQPage':
                n = len(x['mainEntity'])
                if n != a.details:
                    fail(r, f'FAQPage {n}개 ≠ 화면 FAQ {a.details}개')
    for ref in refs:
        if ref not in defined:
            fail(r, f'끊어진 @id 참조 {ref}')
    for need in ('ProfessionalService', 'WebSite'):
        if need not in types:
            fail(r, f'{need} 없음')
    if not set(types) & {'WebPage', 'AboutPage', 'ContactPage', 'CollectionPage'}:
        fail(r, f'WebPage 계열 없음 {types}')
    if r != '/' and 'BreadcrumbList' not in types:
        fail(r, 'BreadcrumbList 없음')
    if r.startswith('/mr-') and 'FAQPage' not in types:
        fail(r, 'FAQPage 없음')
    # 본문
    if a.h.count('h1') != 1:
        fail(r, f'h1 {a.h.count("h1")}개')
    lv = [int(x[1]) for x in a.h]
    sk = sum(1 for i in range(1, len(lv)) if lv[i] - lv[i - 1] > 1)
    if sk:
        fail(r, f'제목 단계 건너뜀 {sk}건')
    noalt = [i.get('src') for i in a.imgs if 'alt' not in i]
    if noalt:
        fail(r, f'alt 없는 이미지 {len(noalt)}')
    if '/_next/static/' in t or 'self.__next_f' in t:
        fail(r, 'Next 런타임 잔존')
    if 'text/markdown' not in t:
        fail(r, 'markdown alternate 없음')
    nodim = [i for i in a.imgs if not (i.get('width') and i.get('height')) and (i.get('src') or '').startswith('/') and not (i.get('src') or '').endswith('.svg')]
    if nodim:
        warns.append(f'{r}: 크기 속성 없는 로컬 이미지 {len(nodim)}')

# sitemap
sm = open(os.path.join(OUT, 'sitemap.xml'), encoding='utf-8').read()
locs = re.findall(r'<loc>(.*?)</loc>', sm)
if len(locs) != len(pages):
    fail('sitemap', f'loc {len(locs)} ≠ 페이지 {len(pages)}')
mods = set(re.findall(r'<lastmod>(.*?)</lastmod>', sm))
if len(mods) < 2:
    warns.append('sitemap: lastmod 가 전부 같음 (전 페이지 본문이 한 커밋에서 바뀐 경우 정상)')
if sm.count('<image:loc>') < len(pages):
    fail('sitemap', '이미지 항목 부족')
rb = open(os.path.join(OUT, 'robots.txt'), encoding='utf-8').read()
if PROD:
    for bot in ('GPTBot', 'ClaudeBot', 'PerplexityBot', 'Yeti', 'Googlebot'):
        if bot not in rb:
            fail('robots', f'{bot} 없음')
    if 'Sitemap:' not in rb:
        fail('robots', 'Sitemap 없음')
elif 'Disallow: /' not in rb:
    fail('robots', '개발 빌드인데 차단 아님')
# llms
for name in ('llms.txt', 'llms-full.txt'):
    fp = os.path.join(OUT, name)
    if not os.path.isfile(fp):
        fail('llms', f'{name} 없음')
llms = open(os.path.join(OUT, 'llms.txt'), encoding='utf-8').read()
for p in pages:
    if f'{p["route"]})' not in llms:
        fail('llms', f'{p["route"]} 링크 없음')
nf = open(os.path.join(OUT, '404.html'), encoding='utf-8').read()
if 'noindex' not in nf or '찾을 수 없' not in nf:
    fail('404', '한국어 noindex 404 아님')

print(f'검사 페이지 {len(pages)}개 · 실패 {len(fails)} · 경고 {len(warns)}')
for x in fails:
    print('  ✗', x)
for x in warns[:15]:
    print('  △', x)
sys.exit(1 if fails else 0)
