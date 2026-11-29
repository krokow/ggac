import Link from 'next/link';
import { COLLECTIONS } from '@/content/catalogue';

export function CollectionNav({ current }: { current?: string }) {
  return (
    <nav className="coll-nav" aria-label="Collections">
      <Link href="/publications" aria-current={!current ? 'page' : undefined}>Tout</Link>
      {Object.values(COLLECTIONS)
        .filter((c) => c.slug !== 'gratuites')
        .map((c) => (
          <Link key={c.slug} href={`/publications/${c.slug}`} aria-current={current === c.slug ? 'page' : undefined}>
            {c.title}
          </Link>
        ))}
    </nav>
  );
}
