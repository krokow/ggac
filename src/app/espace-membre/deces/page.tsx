'use client';
import { useState } from 'react';
import { MemberGate } from '@/components/member/MemberShell';
import { searchDeaths, MAX_RESULTS, type DeathQuery } from '@/lib/deces';

const fmt = (d: string) => d.split('-').reverse().join('/');

export default function Deces() {
  const [q, setQ] = useState<DeathQuery>({ nom: '', nomMode: 'commence', prenomMode: 'commence', sexe: '', evenement: '' });
  const [res, setRes] = useState<ReturnType<typeof searchDeaths> | null>(null);
  const set = (p: Partial<DeathQuery>) => setQ((x) => ({ ...x, ...p }));

  return (
    <MemberGate>
      <div className="with-aside with-aside--right">
        <div>
          <h2>Base des décès depuis 1970</h2>
          <p className="muted">
            Extraite des fichiers des décès de l’I.N.S.E.E. : personnes nées ou décédées dans l’une des 213 communes de la zone d’action.
            Nom, prénoms, sexe, date et lieu de naissance, date et lieu de décès — sans filiation.
          </p>
          <p className="notice notice--info small">Démo : données fictives générées pour illustrer la recherche. La base réelle compte 184 904 personnes (1970-2020).</p>

          <form
            className="panel deces-form"
            onSubmit={(e) => { e.preventDefault(); setRes(searchDeaths(q)); }}
          >
            <div className="form-grid">
              <label className="field">
                <span>Nom <span className="hint">(obligatoire)</span></span>
                <div className="inline-group">
                  <select className="select" value={q.nomMode} onChange={(e) => set({ nomMode: e.target.value as DeathQuery['nomMode'] })} aria-label="Mode de recherche du nom">
                    <option value="commence">commence par</option>
                    <option value="contient">contient</option>
                  </select>
                  <input className="input" required value={q.nom} onChange={(e) => set({ nom: e.target.value })} placeholder="DUPON" />
                </div>
              </label>
              <label className="field">
                <span>Prénom</span>
                <div className="inline-group">
                  <select className="select" value={q.prenomMode} onChange={(e) => set({ prenomMode: e.target.value as DeathQuery['nomMode'] })} aria-label="Mode de recherche du prénom">
                    <option value="commence">commence par</option>
                    <option value="contient">contient</option>
                  </select>
                  <input className="input" value={q.prenom ?? ''} onChange={(e) => set({ prenom: e.target.value })} />
                </div>
              </label>
              <label className="field">
                <span>Sexe</span>
                <select className="select" value={q.sexe} onChange={(e) => set({ sexe: e.target.value as DeathQuery['sexe'] })}>
                  <option value="">Indifférent</option><option value="M">Homme</option><option value="F">Femme</option>
                </select>
              </label>
              <label className="field">
                <span>Événement</span>
                <select className="select" value={q.evenement} onChange={(e) => set({ evenement: e.target.value as DeathQuery['evenement'] })}>
                  <option value="">Naissance ou décès</option><option value="naissance">Naissance</option><option value="deces">Décès</option>
                </select>
              </label>
              <label className="field">
                <span>Commune ou n° de département <span className="hint">(99 = étranger)</span></span>
                <input className="input" value={q.lieu ?? ''} onChange={(e) => set({ lieu: e.target.value })} placeholder="Caudry, 62…" />
              </label>
              <div className="field">
                <span>Année ou intervalle</span>
                <div className="inline-group">
                  <input className="input num" type="number" min={1850} max={2030} placeholder="de" value={q.anneeDe ?? ''} onChange={(e) => set({ anneeDe: e.target.value ? Number(e.target.value) : undefined })} aria-label="Année de début" />
                  <input className="input num" type="number" min={1850} max={2030} placeholder="à" value={q.anneeA ?? ''} onChange={(e) => set({ anneeA: e.target.value ? Number(e.target.value) : undefined })} aria-label="Année de fin" />
                </div>
              </div>
            </div>
            <div className="hero__actions" style={{ marginTop: '1.2rem' }}>
              <button className="btn btn--azur">Rechercher</button>
              <button type="button" className="btn btn--quiet" onClick={() => { setQ({ nom: '', nomMode: 'commence', prenomMode: 'commence', sexe: '', evenement: '' }); setRes(null); }}>Effacer</button>
            </div>
          </form>

          {res && (
            <section style={{ marginTop: '2rem' }} aria-live="polite">
              <p>
                <strong>{res.total.toLocaleString('fr-FR')}</strong> résultat{res.total > 1 ? 's' : ''}
                {res.total > MAX_RESULTS && <span className="muted"> — seuls les {MAX_RESULTS} premiers sont affichés : affinez votre recherche.</span>}
              </p>
              {res.rows.length > 0 && (
                <div className="table-scroll">
                  <table className="table">
                    <thead>
                      <tr><th>Nom</th><th>Prénoms</th><th>Sexe</th><th>Naissance</th><th>Décès</th></tr>
                    </thead>
                    <tbody>
                      {res.rows.map((d) => (
                        <tr key={d.id}>
                          <td><strong>{d.nom}</strong></td>
                          <td>{d.prenoms}</td>
                          <td>{d.sexe}</td>
                          <td><span className="num">{fmt(d.naissanceDate)}</span><br /><span className="small muted">{d.naissanceCommune} ({d.naissanceDept})</span></td>
                          <td><span className="num">{fmt(d.decesDate)}</span><br /><span className="small muted">{d.decesCommune} ({d.decesDept})</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>
        <aside className="panel small">
          <h3>Exemples de recherches</h3>
          <ul style={{ paddingLeft: '1.1em' }}>
            <li><button className="linklike" onClick={() => { const n: DeathQuery = { nom: 'DUPON', nomMode: 'commence', prenomMode: 'commence', sexe: '', evenement: 'naissance', lieu: 'Lille' }; setQ(n); setRes(searchDeaths(n)); }}>Les DUPOND et DUPONT nés à Lille</button></li>
            <li><button className="linklike" onClick={() => { const n: DeathQuery = { nom: 'LEMAIRE', nomMode: 'commence', prenomMode: 'commence', sexe: 'F', evenement: 'deces', lieu: '99', anneeDe: 1980, anneeA: 2010 }; setQ(n); setRes(searchDeaths(n)); }}>Les femmes LEMAIRE décédées à l’étranger entre 1980 et 2010</button></li>
            <li><button className="linklike" onClick={() => { const n: DeathQuery = { nom: 'BAIL', nomMode: 'contient', prenomMode: 'commence', sexe: '', evenement: '', lieu: 'Caudry' }; setQ(n); setRes(searchDeaths(n)); }}>Les noms contenant « BAIL » à Caudry</button></li>
          </ul>
          <p className="muted" style={{ marginBottom: 0 }}>Seul le nom est obligatoire, mais une recherche trop large n’affiche que les {MAX_RESULTS} premiers résultats.</p>
        </aside>
      </div>
    </MemberGate>
  );
}
