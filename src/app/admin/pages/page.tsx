'use client';
import { useState } from 'react';
import type { ContentPage, Rubrique } from '@/lib/types';
import { RUBRIQUES } from '@/content/rubriques';
import { AdminHead } from '@/components/admin/AdminShell';
import { Icon } from '@/components/Icon';

const move = <T,>(a: T[], i: number, d: number) => {
  const j = i + d;
  if (j < 0 || j >= a.length) return a;
  const n = [...a];
  [n[i], n[j]] = [n[j], n[i]];
  return n;
};

const STYLES = ['Paragraphe', 'Titre de section', 'Sous-titre', 'Encadré', 'Citation', 'Note'];

export default function Pages() {
  const [rubs, setRubs] = useState<Rubrique[]>(RUBRIQUES);
  const [edit, setEdit] = useState<{ r: number; p: ContentPage } | null>(null);
  const setPages = (ri: number, pages: ContentPage[]) => setRubs((rs) => rs.map((r, k) => (k === ri ? { ...r, pages } : r)));

  return (
    <>
      <AdminHead title="Rubriques et pages">
        <button className="btn btn--quiet btn--sm"><Icon name="plus" size={16} /> Nouvelle rubrique</button>
        <button className="btn btn--sm"><Icon name="plus" size={16} /> Nouvelle page</button>
      </AdminHead>
      <p className="muted small">Chaque page appartient à une rubrique, ou dépend d’une autre page (un seul niveau de sous-page). Utilisez les flèches pour modifier l’ordre du menu.</p>
      <div className="stack">
        {rubs.map((r, ri) => (
          <section key={r.slug} className="panel panel--flush">
            <div className="tree-head">
              <div className="order-btns">
                <button aria-label="Monter la rubrique" onClick={() => setRubs((x) => move(x, ri, -1))}><Icon name="up" size={16} /></button>
                <button aria-label="Descendre la rubrique" onClick={() => setRubs((x) => move(x, ri, 1))}><Icon name="down" size={16} /></button>
              </div>
              <input className="input tree-title" defaultValue={r.title} aria-label="Nom de la rubrique" />
              <span className="small muted">{r.banners.length} bannière{r.banners.length > 1 ? 's' : ''}</span>
              <button className="btn btn--quiet btn--sm">Bannières</button>
            </div>
            <ul className="tree">
              {r.pages.map((p, pi) => (
                <li key={p.slug}>
                  <div className="tree-row">
                    <div className="order-btns">
                      <button aria-label="Monter" onClick={() => setPages(ri, move(r.pages, pi, -1))}><Icon name="up" size={14} /></button>
                      <button aria-label="Descendre" onClick={() => setPages(ri, move(r.pages, pi, 1))}><Icon name="down" size={14} /></button>
                    </div>
                    <span className="tree-name">{p.title}</span>
                    {p.href ? <span className="tag tag--azur">Page applicative</span> : p.pending ? <span className="tag tag--or">À reprendre</span> : <span className="tag tag--vert">Publiée</span>}
                    {!p.href && <button className="btn btn--quiet btn--sm" onClick={() => setEdit({ r: ri, p })}><Icon name="edit" size={14} /> Modifier</button>}
                  </div>
                  {p.children && (
                    <ul className="tree tree--sub">
                      {p.children.map((c) => (
                        <li key={c.slug}><div className="tree-row"><span className="tree-name">↳ {c.title}</span><span className="tag tag--or">À reprendre</span><button className="btn btn--quiet btn--sm" onClick={() => setEdit({ r: ri, p: c })}><Icon name="edit" size={14} /> Modifier</button></div></li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {edit && (
        <div className="drawer" role="dialog" aria-modal="true">
          <div className="drawer__backdrop" onClick={() => setEdit(null)} />
          <form className="drawer__panel drawer__panel--wide" onSubmit={(e) => { e.preventDefault(); setEdit(null); }}>
            <div className="drawer__head">
              <h2 style={{ margin: 0 }}>Modifier la page</h2>
              <button type="button" className="tool-btn" onClick={() => setEdit(null)} aria-label="Fermer"><Icon name="close" /></button>
            </div>
            <div className="form-grid">
              <label className="field span-2"><span>Titre</span><input className="input" defaultValue={edit.p.title} /></label>
              <label className="field"><span>Rubrique</span><select className="select" defaultValue={edit.r}>{rubs.map((r, k) => <option key={r.slug} value={k}>{r.title}</option>)}</select></label>
              <label className="field"><span>Page parente</span><select className="select"><option>— Aucune (page de rubrique)</option>{rubs[edit.r].pages.filter((p) => p.slug !== edit.p.slug).map((p) => <option key={p.slug}>{p.title}</option>)}</select></label>
              <label className="field span-2"><span>Chapeau</span><input className="input" defaultValue={edit.p.lead} /></label>
            </div>
            <div className="editor">
              <div className="editor__bar" role="toolbar" aria-label="Mise en forme">
                <select className="select" style={{ width: 'auto' }} aria-label="Style">{STYLES.map((s) => <option key={s}>{s}</option>)}</select>
                <button type="button"><b>G</b></button><button type="button"><i>I</i></button>
                <button type="button">Liste</button><button type="button">Lien</button><button type="button">Image</button><button type="button">Carrousel</button>
              </div>
              <div className="editor__area prose" contentEditable suppressContentEditableWarning dangerouslySetInnerHTML={{ __html: edit.p.html || '<p>Saisissez le texte de la page…</p>' }} />
            </div>
            <p className="small muted">Les styles prédéfinis garantissent une présentation homogène sur tout le site : pas de couleurs ni de polices libres.</p>
            <div className="drawer__foot">
              <button type="button" className="btn btn--quiet" onClick={() => setEdit(null)}>Annuler</button>
              <button className="btn">Enregistrer et publier</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
