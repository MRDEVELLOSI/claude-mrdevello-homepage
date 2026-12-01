#!/usr/bin/env python3
"""GEO(AI 답변 엔진)용 /llms.txt · /llms-full.txt 생성.

- llms.txt      : 회사 핵심 정보 + 전체 페이지 목록(링크·설명). AI가 사이트를 빠르게 파악하는 안내서.
- llms-full.txt : 전 페이지 본문을 마크다운으로 변환해 한 파일로 묶은 전문. 화면 HTML(content/*/body.html)에서 자동 생성 → 화면과 항상 일치.

빌드 전에 실행 (publish-root.sh 에서 호출). SITE_URL 은 NEXT_PUBLIC_SITE_URL 환경변수 → 없으면 https://mrdevello.com
"""
import html
import json
import os
import re
from html.parser import HTMLParser

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = (os.environ.get('NEXT_PUBLIC_SITE_URL') or 'https://mrdevello.com').rstrip('/')
pages = json.load(open(os.path.join(WEB, 'content', 'pages.json'), encoding='utf-8'))

SKIP_TAGS = {'script', 'style', 'svg', 'noscript', 'template', 'video', 'audio', 'iframe', 'canvas', 'dialog', 'button', 'form', 'select', 'textarea', 'input'}
BLOCK = {'p', 'div', 'section', 'article', 'header', 'footer', 'main', 'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'table', 'tr', 'figure', 'figcaption', 'blockquote', 'details', 'summary', 'aside', 'nav'}


class MD(HTMLParser):
    """본문 HTML → 읽기용 마크다운 (헤더 메뉴·푸터·스크립트·숨김 요소 제외)"""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out, self.stack, self.skip, self.buf = [], [], 0, ''

    def _flush(self):
        t = re.sub(r'\s+', ' ', self.buf).strip()
        if t:
            self.out.append(t)
        self.buf = ''

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = a.get('class') or ''
        hidden = (a.get('aria-hidden') == 'true' or 'hidden' in a or a.get('id') == 'contentful-header'
                  or 'devello-site-header' in cls or 'mr-footer' in cls or '-skip' in cls or 'sw-dots' in cls or tag == 'footer'
                  or (a.get('style') or '').replace(' ', '').find('display:none') >= 0)
        void = tag in ('br', 'img', 'hr', 'meta', 'link', 'source', 'input', 'wbr')
        if self.skip or tag in SKIP_TAGS or hidden:
            if not void:
                self.skip += 1
                self.stack.append((tag, True))
            return
        if tag == 'br':
            self.buf += ' '
            return
        if void:
            return
        self.stack.append((tag, False))
        if tag in ('h1', 'h2', 'h3', 'h4') or tag in BLOCK:
            self._flush()
        if tag in ('h1', 'h2', 'h3', 'h4'):
            self.buf = '#' * (int(tag[1]) + 1) + ' '
        elif tag in ('li', 'dt'):
            self.buf = '- '
        elif tag == 'summary':
            self.buf = 'Q. '

    def handle_endtag(self, tag):
        # 짝이 맞는 가장 가까운 열린 태그까지 닫음
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                for t, sk in self.stack[i:]:
                    if sk:
                        self.skip -= 1
                del self.stack[i:]
                break
        else:
            return
        if self.skip:
            return
        if tag in ('h1', 'h2', 'h3', 'h4') or tag in BLOCK:
            self._flush()

    def handle_data(self, data):
        if not self.skip:
            self.buf += data

    def text(self):
        self._flush()
        lines, prev = [], None
        for line in self.out:
            if line in ('-', 'Q.') or line == prev:
                continue
            if line.startswith('#'):
                lines.append('')
            lines.append(line)
            prev = line
        return '\n'.join(lines).strip()


def body_md(slug):
    src = open(os.path.join(WEB, 'content', slug, 'body.html'), encoding='utf-8').read().replace('{{SITE_URL}}', SITE)
    m = MD()
    m.feed(src)
    return m.text()


def title_of(p):
    return p['title'].split(' | ')[0].strip()


svc = [p for p in pages if p['route'].startswith('/mr-')]
intro = [p for p in pages if p['route'].startswith('/intro/')]
pf = [p for p in pages if p['route'].startswith('/portfolio/') and p['route'] != '/portfolio/']
etc = [p for p in pages if p['slug'] in ('portfolio', 'content', 'inquiry')]
home = next(p for p in pages if p['route'] == '/')

L = []
L.append('# 미스터디벨로 (MR.DEVELLO)')
L.append('')
L.append('> 기획·디자인·개발을 한 팀이 전담하는 턴키 방식의 IT 외주 개발사입니다. "의뢰한 대로가 아닌, 의도한 대로" 앱·웹 서비스를 만듭니다.')
L.append('')
L.append(home['description'])
L.append('')
L.append('## 회사 정보')
L.append('- 회사명: 미스터 디벨로 (미스터디벨로, MR.DEVELLO)')
L.append('- 대표: 송익주')
L.append('- 주소: 서울 마포구 동교로 156-4 B1')
L.append('- 이메일: contact@mrdevello.com')
L.append('- 전화: 070-8860-0092')
L.append('- 사업자등록번호: 507-87-02801')
L.append(f'- 웹사이트: {SITE}/')
L.append('- 유튜브: https://www.youtube.com/@mr.devello')
L.append('- 블로그: https://blog.naver.com/mrdevello')
L.append('- 인스타그램: https://www.instagram.com/mr.devello/')
L.append('- 스레드: https://www.threads.com/@mr.devello')
L.append('')
L.append('## 홈')
L.append(f'- [미스터디벨로 홈]({SITE}/): {home["description"]}')
L.append('')
L.append('## 서비스')
for p in svc:
    L.append(f'- [{title_of(p)}]({SITE}{p["route"]}): {p["description"]}')
L.append('')
L.append('## 회사 소개')
for p in intro:
    L.append(f'- [{title_of(p)}]({SITE}{p["route"]}): {p["description"]}')
L.append('')
L.append('## 포트폴리오 · 콘텐츠 · 문의')
for p in etc:
    L.append(f'- [{title_of(p)}]({SITE}{p["route"]}): {p["description"]}')
L.append('')
L.append('## 포트폴리오 사례')
for p in pf:
    L.append(f'- [{title_of(p)}]({SITE}{p["route"]}): {p["description"]}')
L.append('')
L.append('## 더 읽기')
L.append(f'- [전체 본문 (llms-full.txt)]({SITE}/llms-full.txt): 모든 페이지의 본문을 마크다운으로 모은 파일')
L.append(f'- [사이트맵]({SITE}/sitemap.xml)')
open(os.path.join(WEB, 'public', 'llms.txt'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')

F = ['# 미스터디벨로 (MR.DEVELLO) — 전체 본문', '', f'> 출처: {SITE}/ · 각 페이지 본문을 마크다운으로 변환해 모았습니다.', '']
order = [home] + svc + intro + etc + pf
for p in order:
    F.append('---')
    F.append('')
    F.append(f'# {html.unescape(p["title"])}')
    F.append(f'URL: {SITE}{p["route"]}')
    F.append('')
    F.append(p['description'])
    F.append('')
    F.append(body_md(p['slug']))
    F.append('')
open(os.path.join(WEB, 'public', 'llms-full.txt'), 'w', encoding='utf-8').write('\n'.join(F) + '\n')
print(f'llms.txt {len(L)} lines · llms-full.txt {sum(len(x) for x in F)//1000}KB · {len(order)} pages · {SITE}')
