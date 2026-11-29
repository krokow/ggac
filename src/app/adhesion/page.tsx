import type { Metadata } from 'next';
import { SITE } from '@/content/site';
import { COTISATIONS, SUPPLEMENT_POSTAL_ETRANGER } from '@/lib/rules';
import { PageHead } from '@/components/PageHead';
import { MembershipForm } from '@/components/member/MembershipForm';

export const metadata: Metadata = { title: 'Adhérer' };

export default function Adhesion() {
  return (
    <>
      <PageHead
        title="Adhérer au G.G.A.C."
        crumbs={[{ label: 'L’association', href: '/association/presentation' }, { label: 'Adhésion' }]}
        lead="L’adhésion vous ouvre la bibliothèque du local pendant les permanences, la revue Farda trois fois par an et l’espace membre en ligne."
      />
      <div className="wrap with-aside with-aside--right">
        <div>
          <h2>Cotisation annuelle (année civile)</h2>
          <div className="tarifs">
            {Object.entries(COTISATIONS).map(([k, c]) => (
              <div key={k}>
                <p className="label" style={{ marginBottom: 4 }}>{c.label.split(' — ')[0]}</p>
                <p className="amount num" style={{ margin: 0 }}>{c.amount} €</p>
                <p className="small muted" style={{ margin: 0 }}>{c.label.split(' — ')[1] ?? c.detail}</p>
              </div>
            ))}
          </div>
          <div className="prose">
            <p>
              En devenant membre, vous accédez à l’espace membre : consultation gratuite et illimitée de tous les numéros de <em>Farda</em>, de
              quatre publications, et recherches dans la base des personnes décédées depuis 1970. D’autres bases seront ajoutées au fil du
              temps.
            </p>
            <p>
              L’association est reconnue d’intérêt général depuis le {SITE.interetGeneral} et peut émettre des reçus fiscaux : tout montant
              versé au-delà de votre cotisation est un don, qui ouvre droit à une réduction d’impôt de 66 %. Le reçu est téléchargeable dans
              votre espace membre.
            </p>
            <p className="small muted">Supplément postal DOM-TOM et étranger : {SUPPLEMENT_POSTAL_ETRANGER} € par an (version papier de Farda).</p>
          </div>
          <h2 style={{ marginTop: '2.5rem' }}>Adhérer ou renouveler en ligne</h2>
          <MembershipForm />
        </div>
        <aside className="stack">
          <div className="panel">
            <h3>Autres modes de règlement</h3>
            <ul className="small" style={{ paddingLeft: '1.1em' }}>
              <li><strong>France :</strong> chèque, mandat postal ou administratif, à l’ordre du G.G.A.C.</li>
              <li><strong>Étranger :</strong> mandat postal international ou International Money Order en euros.</li>
              <li><strong>Pour tous :</strong> espèces lors des permanences, ou virement — IBAN {SITE.iban}.</li>
            </ul>
            <p className="small" style={{ marginBottom: 0 }}>Courrier : {SITE.postal.join(', ')}.</p>
          </div>
          <div className="panel">
            <h3>Votre adhésion comprend</h3>
            <ul className="small" style={{ paddingLeft: '1.1em', marginBottom: 0 }}>
              <li>la revue <em>Farda</em> (3 numéros par an)</li>
              <li>l’accès au local et à la généathèque</li>
              <li>la bibliothèque numérique</li>
              <li>la base des décès depuis 1970</li>
              <li>la publication de vos questions dans <em>Farda</em></li>
              <li>votre carte de membre à télécharger</li>
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
