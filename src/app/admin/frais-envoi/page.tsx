'use client';
import { useState } from 'react';
import { SHIPPING_GRID, eur } from '@/lib/rules';
import { AdminHead } from '@/components/admin/AdminShell';
import { Icon } from '@/components/Icon';

export default function Frais() {
  const [grid, setGrid] = useState(SHIPPING_GRID);
  const [saved, setSaved] = useState(false);
  const edit = (k: 'lettre' | 'colis', i: number, f: 'maxWeight' | 'price', v: number) => {
    setGrid((g) => ({ ...g, [k]: g[k].map((b, j) => (j === i ? { ...b, [f]: v } : b)) }));
    setSaved(false);
  };
  return (
    <>
      <AdminHead title="Frais d’envoi" />
      <p className="muted">Tarifs par tranche de poids. Une commande part en lettre suivie si l’épaisseur totale ne dépasse pas {grid.lettreMaxThickness} cm et le poids la dernière tranche « lettre » ; sinon en colis.</p>
      {saved && <div className="notice notice--ok" style={{ marginBottom: '1rem' }}><Icon name="check" /><div>Grille enregistrée.</div></div>}
      <form onSubmit={(e) => { e.preventDefault(); setSaved(true); }}>
        <div className="admin-grid admin-grid--2">
          {(['lettre', 'colis'] as const).map((k) => (
            <section key={k} className="panel">
              <h3>{k === 'lettre' ? 'Lettre suivie' : 'Colis'}</h3>
              <table className="table">
                <thead><tr><th>Jusqu’à (g)</th><th className="num">Tarif (€)</th></tr></thead>
                <tbody>
                  {grid[k].map((b, i) => (
                    <tr key={i}>
                      <td>{Number.isFinite(b.maxWeight) ? <input className="input num" type="number" value={b.maxWeight} onChange={(e) => edit(k, i, 'maxWeight', Number(e.target.value))} style={{ maxWidth: 120 }} /> : 'au-delà'}</td>
                      <td className="num"><input className="input num" type="number" step="0.01" value={b.price} onChange={(e) => edit(k, i, 'price', Number(e.target.value))} style={{ maxWidth: 110 }} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="small muted" style={{ marginBottom: 0 }}>Exemple : un dictionnaire de 400 pages pèse {400 * 2.5 + 47} g → {eur(grid[k].find((b) => 1047 <= b.maxWeight)?.price ?? 0)}</p>
            </section>
          ))}
        </div>
        <label className="field" style={{ maxWidth: 260, marginTop: '1rem' }}><span>Épaisseur max. en lettre (cm)</span><input className="input num" type="number" step="0.1" value={grid.lettreMaxThickness} onChange={(e) => setGrid({ ...grid, lettreMaxThickness: Number(e.target.value) })} /></label>
        <button className="btn" style={{ marginTop: '1rem' }}>Enregistrer la grille</button>
      </form>
    </>
  );
}
