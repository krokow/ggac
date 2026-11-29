'use client';
import Link from 'next/link';
import { useSession } from '@/lib/session';
import { isAdherent, isMembershipCurrent } from '@/lib/rules';
import { asset } from '@/lib/paths';
import { Icon } from '@/components/Icon';

export default function Carte() {
  const { user, now } = useSession();
  if (!user) return null;
  if (!isAdherent(user)) return <div className="wrap" style={{ padding: '3rem 0' }}><p>La carte de membre est réservée aux adhérents. <Link href="/adhesion">Adhérer</Link></p></div>;
  const valid = isMembershipCurrent(user, now);
  return (
    <div className="wrap print-page">
      <div className="print-actions">
        <Link href="/espace-membre" className="btn btn--quiet btn--sm"><Icon name="prev" size={16} /> Espace membre</Link>
        <button className="btn btn--sm" onClick={() => window.print()}><Icon name="print" size={16} /> Imprimer / enregistrer en PDF</button>
      </div>
      {!valid && <p className="notice notice--warn">Cette carte correspond à votre dernière cotisation ({user.paidYear}). Renouvelez votre adhésion pour obtenir la carte de l’année en cours.</p>}
      <div className="member-card">
        <div className="member-card__head">
          <img src={asset('/img/logo-blasons.png')} alt="" />
          <div>
            <p className="member-card__org">Groupe des Généalogistes<br />Amateurs du Cambrésis</p>
            <p className="member-card__kind">Carte de membre</p>
          </div>
          <p className="member-card__year num">{user.paidYear}</p>
        </div>
        <div className="member-card__body">
          <p className="member-card__name">{user.civility} {user.firstName} {user.lastName}</p>
          <dl>
            <div><dt>N° de membre</dt><dd className="num">{user.memberNumber}</dd></div>
            <div><dt>Adhérent depuis</dt><dd className="num">{user.affiliationYear}</dd></div>
            <div><dt>Valable jusqu’au</dt><dd className="num">31/12/{user.paidYear}</dd></div>
          </dl>
        </div>
        <p className="member-card__foot">Médiathèque « Liberté » · 292 rue Jean Jaurès · 59161 Escaudœuvres · contact@ggac.fr</p>
      </div>
      <p className="small muted" style={{ textAlign: 'center' }}>À présenter lors des permanences. En production, la carte est générée en PDF par le serveur.</p>
    </div>
  );
}
