'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from '@/lib/session';
import { ROLE_LABEL, renewalYear, showRenewalNotice, accessDeniedReason, hasMemberAccess } from '@/lib/rules';
import { LoginForm } from '../AuthForms';
import { Icon } from '../Icon';
import { Suspense } from 'react';

const NAV = [
  { href: '/espace-membre', label: 'Accueil', exact: true },
  { href: '/espace-membre/bibliotheque', label: 'Bibliothèque numérique', member: true },
  { href: '/espace-membre/deces', label: 'Décès depuis 1970', member: true },
  { href: '/espace-membre/commandes', label: 'Mes commandes' },
  { href: '/espace-membre/profil', label: 'Mes informations' },
];

export function MemberShell({ children }: { children: React.ReactNode }) {
  const { ready, user, now, logout, profile } = useSession();
  const pathname = usePathname();
  const reading = pathname.startsWith('/espace-membre/lecture');
  const printing = pathname.startsWith('/espace-membre/carte') || pathname.startsWith('/espace-membre/recu');

  if (!ready) return <div className="wrap" style={{ padding: '4rem 0' }}><p className="muted">Chargement…</p></div>;

  if (!user)
    return (
      <div className="wrap member-login">
        <div>
          <p className="label">Espace membre</p>
          <h1>Connexion</h1>
          <p className="muted">
            L’espace membre est réservé aux inscrits et aux adhérents du G.G.A.C. à jour de leur cotisation. Il donne accès à la
            bibliothèque numérique, à la base des décès depuis 1970, à vos commandes et à vos documents.
          </p>
          <p className="small muted">Vous venez au local ? Les postes de l’association sont connectés automatiquement.</p>
        </div>
        <Suspense fallback={null}><LoginForm /></Suspense>
      </div>
    );

  if (reading || printing) return <>{children}</>;

  const access = hasMemberAccess(user, now);
  const denied = accessDeniedReason(user, now);

  return (
    <div className="member">
      <div className="member-head">
        <div className="wrap member-head__in">
          <div>
            <p className="label">Espace membre · {ROLE_LABEL[user.role]}{profile === 'local' ? ' · poste du local' : ''}</p>
            <h1>Bonjour {user.firstName || user.lastName}</h1>
            {user.memberNumber && (
              <p className="member-head__meta num">
                Membre n° {user.memberNumber}
                {user.affiliationYear && <> · adhérent depuis {user.affiliationYear}</>}
                {user.paidYear && <> · adhésion valable jusqu’au 31/12/{user.paidYear}</>}
              </p>
            )}
          </div>
          {profile !== 'local' && (
            <button className="btn btn--quiet btn--sm" onClick={logout}><Icon name="logout" size={16} /> Se déconnecter</button>
          )}
        </div>
        <nav className="wrap member-nav" aria-label="Espace membre">
          {NAV.map((n) => {
            const active = n.exact ? pathname === n.href || pathname === n.href + '/' : pathname.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} aria-current={active ? 'page' : undefined}>
                {n.label}
                {n.member && !access && <Icon name="lock" size={14} />}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="wrap member-body">
        {showRenewalNotice(user, now) && (
          <div className="notice notice--gold renewal" role="status">
            <Icon name="calendar" />
            <div>
              <strong>Pensez à renouveler votre adhésion pour {renewalYear(now)}</strong>
              {user.role === 'membre'
                ? <>Sans renouvellement avant le 31 janvier, l’accès aux publications numériques et aux bases de données sera suspendu le 1<sup>er</sup> février.</>
                : <>Votre cotisation {renewalYear(now)} n’est pas encore enregistrée.</>}
            </div>
            <Link href="/adhesion" className="btn btn--sm">Renouveler</Link>
          </div>
        )}
        {denied && user.role === 'membre' && (
          <div className="notice notice--warn renewal" role="status">
            <Icon name="lock" />
            <div><strong>Accès limité</strong>{denied}</div>
            <Link href="/adhesion" className="btn btn--sm">Renouveler</Link>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

/** Bloc affiché à la place d'une ressource réservée. */
export function MemberGate({ children }: { children: React.ReactNode }) {
  const { user, now } = useSession();
  const reason = accessDeniedReason(user, now);
  if (!reason) return <>{children}</>;
  return (
    <div className="panel gate">
      <Icon name="lock" size={28} />
      <h2>Rubrique réservée aux adhérents</h2>
      <p>{reason}</p>
      <Link href="/adhesion" className="btn">{user?.role === 'membre' ? 'Renouveler mon adhésion' : 'Adhérer au G.G.A.C.'}</Link>
    </div>
  );
}
