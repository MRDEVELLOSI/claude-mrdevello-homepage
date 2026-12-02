import type { ReactNode } from 'react';
import HeadNodes from './HeadNodes';
import JsonLd from './JsonLd';
import { getPage, pageJsonLd, readHead } from '@/lib/pages';
import { orgJsonLd } from '@/lib/site';

function parseStyle(s: string | null) {
  if (!s) return undefined;
  const out: Record<string, string> = {};
  for (const decl of s.split(';')) {
    const [k, v] = decl.split(':').map((x) => x?.trim());
    if (k && v) out[k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
  }
  return out;
}

/** 페이지마다 html/body 클래스와 CSS 묶음이 달라 라우트 그룹별 루트 레이아웃으로 사용 */
export default function PageShell({ slug, children, extraHead }: { slug: string; children: ReactNode; extraHead?: ReactNode }) {
  const p = getPage(slug);
  return (
    <html lang="ko" className={p.htmlClass || undefined} style={parseStyle(p.htmlStyle)} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#ffffff" />
        <meta name="color-scheme" content="only light" />
        {/* 크롬·엣지·삼성 인터넷: 링크에 마우스를 올리거나 누르기 시작하면 다음 페이지를 미리 받아 둠 → 페이지 전환 즉시 */}
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/*.*' } }] }, eagerness: 'moderate' }] }) }} />
        <JsonLd data={orgJsonLd()} />
        {(() => { const ld = pageJsonLd(slug); return ld ? <JsonLd data={ld} /> : null; })()}
        <HeadNodes nodes={readHead(slug)} />
        {extraHead}
      </head>
      <body className={p.bodyClass || undefined} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
