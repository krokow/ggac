'use client';
import Link from 'next/link';
import { useSession } from '@/lib/session';
import { COTISATIONS, eur } from '@/lib/rules';
import { SITE } from '@/content/site';
import { Icon } from '@/components/Icon';

export default function Recu() {
  const { user } = useSession();
  if (!user) return null;
  const don = user.formule === 'bienfaiteur' ? COTISATIONS.bienfaiteur.amount - COTISATIONS.individuel.amount : 0;
  return (
    <div className="wrap print-page">
      <div className="print-actions">
        <Link href="/espace-membre" className="btn btn--quiet btn--sm"><Icon name="prev" size={16} /> Espace membre</Link>
        <button className="btn btn--sm" onClick={() => window.print()}><Icon name="print" size={16} /> Imprimer / enregistrer en PDF</button>
      </div>
      <article className="receipt">
        <header>
          <p className="label">Reçu au titre des dons à certains organismes d’intérêt général</p>
          <p className="small muted">Articles 200, 238 bis et 978 du code général des impôts — modèle Cerfa n° 11580</p>
          <p className="receipt__num num">Reçu n° {user.paidYear}-{String(user.memberNumber).padStart(4, '0')}</p>
        </header>
        <section>
          <h2>Bénéficiaire</h2>
          <p>{SITE.name}<br />{SITE.local.street}, {SITE.local.city}<br />Association loi 1901 reconnue d’intérêt général (rescrit du {SITE.interetGeneral})</p>
        </section>
        <section>
          <h2>Donateur</h2>
          <p>{user.civility} {user.firstName} {user.lastName}<br />{user.shippingAddress.line1}<br />{user.shippingAddress.postalCode} {user.shippingAddress.city}</p>
        </section>
        <section>
          <h2>Don</h2>
          <p>Le bénéficiaire reconnaît avoir reçu au titre des dons et versements ouvrant droit à réduction d’impôt la somme de <strong>{eur(don)}</strong>, versée en {user.paidYear} en complément de la cotisation annuelle.</p>
          <p className="small muted">Forme du don : déclaration de don manuel — nature : numéraire.</p>
        </section>
        <footer className="small muted">Document de démonstration — modèle définitif à valider par l’association.</footer>
      </article>
    </div>
  );
}
