'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { RUBRIQUES, pageHref } from '@/content/rubriques';
import { upcoming, formatRange } from '@/content/agenda';
import { useSession } from '@/lib/session';
import { asset } from '@/lib/paths';
import { isStaff } from '@/lib/rules';
import { Icon } from './Icon';
import { Ticker } from './Ticker';

const EXTRA: { title: string; href: string }[] = [
  { title: 'Agenda', href: '/agenda' },
  { title: 'Contact', href: '/contact' },
];

export function Header() {
  const { user, cart, ready, now } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const next = ready ? upcoming(now, 1, 'permanence')[0] : undefined;
  const count = cart.reduce((n, l) => n + l.qty, 0);

  useEffect(() => {
    setOpen(null);
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('click', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('click', close);
      document.removeEventListener('keydown', esc);
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <div className="topbar">
        <div className="wrap">
          <p className="topbar__perm" style={{ margin: 0 }}>
            {next ? (
              <>
                <strong>Prochaine permanence</strong> ·{' '}
                <Link href="/agenda">
                  <span className="hide-sm">{formatRange(next)}</span>
                  <span className="show-sm">
                    {new Date(next.start).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}, 14 h – 17 h
                  </span>
                </Link>
              </>
            ) : (
              <>&nbsp;</>
            )}
          </p>
          <div className="topbar__links">
            <a className="hide-sm" href="mailto:contact@ggac.fr">contact@ggac.fr</a>
            {!user || user.role === 'inscrit' ? <Link href="/adhesion">Adhérer</Link> : null}
            {isStaff(user) && <Link href="/admin">Administration</Link>}
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="wrap site-header__main">
          <Link href="/" className="brand" aria-label="G.G.A.C. — accueil">
            <img src={asset('/img/logo-blasons.png')} alt="" width={84} height={55} />
            <span className="brand__name">
              <b>G</b>roupe des <b>G</b>énéalogistes
              <br />
              <b>A</b>mateurs du <b>C</b>ambrésis
            </span>
            <span className="brand__short">
              <b>G.G.A.C.</b>
              <small>Généalogistes amateurs du Cambrésis</small>
            </span>
          </Link>

          <div className="header-tools">
            <form
              className="header-search"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                const q = new FormData(e.currentTarget).get('q');
                router.push(`/recherche?q=${encodeURIComponent(String(q ?? ''))}`);
              }}
            >
              <label htmlFor="q" className="sr-only">Rechercher sur le site</label>
              <input id="q" name="q" type="search" placeholder="Commune, publication, page…" />
              <button type="submit" aria-label="Rechercher"><Icon name="search" size={18} /></button>
            </form>
            <Link href="/panier" className="tool-btn" aria-label={`Panier, ${count} article${count > 1 ? 's' : ''}`}>
              <Icon name="cart" />
              <span className="txt">Panier</span>
              {count > 0 && <span className="count">{count}</span>}
            </Link>
            <Link href={user ? '/espace-membre' : '/connexion'} className="tool-btn">
              <Icon name="user" />
              <span className="txt">{user ? (user.firstName || user.lastName) : 'Espace membre'}</span>
            </Link>
            <button className="tool-btn nav-toggle" aria-expanded={mobile} aria-controls="mainnav" onClick={() => setMobile((m) => !m)}>
              <Icon name={mobile ? 'close' : 'menu'} />
              <span className="sr-only">Menu</span>
            </button>
          </div>
        </div>

        <nav id="mainnav" ref={navRef} className={`mainnav ${mobile ? 'is-open' : ''}`} aria-label="Navigation principale">
          <div className="wrap">
            <ul className="mainnav__list">
              {RUBRIQUES.map((r) => {
                const active = pathname.startsWith(`/${r.slug}`) || (r.slug === 'publications' && pathname.startsWith('/publications'));
                return (
                  <li key={r.slug} className={`mainnav__item ${open === r.slug ? 'open' : ''}`}>
                    <button
                      className="mainnav__link"
                      aria-expanded={open === r.slug}
                      aria-current={active ? 'true' : undefined}
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpen((o) => (o === r.slug ? null : r.slug));
                      }}
                    >
                      {r.title} <Icon name="chevron" size={16} />
                    </button>
                    <ul className="dropdown">
                      {r.slug === 'publications' && (
                        <>
                          <li><Link href="/publications">Toutes les publications</Link></li>
                          <li className="sep" aria-hidden />
                        </>
                      )}
                      {r.pages.map((p) => (
                        <li key={p.slug}><Link href={pageHref(r.slug, p)}>{p.menuTitle ?? p.title}</Link></li>
                      ))}
                    </ul>
                  </li>
                );
              })}
              {EXTRA.map((x) => (
                <li key={x.href} className="mainnav__item">
                  <Link className="mainnav__link" href={x.href} aria-current={pathname.startsWith(x.href) ? 'true' : undefined}>
                    {x.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </header>
      <Ticker />
    </>
  );
}
