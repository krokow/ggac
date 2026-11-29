'use client';
import { useState } from 'react';
import type { Book, Collection } from '@/lib/types';
import { BOOKS, COLLECTIONS } from '@/content/catalogue';
import { bookThickness, bookWeight, eur } from '@/lib/rules';
import { AdminHead } from '@/components/admin/AdminShell';
import { Cover } from '@/components/Cover';
import { Icon } from '@/components/Icon';

export default function Publications() {
  const [coll, setColl] = useState<Collection | ''>('');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<Book | null>(null);
  const list = BOOKS.filter((b) => (!coll || b.collection === coll) && `${b.ref} ${b.title} ${b.commune ?? ''}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <AdminHead title="Publications">
        <button className="btn btn--sm" onClick={() => setSel({ ref: '', collection: 'editions', title: '', pages: 100, pricePaper: 0, priceDigital: 0, cover: null })}><Icon name="plus" size={16} /> Nouvelle publication</button>
      </AdminHead>
      <div className="filters">
        <input className="input" placeholder="Référence, titre, commune…" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 300 }} />
        <select className="select" value={coll} onChange={(e) => setColl(e.target.value as Collection | '')} style={{ width: 'auto' }}>
          <option value="">Toutes les collections</option>
          {Object.entries(COLLECTIONS).map(([k, c]) => <option key={k} value={k}>{c.title}</option>)}
        </select>
        <span className="small muted">{list.length} titres · pas de gestion de stock (impression à la demande)</span>
      </div>
      <div className="table-scroll">
        <table className="table table--click">
          <thead><tr><th>Réf.</th><th>Titre</th><th className="num">Pages</th><th className="num">Poids</th><th className="num">Papier</th><th className="num">Numérique</th></tr></thead>
          <tbody>
            {list.slice(0, 80).map((b) => (
              <tr key={b.ref} onClick={() => setSel(b)}>
                <td className="num">{b.ref}</td>
                <td>{b.title}{b.tome && <span className="muted"> — {b.tome}</span>}</td>
                <td className="num">{b.pages}</td>
                <td className="num">{b.pages ? `${bookWeight(b.pages)} g` : '—'}</td>
                <td className="num">{b.pricePaper != null ? eur(b.pricePaper) : '—'}</td>
                <td className="num">{b.priceDigital != null ? eur(b.priceDigital) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sel && <BookEditor key={sel.ref || 'new'} book={sel} onClose={() => setSel(null)} />}
    </>
  );
}

function BookEditor({ book, onClose }: { book: Book; onClose: () => void }) {
  const [b, setB] = useState(book);
  const [pdf, setPdf] = useState<string | null>(null);
  const set = (p: Partial<Book>) => setB({ ...b, ...p });
  return (
    <div className="drawer" role="dialog" aria-modal="true">
      <div className="drawer__backdrop" onClick={onClose} />
      <form className="drawer__panel" onSubmit={(e) => { e.preventDefault(); onClose(); }}>
        <div className="drawer__head">
          <h2 style={{ margin: 0 }}>{book.ref ? `${book.ref} — modifier` : 'Nouvelle publication'}</h2>
          <button type="button" className="tool-btn" onClick={onClose} aria-label="Fermer"><Icon name="close" /></button>
        </div>
        <div className="editor-cols">
          <div>
            <div style={{ width: 150 }}><Cover book={b} /></div>
            <button type="button" className="btn btn--quiet btn--sm" style={{ marginTop: 8 }}>Changer la couverture</button>
            <p className="label" style={{ marginTop: '1rem' }}>Images intérieures (5 max.)</p>
            <div className="img-slots">{Array.from({ length: 5 }, (_, i) => <button type="button" key={i} className="img-slot"><Icon name="plus" size={16} /></button>)}</div>
          </div>
          <div className="form-grid">
            <label className="field"><span>Référence</span><input className="input" value={b.ref} onChange={(e) => set({ ref: e.target.value })} required /></label>
            <label className="field"><span>Collection</span>
              <select className="select" value={b.collection} onChange={(e) => set({ collection: e.target.value as Collection })}>
                {Object.entries(COLLECTIONS).map(([k, c]) => <option key={k} value={k}>{c.title}</option>)}
              </select>
            </label>
            <label className="field span-2"><span>Titre</span><input className="input" value={b.title} onChange={(e) => set({ title: e.target.value })} required /></label>
            <label className="field span-2"><span>Auteurs</span><input className="input" value={b.authors ?? ''} onChange={(e) => set({ authors: e.target.value })} /></label>
            <label className="field span-2"><span>Présentation</span><textarea className="textarea" value={b.description ?? ''} onChange={(e) => set({ description: e.target.value })} /></label>
            <label className="field"><span>Nombre de pages</span><input className="input num" type="number" min={1} value={b.pages ?? ''} onChange={(e) => set({ pages: Number(e.target.value) || null })} /></label>
            <div className="field"><span>Calculé automatiquement</span>
              <p className="calc num">{b.pages ? <>{bookWeight(b.pages)} g · {bookThickness(b.pages).toLocaleString('fr-FR')} cm</> : '—'}</p>
              <span className="hint">poids = pages × 2,5 + 47 · épaisseur = pages × 0,0049 + 0,3</span>
            </div>
            <label className="field"><span>Prix version papier (€)</span><input className="input num" type="number" min={0} step="0.5" value={b.pricePaper ?? ''} onChange={(e) => set({ pricePaper: e.target.value === '' ? null : Number(e.target.value) })} /></label>
            <label className="field"><span>Prix version numérique (€)</span><input className="input num" type="number" min={0} step="0.5" value={b.priceDigital ?? ''} onChange={(e) => set({ priceDigital: e.target.value === '' ? null : Number(e.target.value) })} /></label>
            <label className="check span-2"><input type="checkbox" checked={!!b.digitalMembersOnly} onChange={(e) => set({ digitalMembersOnly: e.target.checked })} /><span>Version numérique réservée aux membres</span></label>
            <label className="check span-2"><input type="checkbox" checked={!!b.digitalFreeForMembers} onChange={(e) => set({ digitalFreeForMembers: e.target.checked })} /><span>Gratuite pour les membres (Farda, publications offertes)</span></label>
            <label className="check span-2"><input type="checkbox" checked={!!b.printable} onChange={(e) => set({ printable: e.target.checked })} /><span>Autoriser impression et téléchargement dans la liseuse</span></label>
            <div className="field span-2">
              <span>Fichier PDF de la version numérique</span>
              <label className="dropzone">
                <input type="file" accept="application/pdf" className="sr-only" onChange={(e) => setPdf(e.target.files?.[0]?.name ?? null)} />
                <Icon name="download" />
                {pdf ? <span><strong>{pdf}</strong> — démo : en production, les pages sont converties en images dans votre navigateur puis envoyées au serveur.</span> : <span>Déposer le PDF ici ou cliquer pour choisir</span>}
              </label>
            </div>
          </div>
        </div>
        <div className="drawer__foot">
          <button type="button" className="btn btn--quiet" onClick={onClose}>Annuler</button>
          <button className="btn">Enregistrer</button>
        </div>
      </form>
    </div>
  );
}
