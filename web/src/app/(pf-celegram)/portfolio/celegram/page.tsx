import StaticBody from '@/components/StaticBody';
import { buildMetadata } from '@/lib/pages';

export const metadata = buildMetadata('portfolio-celegram');

export default function Page() {
  return <StaticBody slug="portfolio-celegram" />;
}
