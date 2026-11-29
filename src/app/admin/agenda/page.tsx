'use client';
import { useState } from 'react';
import { AGENDA, formatRange } from '@/content/agenda';
import { useSession } from '@/lib/session';
import { AdminHead } from '@/components/admin/AdminShell';
import { Icon } from '@/components/Icon';

export default function Agenda() {
  const { now } = useSession();
  const [kind, setKind] = useState<'manifestation' | 'permanence'>('manifestation');
  const [form, setForm] = useState(false);
  const list = AGENDA.filter((r) => r.kind === kind && new Date(r.end) >= now).slice(0, 30);
  return (
    <>
      <AdminHead title="Agenda">
        <button className="btn btn--quiet btn--sm">Générer les permanences de l’année</button>
        <button className="btn btn--sm" onClick={() => setForm(true)}><Icon name="plus" size={16} /> Nouveau rendez-vous</button>
      </AdminHead>
      <div className="filters">
        <div className="seg">
          <button aria-pressed={kind === 'manifestation'} onClick={() => setKind('manifestation')}>Manifestations</button>
          <button aria-pressed={kind === 'permanence'} onClick={() => setKind('permanence')}>Permanences</button>
        </div>
        <span className="small muted">Les 5 prochains rendez-vous s’affichent dans le bandeau défilant du site.</span>
      </div>
      {form && (
        <form className="panel" style={{ marginBottom: '1.5rem' }} onSubmit={(e) => { e.preventDefault(); setForm(false); }}>
          <div className="form-grid">
            <label className="field"><span>Type</span><select className="select"><option>Manifestation</option><option>Permanence</option></select></label>
            <label className="field span-2"><span>Titre</span><input className="input" required /></label>
            <label className="field"><span>Début</span><input className="input" type="datetime-local" required /></label>
            <label className="field"><span>Fin</span><input className="input" type="datetime-local" required /></label>
            <label className="field span-2"><span>Lieu</span><input className="input" /></label>
            <label className="field span-2"><span>Description</span><textarea className="textarea" /></label>
            <label className="field"><span>Image</span><input className="input" type="file" accept="image/*" /></label>
          </div>
          <div className="hero__actions"><button type="button" className="btn btn--quiet" onClick={() => setForm(false)}>Annuler</button><button className="btn">Enregistrer</button></div>
        </form>
      )}
      <div className="table-scroll">
        <table className="table">
          <thead><tr><th>Date</th><th>Titre</th><th>Lieu</th><th /></tr></thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.id}>
                <td style={{ whiteSpace: 'nowrap' }}>{formatRange(r)}</td>
                <td>{r.title}</td>
                <td className="small">{r.place}</td>
                <td><button className="btn btn--quiet btn--sm"><Icon name="edit" size={14} /> Modifier</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
