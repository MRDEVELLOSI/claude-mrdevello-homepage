import StaticBody from '@/components/StaticBody';
import { buildMetadata } from '@/lib/pages';

export const metadata = buildMetadata('portfolio-pogeun');

export default function Page() {
  return <StaticBody slug="portfolio-pogeun" />;
}
