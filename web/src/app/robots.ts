import type { MetadataRoute } from 'next';
import { INDEXABLE, SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

/** 검색엔진 + AI 답변 엔진(GEO) 크롤러. 명시적으로 허용해 두면 일부 AI 크롤러의 보수적 기본값을 피할 수 있다. */
const BOTS = [
  'Googlebot', 'Googlebot-Image', 'Bingbot', 'Yeti', 'Daumoa', 'DuckDuckBot', 'Applebot',
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'anthropic-ai',
  'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended',
  'Meta-ExternalAgent', 'CCBot', 'cohere-ai', 'MistralAI-User',
];

export default function robots(): MetadataRoute.Robots {
  if (!INDEXABLE) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/404', '/_not-found'] },
      { userAgent: BOTS, allow: '/', disallow: ['/404', '/_not-found'] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
