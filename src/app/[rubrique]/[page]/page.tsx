import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { RUBRIQUES, findPage } from '@/content/rubriques';
import { ContentView } from '@/components/ContentView';

type Params = { rubrique: string; page: string };

export function generateStaticParams(): Params[] {
  return RUBRIQUES.flatMap((r) => r.pages.filter((p) => !p.href).map((p) => ({ rubrique: r.slug, page: p.slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { rubrique, page } = await params;
  return { title: findPage(rubrique, page).page?.title };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { rubrique, page } = await params;
  const f = findPage(rubrique, page);
  if (!f.rubrique || !f.page) notFound();
  return <ContentView rubrique={f.rubrique} page={f.page} />;
}
