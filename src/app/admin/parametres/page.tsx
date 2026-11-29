'use client';
import { AdminHead } from '@/components/admin/AdminShell';

const OBJETS: [string, string][] = [
  ['Renseignements sur l’association', 'contact@ggac.fr'],
  ['Adhésion et cotisation', 'adhesions@ggac.fr'],
  ['Commandes et publications', 'boutique@ggac.fr'],
  ['Question généalogique (pour Farda)', 'farda@ggac.fr'],
  ['Proposer mon aide / devenir bénévole', 'contact@ggac.fr'],
  ['Problème sur le site Internet', 'webmestre@ggac.fr'],
];

export default function Parametres() {
  return (
    <>
      <AdminHead title="Paramètres" />
      <div className="admin-grid admin-grid--2">
        <section className="panel">
          <h2>Formulaire de contact</h2>
          <p className="small muted">Destinataire(s) de chaque objet. Plusieurs adresses possibles, séparées par des virgules.</p>
          <div className="stack" style={{ ['--stack' as string]: '0.7rem' }}>
            {OBJETS.map(([o, m]) => (
              <label key={o} className="field"><span>{o}</span><input className="input" defaultValue={m} /></label>
            ))}
          </div>
        </section>
        <div className="stack">
          <section className="panel">
            <h2>Poste du local</h2>
            <p className="small muted">Les connexions depuis l’adresse IP fixe du local ouvrent automatiquement le compte bénévole « G.G.A.C. ».</p>
            <label className="field"><span>Adresse IP du local</span><input className="input num" placeholder="ex. 82.64.xxx.xxx" /></label>
            <label className="field" style={{ marginTop: '0.8rem' }}><span>Compte utilisé</span><input className="input" defaultValue="G.G.A.C. (bénévole, n° 1)" readOnly /></label>
          </section>
          <section className="panel">
            <h2>Cotisations</h2>
            <div className="form-grid">
              <label className="field"><span>Individuel (€)</span><input className="input num" defaultValue={30} /></label>
              <label className="field"><span>Couple (€)</span><input className="input num" defaultValue={35} /></label>
              <label className="field"><span>Donateur (€)</span><input className="input num" defaultValue={75} /></label>
              <label className="field"><span>Bienfaiteur (€)</span><input className="input num" defaultValue={80} /></label>
              <label className="field"><span>Supplément étranger (€)</span><input className="input num" defaultValue={21} /></label>
            </div>
          </section>
          <section className="panel">
            <h2>E-mails de renouvellement</h2>
            <p className="small muted">Message affiché aux membres du 1<sup>er</sup> décembre au 31 janvier ; accès suspendu le 1<sup>er</sup> février pour les membres non renouvelés (sauf bénévoles).</p>
            <label className="check"><input type="checkbox" defaultChecked /><span>Envoyer aussi un rappel par e-mail le 1<sup>er</sup> décembre et le 15 janvier</span></label>
          </section>
        </div>
      </div>
      <button className="btn" style={{ marginTop: '1.5rem' }}>Enregistrer</button>
    </>
  );
}
