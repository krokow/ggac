'use client';
import { useMemo, useState } from 'react';
import type { Role, User } from '@/lib/types';
import { ADMIN_USERS } from '@/content/demo-admin';
import { BOOK_MAP } from '@/content/catalogue';
import { useSession } from '@/lib/session';
import { ROLE_LABEL, isMembershipCurrent, membershipYearFor, COTISATIONS } from '@/lib/rules';
import { AdminHead } from '@/components/admin/AdminShell';
import { Icon } from '@/components/Icon';

type Filter = 'tous' | 'a_jour' | 'echus' | 'desactives' | 'inscrits';

export default function Utilisateurs() {
  const { now, user: me } = useSession();
  const [users, setUsers] = useState<User[]>(ADMIN_USERS);
  const [q, setQ] = useState('');
  const [role, setRole] = useState<Role | ''>('');
  const [filter, setFilter] = useState<Filter>('tous');
  const [sel, setSel] = useState<User | null>(null);
  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  const list = useMemo(
    () =>
      users.filter((u) => {
        if (q && !norm(`${u.firstName} ${u.lastName} ${u.email} ${u.memberNumber ?? ''} ${u.shippingAddress.city}`).includes(norm(q))) return false;
        if (role && u.role !== role) return false;
        if (filter === 'a_jour' && !(u.memberNumber && isMembershipCurrent(u, now))) return false;
        if (filter === 'echus' && !(u.memberNumber && !isMembershipCurrent(u, now))) return false;
        if (filter === 'desactives' && !u.disabled) return false;
        if (filter === 'inscrits' && u.role !== 'inscrit') return false;
        return true;
      }),
    [users, q, role, filter, now],
  );

  const save = (u: User) => {
    setUsers((all) => all.map((x) => (x.id === u.id ? u : x)));
    setSel(u);
  };
  const exportCsv = () => {
    const rows = [['N°', 'Civilité', 'Nom', 'Prénom', 'E-mail', 'Catégorie', 'Ville', 'Cotisation'], ...list.map((u) => [u.memberNumber ?? '', u.civility, u.lastName, u.firstName, u.email, ROLE_LABEL[u.role], u.shippingAddress.city, u.paidYear ?? ''])];
    const blob = new Blob(['﻿' + rows.map((r) => r.join(';')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'utilisateurs.csv'; a.click();
  };

  return (
    <>
      <AdminHead title="Utilisateurs">
        <button className="btn btn--quiet btn--sm" onClick={exportCsv}><Icon name="download" size={16} /> Exporter (CSV)</button>
        <button className="btn btn--sm"><Icon name="plus" size={16} /> Nouvel utilisateur</button>
      </AdminHead>
      <div className="filters">
        <input className="input" placeholder="Nom, e-mail, n° de membre, ville…" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 320 }} />
        <select className="select" value={role} onChange={(e) => setRole(e.target.value as Role | '')} style={{ width: 'auto' }}>
          <option value="">Toutes catégories</option>
          {(['inscrit', 'membre', 'benevole', 'admin', 'superadmin'] as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
        </select>
        <div className="seg">
          {([['tous', 'Tous'], ['a_jour', 'À jour'], ['echus', 'Adhésion échue'], ['desactives', 'Désactivés']] as [Filter, string][]).map(([k, l]) => (
            <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>
        <span className="small muted">{list.length} utilisateur{list.length > 1 ? 's' : ''}</span>
      </div>
      <div className="table-scroll">
        <table className="table table--click">
          <thead><tr><th className="num">N°</th><th>Nom</th><th>Catégorie</th><th>Ville</th><th>Adhésion</th><th>État</th></tr></thead>
          <tbody>
            {list.map((u) => {
              const ok = u.memberNumber ? isMembershipCurrent(u, now) : null;
              return (
                <tr key={u.id} onClick={() => setSel(u)} aria-selected={sel?.id === u.id}>
                  <td className="num">{u.memberNumber ?? '—'}</td>
                  <td><strong>{u.lastName}</strong> {u.firstName}<br /><span className="small muted">{u.email}</span></td>
                  <td>{ROLE_LABEL[u.role]}</td>
                  <td>{u.shippingAddress.city}</td>
                  <td className="num">{u.paidYear ?? '—'}</td>
                  <td>
                    {u.disabled ? <span className="tag">Désactivé</span> : ok === null ? <span className="tag">Client</span> : ok ? <span className="tag tag--vert">À jour</span> : <span className="tag tag--alerte">Échue</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {sel && <UserDrawer key={sel.id} u={sel} onClose={() => setSel(null)} onSave={save} canEditRole={me?.role === 'superadmin' || !!me?.adminScopes?.includes('utilisateurs')} year={membershipYearFor(now)} expired={!!sel.memberNumber && !isMembershipCurrent(sel, now)} />}
    </>
  );
}

function UserDrawer({ u, onClose, onSave, canEditRole, year, expired }: { u: User; onClose: () => void; onSave: (u: User) => void; canEditRole: boolean; year: number; expired: boolean }) {
  const [d, setD] = useState(u);
  const [renew, setRenew] = useState(false);
  const [saved, setSaved] = useState(false);
  const set = (p: Partial<User>) => { setD({ ...d, ...p }); setSaved(false); };
  const stats = { requetes: (u.memberNumber ?? 3) % 47 + 3, consultations: (u.memberNumber ?? 5) % 31, connexions: (u.memberNumber ?? 7) % 23 + 1 };
  return (
    <div className="drawer" role="dialog" aria-modal="true" aria-label={`Fiche de ${u.firstName} ${u.lastName}`}>
      <div className="drawer__backdrop" onClick={onClose} />
      <form
        className="drawer__panel"
        onSubmit={(e) => { e.preventDefault(); onSave(renew ? { ...d, paidYear: year } : d); setRenew(false); setSaved(true); }}
      >
        <div className="drawer__head">
          <div>
            <p className="label" style={{ margin: 0 }}>{u.memberNumber ? `Membre n° ${u.memberNumber}` : 'Compte client'}</p>
            <h2 style={{ margin: 0 }}>{d.civility} {d.firstName} {d.lastName}</h2>
          </div>
          <button type="button" className="tool-btn" onClick={onClose} aria-label="Fermer"><Icon name="close" /></button>
        </div>
        {saved && <div className="notice notice--ok small"><Icon name="check" size={18} /><div>Modifications enregistrées.</div></div>}

        {(expired || d.disabled !== undefined) && (
          <div className="drawer__flags">
            {expired && (
              <label className="check"><input type="checkbox" checked={renew} onChange={(e) => setRenew(e.target.checked)} /><span><strong>Renouveler l’adhésion</strong> pour {year} (règlement reçu par chèque, espèces…). Les accès sont rétablis immédiatement.</span></label>
            )}
            <label className="check"><input type="checkbox" checked={!!d.disabled} onChange={(e) => set({ disabled: e.target.checked })} /><span><strong>Désactiver l’accès</strong> de cet utilisateur</span></label>
          </div>
        )}

        <div className="form-grid">
          <label className="field"><span>Catégorie</span>
            <select className="select" value={d.role} disabled={!canEditRole || u.role === 'superadmin'} onChange={(e) => set({ role: e.target.value as Role })}>
              {(['inscrit', 'membre', 'benevole', 'admin'] as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              {u.role === 'superadmin' && <option value="superadmin">Super administrateur</option>}
            </select>
          </label>
          <label className="field"><span>N° de membre</span><input className="input num" value={d.memberNumber ?? ''} onChange={(e) => set({ memberNumber: Number(e.target.value) || undefined })} /></label>
          <label className="field"><span>Affiliation (1<sup>re</sup> adhésion)</span><input className="input num" value={d.affiliationYear ?? ''} onChange={(e) => set({ affiliationYear: Number(e.target.value) || undefined })} /></label>
          <label className="field"><span>Adhésion valable jusqu’au</span><input className="input" readOnly value={d.paidYear ? `31/12/${renew ? year : d.paidYear}` : '—'} /></label>
          <label className="field"><span>Formule</span>
            <select className="select" value={d.formule ?? ''} onChange={(e) => set({ formule: (e.target.value || undefined) as User['formule'] })}>
              <option value="">—</option>
              {Object.entries(COTISATIONS).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}
            </select>
          </label>
          <label className="field"><span>Civilité</span><select className="select" value={d.civility} onChange={(e) => set({ civility: e.target.value as User['civility'] })}><option>Mme</option><option>M.</option></select></label>
          <label className="field"><span>Prénom</span><input className="input" value={d.firstName} onChange={(e) => set({ firstName: e.target.value })} /></label>
          <label className="field"><span>Nom</span><input className="input" value={d.lastName} onChange={(e) => set({ lastName: e.target.value })} /></label>
          <label className="field"><span>E-mail</span><input className="input" value={d.email} onChange={(e) => set({ email: e.target.value })} /></label>
          <label className="field"><span>Téléphone</span><input className="input" value={d.phone ?? ''} onChange={(e) => set({ phone: e.target.value })} /></label>
          <label className="field span-2"><span>Adresse de livraison</span><input className="input" value={`${d.shippingAddress.line1}, ${d.shippingAddress.postalCode} ${d.shippingAddress.city}, ${d.shippingAddress.country}`} readOnly /></label>
          <label className="field span-2"><span>Adresse de facturation</span><input className="input" value={d.billingAddress ? `${d.billingAddress.line1}, ${d.billingAddress.city}` : 'Identique à la livraison'} readOnly /></label>
        </div>

        <h3 style={{ marginTop: '1.5rem' }}>Publications numériques autorisées</h3>
        <div className="chips">
          {d.digitalPurchases.map((r) => (
            <span key={r} className="chip">{r} · {BOOK_MAP.get(r)?.commune ?? BOOK_MAP.get(r)?.title}
              <button type="button" aria-label={`Retirer ${r}`} onClick={() => set({ digitalPurchases: d.digitalPurchases.filter((x) => x !== r) })}>×</button>
            </span>
          ))}
          <select className="select" style={{ width: 'auto' }} value="" onChange={(e) => e.target.value && set({ digitalPurchases: [...d.digitalPurchases, e.target.value] })}>
            <option value="">+ Ajouter…</option>
            {[...BOOK_MAP.values()].filter((b) => b.collection === 'dictionnaires' || b.collection === 'editions').filter((b) => !d.digitalPurchases.includes(b.ref)).map((b) => (
              <option key={b.ref} value={b.ref}>{b.ref} — {b.commune ?? b.title}{b.tome ? ` (${b.tome})` : ''}</option>
            ))}
          </select>
        </div>
        {d.role !== 'membre' && d.role !== 'inscrit' && <p className="small muted">Les bénévoles et administrateurs ont accès à toutes les publications.</p>}

        <h3 style={{ marginTop: '1.5rem' }}>Statistiques de l’utilisateur <span className="small muted">(12 derniers mois)</span></h3>
        <div className="stat-row">
          <div><span className="label">Requêtes dans les bases</span><strong className="num">{stats.requetes}</strong></div>
          <div><span className="label">Consultations de publications</span><strong className="num">{stats.consultations}</strong></div>
          <div><span className="label">Connexions</span><strong className="num">{stats.connexions}</strong></div>
        </div>

        <div className="drawer__foot">
          <button type="button" className="btn btn--quiet" onClick={onClose}>Fermer</button>
          <button className="btn">Enregistrer</button>
        </div>
      </form>
    </div>
  );
}
