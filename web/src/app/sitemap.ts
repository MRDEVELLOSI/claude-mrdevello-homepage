import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { MetadataRoute } from 'next';
import { pages, portfolioImage } from '@/lib/pages';
import { DEFAULT_OG, SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

/** 페이지 본문(content/<slug>/)이 마지막으로 바뀐 날짜 — 빌드 시각이 아니라 실제 수정일을 알려야 검색엔진이 신뢰한다 */
function lastModified(slug: string): Date {
  const dir = path.join(process.cwd(), 'content', slug, 'body.html');
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', dir], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (out) return new Date(out);
  } catch { /* git 없음 */ }
  try { return fs.statSync(dir).mtime; } catch { return new Date(); }
}

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((p) => ({
    url: SITE_URL + p.route,
    lastModified: lastModified(p.slug),
    changeFrequency: p.route === '/' ? 'weekly' : 'monthly',
    priority: p.route === '/' ? 1 : p.route.startsWith('/mr-') ? 0.8 : p.route.startsWith('/portfolio/') && p.route !== '/portfolio/' ? 0.5 : 0.6,
    images: [SITE_URL + (p.ogImage ?? portfolioImage(p.slug) ?? DEFAULT_OG.url)],
  }));
}
