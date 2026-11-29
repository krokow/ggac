import type { Metadata } from 'next';
import { SITE } from '@/content/site';
import { PageHead } from '@/components/PageHead';

export const metadata: Metadata = { title: 'Mentions légales' };

export default function Mentions() {
  return (
    <>
      <PageHead title="Mentions légales" crumbs={[{ label: 'Mentions légales' }]} />
      <div className="wrap prose">
        <div className="pending-block" style={{ marginBottom: '2rem' }}>
          <p style={{ margin: 0 }}>Textes provisoires : les mentions légales, la politique de confidentialité et les CGV seront rédigés à partir des informations transmises par l’association, puis validés par elle avant la mise en ligne.</p>
        </div>
        <h2>Éditeur</h2>
        <p>{SITE.name} — association loi 1901<br />Siège : {SITE.local.street}, {SITE.local.city}<br />RNA : {SITE.rna} — SIREN : {SITE.siren}<br />Contact : <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
        <h2>Hébergement</h2>
        <p>Serveur privé virtuel (VPS) — hébergeur à préciser.</p>
        <h2 id="confidentialite">Données personnelles</h2>
        <p>Les données collectées (compte, adhésion, commandes) servent uniquement à la gestion de l’association et ne sont jamais cédées. Vous pouvez les consulter et les modifier dans votre espace membre, et demander leur suppression à {SITE.email}. Le site mesure son audience sans cookie publicitaire.</p>
        <h2 id="cgv">Conditions générales de vente</h2>
        <p>Les publications sont imprimées à la demande. Les prix sont indiqués en euros, l’association n’étant pas assujettie à la TVA. Les frais d’envoi sont calculés selon le poids et l’épaisseur des livres. Les versions numériques sont accessibles en lecture dans l’espace membre, sans téléchargement.</p>
      </div>
    </>
  );
}
