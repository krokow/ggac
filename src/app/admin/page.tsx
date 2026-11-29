'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useSession } from '@/lib/session';
import { ADMIN_USERS, VISITS_30, DURATIONS, SOURCES, ENGINES, LANGS } from '@/content/demo-admin';
import { isMembershipCurrent } from '@/lib/rules';
import { AdminHead } from '@/components/admin/AdminShell';
import { ColumnChart, BarList } from '@/components/admin/Charts';

const PERIODS = ['Aujourd’hui', '7 derniers jours', '30 derniers jours', 'Mois', 'Année'] as const;

export default function AdminHome() {
  const { orders, now } = useSession();
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>('30 derniers jours');
  const toPrepare = orders.filter((o) => o.status === 'payee').length;
  const toShip = orders.filter((o) => o.status === 'preparee').length;
  const toPay = orders.filter((o) => o.status === 'en_attente_paiement').length;
  const members = ADMIN_USERS.filter((u) => u.memberNumber);
  const current = members.filter((u) => isMembershipCurrent(u, now)).length;
  const series = period === '7 derniers jours' ? VISITS_30.slice(-7) : VISITS_30;
  const days = (i: number) => {
    const d = new Date(now); d.setDate(d.getDate() - (series.length - 1 - i));
    return d;
  };
  const totalVisitors = series.reduce((s, d) => s + d.visitors, 0);
  const totalPages = series.reduce((s, d) => s + d.pages, 0);

  return (
    <>
      <AdminHead title="Tableau de bord" />
      <div className="kpis">
        <Link href="/admin/commandes" className="kpi"><span className="kpi__v num">{toPrepare}</span><span>commande{toPrepare > 1 ? 's' : ''} à préparer</span></Link>
        <Link href="/admin/commandes" className="kpi"><span className="kpi__v num">{toShip}</span><span>à expédier</span></Link>
        <Link href="/admin/commandes" className="kpi"><span className="kpi__v num">{toPay}</span><span>règlement{toPay > 1 ? 's' : ''} à valider</span></Link>
        <Link href="/admin/utilisateurs" className="kpi"><span className="kpi__v num">{current}/{members.length}</span><span>adhérents à jour</span></Link>
      </div>

      <section className="panel" style={{ marginTop: '1.5rem' }}>
        <div className="panel__head">
          <h2>Fréquentation</h2>
          <div className="seg" role="group" aria-label="Période">
            {PERIODS.map((p) => <button key={p} aria-pressed={period === p} onClick={() => setPeriod(p)}>{p}</button>)}
          </div>
        </div>
        <div className="stat-row">
          <div><span className="label">Visiteurs</span><strong className="num">{totalVisitors.toLocaleString('fr-FR')}</strong></div>
          <div><span className="label">Pages vues</span><strong className="num">{totalPages.toLocaleString('fr-FR')}</strong></div>
          <div><span className="label">Pages par visiteur</span><strong className="num">{(totalPages / totalVisitors).toLocaleString('fr-FR', { maximumFractionDigits: 1 })}</strong></div>
        </div>
        <p className="label" style={{ marginBottom: 4 }}>Visiteurs par jour</p>
        <ColumnChart
          label="Visiteurs par jour"
          data={series.map((d, i) => ({ x: days(i).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }), v: d.visitors }))}
          format={(v) => `${v} visiteurs`}
          xLabel={(i) => (series.length <= 7 || i % 5 === 0 ? days(i).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : null)}
        />
        <p className="small muted" style={{ marginBottom: 0 }}>Démo : chiffres simulés. Mesure d’audience hébergée sur le serveur, sans cookie publicitaire.</p>
      </section>

      <div className="admin-grid">
        <section className="panel"><h3>Visites par durée</h3><BarList data={DURATIONS} /></section>
        <section className="panel"><h3>Affluents</h3><BarList data={SOURCES} unit=" %" /><h3 style={{ marginTop: '1.5rem' }}>Moteurs de recherche</h3><BarList data={ENGINES} unit=" %" /></section>
        <section className="panel"><h3>Langues des visiteurs</h3><BarList data={LANGS} unit=" %" /></section>
      </div>
    </>
  );
}
