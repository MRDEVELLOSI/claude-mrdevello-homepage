import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import registry from '../../content/pages.json';
import { BASE_KEYWORDS, DEFAULT_OG, INDEXABLE, OG_SITE_NAME, SITE_NAME, SITE_URL, VERIFICATION } from './site';

export type PageEntry = {
  slug: string;
  route: string;
  title: string;
  description: string;
  ogImage: string | null;
  icon: string | null;
  bodyClass: string;
  htmlClass: string;
  htmlStyle: string | null;
};
export type HeadNode = { tag: string; attrs: Record<string, string>; inner: string | null };

const CONTENT_DIR = path.join(process.cwd(), 'content');
const withSiteUrl = (s: string) => s.replaceAll('{{SITE_URL}}', SITE_URL);

export const pages = registry as PageEntry[];

export function getPage(slug: string): PageEntry {
  const p = pages.find((x) => x.slug === slug);
  if (!p) throw new Error(`unknown page: ${slug}`);
  return p;
}

/** 페이지 본문 HTML (빌드 시점에 읽어 정적 HTML 로 박힘) */
export function readBody(slug: string): string {
  return withSiteUrl(fs.readFileSync(path.join(CONTENT_DIR, slug, 'body.html'), 'utf8'));
}

/** 페이지별 <head> 리소스(CSS·JS·JSON-LD) */
export function readHead(slug: string): HeadNode[] {
  const nodes = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, slug, 'head.json'), 'utf8')) as HeadNode[];
  return nodes.map((n) => {
    if (n.inner == null) return { ...n, inner: null };
    const inner = withSiteUrl(n.inner);
    if (n.tag === 'script' && n.attrs.type === 'application/ld+json') return { ...n, inner: normalizeLd(inner, slug) };
    return { ...n, inner };
  });
}

/** 페이지에 원래 있던 JSON-LD 정리: 상대 URL → 절대 URL, 회사 정보는 공통 회사 @id 로 연결, 서비스에 @id 부여 */
function normalizeLd(json: string, slug: string): string {
  let data: unknown;
  try { data = JSON.parse(json); } catch { return json; }
  const url = SITE_URL + getPage(slug).route;
  const ORG_ID = { '@id': `${SITE_URL}/#organization` };
  const isOurOrg = (o: Record<string, unknown>) => o['@type'] === 'Organization' && typeof o.name === 'string' && /미스터\s?디벨로|MR\.DEVELLO/i.test(o.name as string);
  const walk = (v: unknown, key = ''): unknown => {
    if (Array.isArray(v)) return v.map((x) => walk(x, key));
    if (v && typeof v === 'object') {
      const o = v as Record<string, unknown>;
      if (key && key !== '@graph' && isOurOrg(o)) return ORG_ID;
      const out: Record<string, unknown> = {};
      for (const [k, x] of Object.entries(o)) out[k] = walk(x, k);
      if (out['@type'] === 'Service' && !out['@id']) out['@id'] = `${url}#service`;
      if (out['@type'] === 'WebPage' || out['@type'] === 'AboutPage' || out['@type'] === 'ContactPage' || out['@type'] === 'CollectionPage') {
        if (!out['@id']) out['@id'] = `${url}#webpage`;
        out.description = getPage(slug).description;
        if (!out.inLanguage) out.inLanguage = 'ko-KR';
        if (!out.isPartOf) out.isPartOf = { '@id': `${SITE_URL}/#website` };
        if (getPage(slug).route !== '/' && !out.breadcrumb) out.breadcrumb = { '@id': `${url}#breadcrumb` };
      }
      if (out['@type'] === 'BreadcrumbList') {
        if (!out['@id']) out['@id'] = `${url}#breadcrumb`;
        const items = out.itemListElement as Record<string, unknown>[] | undefined;
        if (Array.isArray(items) && items[0] && items[0].position === 1) items[0].name = '홈';
      }
      return out;
    }
    if (typeof v === 'string' && (key === 'url' || key === 'item' || key === '@id' || key === 'image') && v.startsWith('/')) return SITE_URL + v;
    if (typeof v === 'string' && (key === 'url' || key === 'item') && v.startsWith('https://mrdevello.com')) return v.replace('https://mrdevello.com', SITE_URL);
    return v;
  };
  return JSON.stringify(walk(data));
}

/** 페이지 head 의 JSON-LD 에 이미 있는 @type 목록 */
function existingLdTypes(slug: string): Set<string> {
  const types = new Set<string>();
  const nodes = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, slug, 'head.json'), 'utf8')) as HeadNode[];
  for (const n of nodes) {
    if (n.tag !== 'script' || n.attrs.type !== 'application/ld+json' || !n.inner) continue;
    try {
      const d = JSON.parse(n.inner);
      const g = Array.isArray(d) ? d : d['@graph'] ?? [d];
      for (const x of g) if (x && x['@type']) types.add(String(x['@type']));
    } catch { /* 무시 */ }
  }
  return types;
}

const decode = (s: string) => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'");
const textOf = (html: string) => decode(html.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/** 화면에 보이는 FAQ(<details><summary>질문</summary>답변</details>)를 본문에서 그대로 추출 → 화면과 schema 가 항상 일치 */
export function extractFaq(slug: string): { q: string; a: string }[] {
  const html = readBody(slug);
  const out: { q: string; a: string }[] = [];
  const re = /<details(?![^>]*devello-nav)[^>]*>([\s\S]*?)<\/details>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const s = /<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*)/.exec(m[1]);
    if (!s) continue;
    const q = textOf(s[1]).replace(/[＋+]\s*$/, '').trim();
    const a = textOf(s[2]);
    if (q.includes('?') && a.length > 5) out.push({ q, a });
  }
  return out;
}

function crumbs(slug: string): { name: string; url: string }[] {
  const p = getPage(slug);
  const home = { name: '홈', url: `${SITE_URL}/` };
  if (p.route === '/') return [home];
  const name = p.title.split(' | ')[0].split(' · ')[0].trim();
  const list = [home];
  if (p.route.startsWith('/portfolio/') && p.route !== '/portfolio/') list.push({ name: '포트폴리오', url: `${SITE_URL}/portfolio/` });
  list.push({ name, url: SITE_URL + p.route });
  return list;
}

/** 페이지별 추가 JSON-LD: WebPage(없을 때) · BreadcrumbList(없을 때) · FAQPage */
export function pageJsonLd(slug: string) {
  const p = getPage(slug);
  const url = SITE_URL + p.route;
  const has = existingLdTypes(slug);
  const graph: Record<string, unknown>[] = [];
  const pageTypes = ['WebPage', 'AboutPage', 'ContactPage', 'CollectionPage', 'FAQPage'];
  const ogImg = SITE_URL + (p.ogImage ?? portfolioImage(slug) ?? DEFAULT_OG.url);
  if (![...has].some((t) => pageTypes.includes(t))) {
    graph.push({
      '@type': 'WebPage', '@id': `${url}#webpage`, url, name: p.title, description: p.description, inLanguage: 'ko-KR',
      isPartOf: { '@id': `${SITE_URL}/#website` }, about: { '@id': `${SITE_URL}/#organization` },
      primaryImageOfPage: { '@type': 'ImageObject', url: ogImg },
      ...(p.route !== '/' ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
      ...(has.has('Service') ? { mainEntity: { '@id': `${url}#service` } } : {}),
    });
  }
  if (p.route !== '/' && !has.has('BreadcrumbList')) {
    graph.push({
      '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
      itemListElement: crumbs(slug).map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })),
    });
  }
  const faq = extractFaq(slug);
  if (faq.length >= 2) {
    graph.push({
      '@type': 'FAQPage', '@id': `${url}#faq`, url, inLanguage: 'ko-KR', isPartOf: { '@id': `${SITE_URL}/#website` },
      mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  }
  return graph.length ? { '@context': 'https://schema.org', '@graph': graph } : null;
}

/** 포트폴리오 상세 대표 이미지(본문 schema 의 image) → OG 이미지로 사용 */
export function portfolioImage(slug: string): string | null {
  if (!slug.startsWith('portfolio-')) return null;
  const nodes = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, slug, 'head.json'), 'utf8')) as HeadNode[];
  for (const n of nodes) {
    if (n.tag !== 'script' || n.attrs.type !== 'application/ld+json' || !n.inner) continue;
    const m = /"image"\s*:\s*"\{\{SITE_URL\}\}([^"]+)"/.exec(n.inner) || /"image"\s*:\s*"(\/[^"]+)"/.exec(n.inner);
    if (m && fs.existsSync(path.join(process.cwd(), 'public', m[1].split('?')[0]))) return m[1];
  }
  return null;
}

/** 페이지별 검색 키워드 (공통 키워드 BASE_KEYWORDS 뒤에 붙음) */
const KEYWORDS: Record<string, string[]> = {
  home: ['앱 개발 업체', '웹 개발 업체', '외주 개발사', 'SI 업체', '서울 개발사', '모바일 앱 개발', '플랫폼 개발', 'MVP 개발', '스타트업 앱 개발', '서비스 기획', 'UI/UX 디자인', '운영 유지보수'],
  'mr-starter': ['MR.STARTER', '서비스 기획', '앱 기획', '프로토타입 제작', 'MVP 기획', '기획서 작성', '창업 아이디어 구체화'],
  'mr-pro': ['MR.PRO', 'IT 턴키 개발', '턴키 개발 프로젝트', '앱 외주 개발', '웹 외주 개발', '플랫폼 구축', '앱 출시'],
  'mr-team': ['MR.TEAM', '개발팀 구독', '유지보수 외주', '서비스 운영 대행', '기능 개선 개발', '운영 개발팀'],
  'mr-check': ['MR.CHECK', '보안 진단', '운영비 절감', '클라우드 비용 최적화', 'SEO 진단', 'GEO', 'AI 검색 최적화'],
  'mr-booster': ['MR.BOOSTER', 'AX 전환', 'AI 도입', '업무 자동화', 'AI PoC', '사내 AI 시스템'],
  inquiry: ['개발 문의', '앱 개발 견적', '웹 개발 견적', '외주 개발 상담'],
  why: ['외주 개발사 선택 기준', '좋은 개발사', '개발사 비교'],
  philosophy: ['개발 철학', '의도한 대로', '기획 중심 개발'],
  story: ['미스터디벨로 대표', '송익주', '개발사 창업 이야기'],
  portfolio: ['포트폴리오', '앱 개발 포트폴리오', '웹 개발 포트폴리오', '개발 사례', '현대 HMG', '링스쿨', '파라다이스호텔'],
  content: ['개발 콘텐츠', '외주 개발 노하우', '미스터디벨로 유튜브', '미스터디벨로 블로그'],
};

/** SEO 메타데이터: title·description·keywords·canonical·robots·OG·Twitter·아이콘·소유확인 (기존 mrdevello.com head 기준) */
export function buildMetadata(slug: string): Metadata {
  const p = getPage(slug);
  const url = SITE_URL + p.route;
  const pf = portfolioImage(slug);
  const og = p.ogImage ?? pf ?? DEFAULT_OG.url;
  const image = pf && !p.ogImage ? { url: SITE_URL + og, alt: p.title } : { url: SITE_URL + og, width: DEFAULT_OG.width, height: DEFAULT_OG.height, alt: p.title };
  const extra = KEYWORDS[slug] ?? (slug.startsWith('portfolio-') ? ['포트폴리오', p.title.split(' | ')[0].split(' · ')[0], ...p.title.split(' | ')[0].split(' · ').slice(1).join(', ').split(/,\s*/)] : []);
  return {
    metadataBase: new URL(SITE_URL),
    title: { absolute: p.title },
    description: p.description,
    keywords: [...BASE_KEYWORDS, ...extra].filter((k, i, a) => k && a.indexOf(k) === i),
    applicationName: SITE_NAME,
    authors: [{ name: OG_SITE_NAME, url: SITE_URL }],
    creator: OG_SITE_NAME,
    publisher: OG_SITE_NAME,
    alternates: { canonical: url, languages: { 'ko-KR': url, 'x-default': url }, types: { 'text/markdown': `${SITE_URL}/llms-full.txt` } },
    robots: INDEXABLE
      ? { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } }
      : { index: false, follow: false },
    icons: {
      icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/icon-32.png', type: 'image/png', sizes: '32x32' }, { url: '/icon-192.png', type: 'image/png', sizes: '192x192' }],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
    },
    manifest: '/manifest.json',
    appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: 'default' },
    formatDetection: { telephone: false },
    verification: { google: VERIFICATION.google, other: { 'naver-site-verification': VERIFICATION.naver } },
    openGraph: { type: pf ? 'article' : 'website', locale: 'ko_KR', siteName: OG_SITE_NAME, url, title: p.title, description: p.description, images: [image] },
    twitter: { card: 'summary_large_image', title: p.title, description: p.description, images: [image.url] },
  };
}
