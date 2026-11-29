import { BOOKS } from '@/content/catalogue';
import { Reader } from '@/components/reader/Reader';

type Params = { ref: string };
export function generateStaticParams(): Params[] {
  return BOOKS.filter((b) => b.priceDigital != null).map((b) => ({ ref: b.ref }));
}
export const dynamicParams = false;
export const metadata = { title: 'Lecture', robots: { index: false } };

export default async function Lecture({ params }: { params: Promise<Params> }) {
  return <Reader bookRef={(await params).ref} />;
}
