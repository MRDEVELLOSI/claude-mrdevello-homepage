#!/usr/bin/env python3
"""홈 전용 대형 CSS(원본 사이트에서 가져온 Tailwind 번들 1.9MB 등)에서 실제로 쓰지 않는 규칙 제거.

보수적 규칙: 선택자 안의 클래스·ID 중 하나라도 '사이트 어디에도 없는' 것이 있을 때만 그 선택자를 지움.
 - :not() :where() :is() :has() :lang() 등 괄호 안의 클래스는 판단에서 제외(= 유지 쪽으로)
 - @font-face @keyframes @property 등 선택자가 없는 규칙은 전부 유지
 - 클래스 사용 여부는 본문 HTML·head·pages.json·src·public 의 모든 JS 문자열에서 수집
사용: python3 scripts/purge-css.py 입력.css 출력.css
"""
import glob, os, re, sys
import tinycss2

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src, dst = sys.argv[1], sys.argv[2]
corpus_files = (glob.glob(os.path.join(WEB, 'content', '*', '*.html')) + glob.glob(os.path.join(WEB, 'content', '*', '*.json'))
                + [os.path.join(WEB, 'content', 'pages.json')] + glob.glob(os.path.join(WEB, 'src', '**', '*.*'), recursive=True)
                + [f for f in glob.glob(os.path.join(WEB, 'public', '**', '*.js'), recursive=True) if '/_next/' not in f])
tokens = set()
for f in corpus_files:
    try:
        t = open(f, encoding='utf-8').read()
    except Exception:
        continue
    for tok in re.split(r'[\s"\'`<>=;{}(),\\]+', t):
        if tok:
            tokens.add(tok)
            for part in tok.split('.'):
                tokens.add(part)
            if tok.startswith('#'):
                tokens.add(tok[1:])

CLS = re.compile(r'([.#])((?:\\.|[^\s.#:\[\]>+~(),*\\])+)')


def strip_parens(sel):
    """괄호 () 와 속성 선택자 [] 안을 제거 — 단, 클래스 이름 속 이스케이프된 \\( \\[ 는 유지"""
    out, depth, i = [], 0, 0
    while i < len(sel):
        ch = sel[i]
        if ch == '\\' and i + 1 < len(sel):
            if depth == 0:
                out.append(sel[i:i + 2])
            i += 2
            continue
        if ch in '([':
            depth += 1
        elif ch in ')]':
            depth -= 1
        elif depth == 0:
            out.append(ch)
        i += 1
    return ''.join(out)


def split_list(sel):
    parts, depth, cur, i = [], 0, '', 0
    while i < len(sel):
        ch = sel[i]
        if ch == '\\' and i + 1 < len(sel):
            cur += sel[i:i + 2]
            i += 2
            continue
        if ch in '([':
            depth += 1
        elif ch in ')]':
            depth -= 1
        if ch == ',' and depth == 0:
            parts.append(cur)
            cur = ''
        else:
            cur += ch
        i += 1
    parts.append(cur)
    return parts


def used(sel):
    core = strip_parens(sel)
    for kind, name in CLS.findall(core):
        name = re.sub(r'\\(.)', r'\1', name)
        if name not in tokens:
            return False
    return True


stats = [0, 0]


def process(nodes):
    out = []
    for n in nodes:
        if n.type == 'qualified-rule':
            sel = tinycss2.serialize(n.prelude).strip()
            body = tinycss2.serialize(n.content)
            if '{' in body:  # 중첩 규칙은 그대로
                out.append(f'{sel}{{{body}}}')
                continue
            keep = [s for s in split_list(sel) if used(s)]
            stats[0] += 1
            if keep:
                out.append(f'{",".join(k.strip() for k in keep)}{{{body}}}')
            else:
                stats[1] += 1
        elif n.type == 'at-rule':
            kw = n.lower_at_keyword
            pre = tinycss2.serialize(n.prelude)
            if n.content is None:
                out.append(f'@{n.at_keyword}{pre};')
            elif kw in ('media', 'supports', 'layer', 'container', 'scope', 'document'):
                inner = process(tinycss2.parse_rule_list(n.content, skip_comments=True, skip_whitespace=True))
                if inner or kw == 'layer':
                    out.append(f'@{n.at_keyword}{pre}{{{"".join(inner)}}}')
            else:
                out.append(f'@{n.at_keyword}{pre}{{{tinycss2.serialize(n.content)}}}')
    return out


css = open(src, encoding='utf-8').read()
rules = tinycss2.parse_stylesheet(css, skip_comments=True, skip_whitespace=True)
res = ''.join(process(rules))
open(dst, 'w', encoding='utf-8').write(res)
print(f'{os.path.basename(src)}: {len(css)//1024}KB → {len(res)//1024}KB · 규칙 {stats[0]}개 중 {stats[1]}개 제거')
