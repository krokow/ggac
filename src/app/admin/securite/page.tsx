'use client';
import { useState } from 'react';
import { BLOCKED_IPS, BACKUPS } from '@/content/demo-admin';
import { AdminHead } from '@/components/admin/AdminShell';
import { Icon } from '@/components/Icon';

export default function Securite() {
  const [ips, setIps] = useState(BLOCKED_IPS);
  const [restoring, setRestoring] = useState<string | null>(null);
  return (
    <>
      <AdminHead title="Sécurité et sauvegardes" />
      <section className="panel">
        <div className="panel__head"><h2>Adresses IP bloquées</h2><span className="small muted">Déblocage automatique chaque nuit à minuit</span></div>
        <p className="small muted">Blocage automatique en cas de tentative d’injection (adresse, formulaires de contact et de recherche) ou après 3 erreurs d’identification consécutives. L’utilisateur reçoit un e-mail avec un lien de déblocage.</p>
        {ips.length ? (
          <table className="table">
            <thead><tr><th>Adresse IP</th><th>Motif</th><th>Bloquée le</th><th /></tr></thead>
            <tbody>
              {ips.map((b) => (
                <tr key={b.ip}>
                  <td className="num">{b.ip}</td><td>{b.reason}</td><td>{new Date(b.at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  <td><button className="btn btn--quiet btn--sm" onClick={() => setIps((x) => x.filter((y) => y.ip !== b.ip))}>Débloquer</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="muted">Aucune adresse bloquée.</p>}
      </section>

      <section className="panel" style={{ marginTop: '1.5rem' }}>
        <div className="panel__head"><h2>Sauvegardes de la base de données</h2><button className="btn btn--quiet btn--sm">Sauvegarder maintenant</button></div>
        <p className="small muted">Sauvegarde automatique le 1<sup>er</sup> de chaque mois. Les 12 dernières sont conservées.</p>
        {restoring && <div className="notice notice--warn" style={{ marginBottom: '1rem' }}><Icon name="warn" /><div><strong>Restaurer la sauvegarde du {new Date(restoring).toLocaleDateString('fr-FR')} ?</strong>Toutes les modifications faites depuis cette date seront perdues. Une sauvegarde de l’état actuel sera faite avant la restauration.<div className="hero__actions" style={{ marginTop: '0.8rem' }}><button className="btn btn--sm" onClick={() => setRestoring(null)}>Confirmer la restauration</button><button className="btn btn--quiet btn--sm" onClick={() => setRestoring(null)}>Annuler</button></div></div></div>}
        <table className="table">
          <thead><tr><th>Date</th><th className="num">Taille</th><th /></tr></thead>
          <tbody>
            {BACKUPS.map((b) => (
              <tr key={b.date}>
                <td>{new Date(b.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</td>
                <td className="num">{b.size}</td>
                <td style={{ textAlign: 'right' }}><button className="btn btn--quiet btn--sm"><Icon name="download" size={14} /> Télécharger</button> <button className="btn btn--quiet btn--sm" onClick={() => setRestoring(b.date)}>Restaurer</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
