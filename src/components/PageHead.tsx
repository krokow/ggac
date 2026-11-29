import Link from 'next/link';

export function PageHead({
  title,
  lead,
  crumbs = [],
  children,
}: {
  title: string;
  lead?: React.ReactNode;
  crumbs?: { label: string; href?: string }[];
  children?: React.ReactNode;
}) {
  return (
    <div className="page-head">
      <div className="wrap">
        <nav className="breadcrumb" aria-label="Fil d’Ariane">
          <ol>
            <li><Link href="/">Accueil</Link></li>
            {crumbs.map((c) => (
              <li key={c.label}>{c.href ? <Link href={c.href}>{c.label}</Link> : c.label}</li>
            ))}
          </ol>
        </nav>
        {title && <h1>{title}</h1>}
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </div>
  );
}
