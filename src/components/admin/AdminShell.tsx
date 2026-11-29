'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from '@/lib/session';
import { isStaff, ROLE_LABEL } from '@/lib/rules';
import { Icon, type IconName } from '../Icon';

const NAV: { href: string; label: string; icon: IconName; scope?: string }[] = [
  { href: '/admin', label: 'Tableau de bord', icon: 'chart' },
  { href: '/admin/utilisateurs', label: 'Utilisateurs', icon: 'user', scope: 'utilisateurs' },
  { href: '/admin/commandes', label: 'Commandes', icon: 'cart', scope: 'boutique' },
  { href: '/admin/publications', label: 'Publications', icon: 'book', scope: 'boutique' },
  { href: '/admin/frais-envoi', label: 'Frais d’envoi', icon: 'mail', scope: 'boutique' },
  { href: '/admin/pages', label: 'Rubriques et pages', icon: 'file', scope: 'contenus' },
  { href: '/admin/agenda', label: 'Agenda', icon: 'calendar', scope: 'agenda' },
  { href: '/admin/securite', label: 'Sécurité et sauvegardes', icon: 'shield' },
  { href: '/admin/parametres', label: 'Paramètres', icon: 'edit' },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { ready, user } = useSession();
  const pathname = usePathname();
  if (!ready) return null;
  if (!isStaff(user))
    return (
      <div className="wrap" style={{ padding: '4rem 0' }}>
        <div className="panel gate">
          <Icon name="lock" size={28} />
          <h1 style={{ fontSize: '1.6rem' }}>Administration</h1>
          <p>Cette partie est réservée aux administrateurs du site.</p>
          <p className="small muted">Démo : choisissez « Administrateur » ou « Super admin » dans le panneau Démo.</p>
        </div>
      </div>
    );
  const scopes = user!.role === 'superadmin' ? null : user!.adminScopes ?? [];
  return (
    <div className="admin">
      <aside className="admin__side">
        <p className="label">Administration</p>
        <p className="small" style={{ marginTop: 0 }}>{user!.firstName} {user!.lastName}<br /><span className="muted">{ROLE_LABEL[user!.role]}</span></p>
        <nav>
          {NAV.map((n) => {
            const allowed = !n.scope || !scopes || scopes.includes(n.scope as never);
            const active = n.href === '/admin' ? pathname === '/admin' || pathname === '/admin/' : pathname.startsWith(n.href);
            if (!allowed && n.scope) return <span key={n.href} className="admin__link is-off" title="Droit non attribué"><Icon name={n.icon} size={18} />{n.label}<Icon name="lock" size={14} /></span>;
            return <Link key={n.href} href={n.href} className="admin__link" aria-current={active ? 'page' : undefined}><Icon name={n.icon} size={18} />{n.label}</Link>;
          })}
        </nav>
      </aside>
      <div className="admin__main">{children}</div>
    </div>
  );
}

export function AdminHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="admin__head">
      <h1>{title}</h1>
      <div className="admin__actions">{children}</div>
    </div>
  );
}
