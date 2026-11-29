'use client';
import Link from 'next/link';
import { useSession } from '@/lib/session';
import { hasMemberAccess } from '@/lib/rules';
import { Icon } from '../Icon';

export function MemberTeaser() {
  const { user, now } = useSession();
  const ok = hasMemberAccess(user, now);
  return (
    <div className="member-teaser">
      <div>
        <p className="label">Espace membre</p>
        <h2>Vos recherches, depuis chez vous</h2>
        <p>
          Les adhérents consultent en ligne, où qu’ils soient, la bibliothèque numérique et les bases de données de l’association.
        </p>
        {ok ? (
          <Link href="/espace-membre" className="btn btn--azur">Ouvrir mon espace</Link>
        ) : user ? (
          <Link href="/adhesion" className="btn btn--azur">{user.role === 'membre' ? 'Renouveler mon adhésion' : 'Adhérer'}</Link>
        ) : (
          <div className="hero__actions">
            <Link href="/connexion" className="btn btn--azur">Se connecter</Link>
            <Link href="/adhesion" className="btn btn--quiet">Devenir membre</Link>
          </div>
        )}
      </div>
      <ul className="member-teaser__list">
        <li><Icon name="book" /><div><strong>Bibliothèque numérique</strong><span>Tous les Farda depuis 1993, quatre publications offertes et vos livres numériques achetés.</span></div></li>
        <li><Icon name="database" /><div><strong>Base des décès depuis 1970</strong><span>Près de 185 000 personnes nées ou décédées dans la zone d’action.</span></div></li>
        <li><Icon name="file" /><div><strong>Vos documents</strong><span>Carte de membre de l’année, reçu fiscal pour vos dons, suivi de vos commandes.</span></div></li>
        <li className="is-soon"><Icon name="grid" /><div><strong>Bientôt</strong><span>Registres paroissiaux de Cambrai, recensements de 1896 à 1921, morts pour la France, arbres des dictionnaires.</span></div></li>
      </ul>
    </div>
  );
}
