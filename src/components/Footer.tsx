import Link from 'next/link';
import { SITE } from '@/content/site';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <p className="footer-brand">Groupe des Généalogistes<br />Amateurs du Cambrésis</p>
          <p style={{ marginBottom: '0.6rem' }}>
            {SITE.local.label}<br />
            {SITE.local.street}, {SITE.local.city}
          </p>
          <p className="small" style={{ color: '#a9a597' }}>
            Association loi 1901 reconnue d’intérêt général depuis le {SITE.interetGeneral}.
          </p>
        </div>
        <div>
          <h2>L’association</h2>
          <ul>
            <li><Link href="/association/presentation">Présentation</Link></li>
            <li><Link href="/agenda">Agenda et permanences</Link></li>
            <li><Link href="/adhesion">Adhérer</Link></li>
            <li><Link href="/association/zone-d-action">Zone d’action</Link></li>
          </ul>
        </div>
        <div>
          <h2>Publications</h2>
          <ul>
            <li><Link href="/publications/farda">Farda</Link></li>
            <li><Link href="/publications/dictionnaires">Dictionnaires des familles</Link></li>
            <li><Link href="/publications/editions">Éditions du G.G.A.C.</Link></li>
            <li><Link href="/panier">Panier</Link></li>
          </ul>
        </div>
        <div>
          <h2>Nous joindre</h2>
          <ul>
            <li><Link href="/contact">Nous écrire</Link></li>
            <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li>{SITE.postal.join(' — ')}</li>
            <li><Link href="/espace-membre">Espace membre</Link></li>
          </ul>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© G.G.A.C. {new Date().getFullYear()}</span>
        <span>
          <Link href="/mentions-legales">Mentions légales</Link> · <Link href="/mentions-legales#confidentialite">Confidentialité</Link> ·{' '}
          <Link href="/mentions-legales#cgv">Conditions de vente</Link> · <Link href="/plan-du-site">Plan du site</Link>
        </span>
      </div>
    </footer>
  );
}
