'use client';
import Link from 'next/link';
import { useSession } from '@/lib/session';
import { hasMemberAccess, isAdherent, eur, frDate, COTISATIONS } from '@/lib/rules';
import { BOOK_MAP } from '@/content/catalogue';
import { Icon } from '@/components/Icon';
import { OrderStatusTag } from '@/components/member/OrderStatusTag';

export default function Dashboard() {
  const { user, now, orders } = useSession();
  if (!user) return null;
  const access = hasMemberAccess(user, now);
  const mine = orders.filter((o) => o.userId === user.id).slice(0, 3);
  const don = user.formule === 'bienfaiteur' ? COTISATIONS.bienfaiteur.amount - COTISATIONS.individuel.amount : 0;

  return (
    <div className="dash">
      <div className="dash__main stack" style={{ ['--stack' as string]: '2rem' }}>
        {!isAdherent(user) && (
          <div className="panel panel--accent">
            <h2>Devenez membre du G.G.A.C.</h2>
            <p>Votre compte vous permet de commander des publications. En adhérant (30 € par an), vous accédez aussi à la bibliothèque numérique, à la base des décès et aux permanences du local.</p>
            <Link href="/adhesion" className="btn">Adhérer</Link>
          </div>
        )}

        <section>
          <h2 className="dash__h">Ressources</h2>
          <div className="tiles">
            <Link href="/espace-membre/bibliotheque" className={`tile ${access ? '' : 'is-locked'}`}>
              <Icon name="book" size={26} />
              <strong>Bibliothèque numérique</strong>
              <span>Farda depuis 1993, publications offertes{user.digitalPurchases.length ? `, vos ${user.digitalPurchases.length} livres numériques` : ''}{user.role !== 'membre' && isAdherent(user) ? ' et toutes les publications (bénévoles)' : ''}.</span>
              {!access && <span className="tile__lock"><Icon name="lock" size={14} /> Réservé aux adhérents à jour</span>}
            </Link>
            <Link href="/espace-membre/deces" className={`tile ${access ? '' : 'is-locked'}`}>
              <Icon name="database" size={26} />
              <strong>Base des décès depuis 1970</strong>
              <span>184 904 personnes nées ou décédées dans les 213 communes de la zone d’action.</span>
              {!access && <span className="tile__lock"><Icon name="lock" size={14} /> Réservé aux adhérents à jour</span>}
            </Link>
            <div className="tile is-soon">
              <Icon name="grid" size={26} />
              <strong>Prochainement</strong>
              <span>Baptêmes, mariages et sépultures de Cambrai · recensements 1896–1921 · morts pour la France · arbres des dictionnaires des familles.</span>
            </div>
          </div>
        </section>

        <section>
          <div className="panel__head">
            <h2 className="dash__h" style={{ margin: 0 }}>Dernières commandes</h2>
            <Link href="/espace-membre/commandes" className="link-arrow small">Toutes mes commandes</Link>
          </div>
          {mine.length ? (
            <div className="table-scroll">
              <table className="table">
                <thead><tr><th>N°</th><th>Date</th><th>Articles</th><th className="num">Total</th><th>État</th></tr></thead>
                <tbody>
                  {mine.map((o) => (
                    <tr key={o.id}>
                      <td className="num">{o.number}</td>
                      <td>{frDate(o.date, { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                      <td>{o.lines.map((l) => BOOK_MAP.get(l.ref)?.commune ?? l.title).join(', ')}</td>
                      <td className="num">{eur(o.total)}</td>
                      <td><OrderStatusTag status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">Aucune commande pour le moment. <Link href="/publications">Voir les publications</Link></p>
          )}
        </section>
      </div>

      <aside className="stack">
        {isAdherent(user) && (
          <div className="panel">
            <h3>Mes documents</h3>
            <ul className="doc-list">
              <li>
                <Icon name="card" />
                <Link href="/espace-membre/carte">Carte de membre {user.paidYear}</Link>
              </li>
              {don > 0 && (
                <li>
                  <Icon name="file" />
                  <Link href="/espace-membre/recu-fiscal">Reçu fiscal {user.paidYear} — don de {eur(don)}</Link>
                </li>
              )}
              <li>
                <Icon name="download" />
                <a href="#" onClick={(e) => e.preventDefault()}>Tarifs des publications (PDF)</a>
              </li>
              <li>
                <Icon name="download" />
                <a href="#" onClick={(e) => e.preventDefault()}>Bon de commande (PDF)</a>
              </li>
            </ul>
          </div>
        )}
        <div className="panel">
          <h3>Mon compte</h3>
          <dl className="kv small">
            <dt>Nom</dt><dd>{user.civility} {user.firstName} {user.lastName}</dd>
            <dt>E-mail</dt><dd style={{ wordBreak: 'break-all' }}>{user.email}</dd>
            {user.formule && (<><dt>Formule</dt><dd>{COTISATIONS[user.formule].label.replace('Membre adhérent — ', '')}</dd></>)}
          </dl>
          <p style={{ marginBottom: 0, marginTop: '1rem' }}><Link href="/espace-membre/profil" className="link-arrow small">Modifier mes informations</Link></p>
        </div>
      </aside>
    </div>
  );
}
