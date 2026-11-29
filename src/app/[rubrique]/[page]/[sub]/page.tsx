import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { RUBRIQUES, findPage } from '@/content/rubriques';
import { ContentView } from '@/components/ContentView';

type Params = { rubrique: string; page: string; sub: string };

export function generateStaticParams(): Params[] {
  return RUBRIQUES.flatMap((r) =>
    r.pages.flatMap((p) => (p.children ?? []).map((c) => ({ rubrique: r.slug, page: p.slug, sub: c.slug }))),
  );
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { rubrique, page, sub } = await params;
  return { title: findPage(rubrique, page, sub).sub?.title };
}

export default async function SubPage({ params }: { params: Promise<Params> }) {
  const { rubrique, page, sub } = await params;
  const f = findPage(rubrique, page, sub);
  if (!f.rubrique || !f.page || !f.sub) notFound();
  return <ContentView rubrique={f.rubrique} page={f.page} sub={f.sub} />;
}
