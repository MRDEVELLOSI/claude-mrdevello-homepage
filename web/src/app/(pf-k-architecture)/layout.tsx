import PageShell from '@/components/PageShell';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <PageShell slug="portfolio-k-architecture">
      {children}
    </PageShell>
  );
}
