import Link from 'next/link';
import { BOOKS, BOOK_MAP, nouveautes, dictionnairesParCommune } from '@/content/catalogue';
import { AGENDA } from '@/content/agenda';
import { SITE } from '@/content/site';
import { BookCard } from '@/components/BookCard';
import { Cover } from '@/components/Cover';
import { Icon } from '@/components/Icon';
import { NextPermanence, UpcomingEvents } from '@/components/home/HomeAgenda';
import { CommuneFinder } from '@/components/home/CommuneFinder';
import { MemberTeaser } from '@/components/home/MemberTeaser';

export default function Home() {
  const fan = ['DF92', 'DF45', 'FA101', 'DF117'].map((r) => BOOK_MAP.get(r)!).filter(Boolean);
  const dicts = dictionnairesParCommune();
  const manifestations = AGENDA.filter((r) => r.kind === 'manifestation');

  return (
    <>
      <section className="hero">
        <div className="wrap hero__grid">
          <div className="hero__text">
            <p className="hero__kicker">Association de généalogie · Escaudœuvres (59)</p>
            <h1>Retrouvez vos ancêtres du Cambrésis</h1>
            <p className="hero__lead">
              Registres dépouillés, dictionnaires des familles commune par commune, bases de données en ligne et entraide entre
              passionnés, sur les {SITE.communes} communes du Cambrésis historique.
            </p>
            <div className="hero__actions">
              <Link href="/adhesion" className="btn btn--lg btn--or">Adhérer au G.G.A.C.</Link>
              <Link href="/publications" className="btn btn--lg btn--outline-light">Parcourir les publications</Link>
            </div>
          </div>
          <div className="hero__visual" aria-hidden>
            <div className="bookrow">
              {fan.map((b) => (
                <div key={b.ref} className="bookrow__item">
                  <Cover book={b} eager />
                </div>
              ))}
            </div>
            <NextPermanence />
          </div>
        </div>
        <div className="wrap">
          <dl className="facts">
            <div><dt>communes étudiées</dt><dd data-count={SITE.communes}>{SITE.communes}</dd></div>
            <div><dt>communes avec leur dictionnaire</dt><dd data-count={dicts.length}>{dicts.length}</dd></div>
            <div><dt>actes numérisés consultables au local</dt><dd data-count={3} data-suffix=" M">3 M</dd></div>
            <div><dt>numéros de Farda depuis 1993</dt><dd data-count={101}>101</dd></div>
          </dl>
        </div>
      </section>

      <section className="section offer">
        <div className="wrap">
          <div className="section-head">
            <h2>Ce que vous trouverez chez nous</h2>
          </div>
          <div className="offer__grid">
            <article className="offer__card">
              <p className="offer__kicker">Au local</p>
              <h3>Les permanences</h3>
              <p>
                Le mercredi et le 4<sup>e</sup> samedi du mois, de 14 h à 17 h : généathèque de plus de {SITE.actes} d’actes, Geneanet et
                Filae en accès privilège, Généatique et Heredis, et toutes nos publications.
              </p>
              <Link href="/agenda" className="link-arrow">Dates et accès</Link>
            </article>
            <article className="offer__card">
              <p className="offer__kicker">À lire</p>
              <h3>Les publications</h3>
              <p>
                La revue <em>Farda</em> trois fois par an, les dictionnaires des familles, des monographies et des relevés. Imprimés à la
                demande, en papier ou en numérique.
              </p>
              <Link href="/publications" className="link-arrow">Le catalogue</Link>
            </article>
            <article className="offer__card">
              <p className="offer__kicker">En ligne</p>
              <h3>L’espace membre</h3>
              <p>
                Tous les <em>Farda</em> depuis {SITE.fardaSince}, la base des décès depuis 1970 et bientôt les recensements et les
                registres paroissiaux de Cambrai.
              </p>
              <Link href="/espace-membre" className="link-arrow">Accéder à mon espace</Link>
            </article>
          </div>
        </div>
      </section>

      <section className="section section--tinted" id="nouveautes">
        <div className="wrap">
          <div className="section-head">
            <h2>Nouvelles publications</h2>
            <Link href="/publications" className="link-arrow">Toutes les publications ({BOOKS.length})</Link>
          </div>
          <div className="book-grid book-grid--row">
            {nouveautes().map((b) => (
              <BookCard key={b.ref} book={b} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap finder">
          <div>
            <h2>Votre commune a-t-elle son dictionnaire&nbsp;?</h2>
            <p className="muted">
              {dicts.length} communes disposent déjà de leur dictionnaire des familles : toutes les biographies des habitants, des registres
              paroissiaux jusqu’au milieu du XX<sup>e</sup> siècle.
            </p>
          </div>
          <CommuneFinder />
        </div>
      </section>

      <section className="section section--tinted">
        <div className="wrap">
          <div className="section-head">
            <h2>Où nous rencontrer</h2>
            <Link href="/agenda" className="link-arrow">Tout l’agenda</Link>
          </div>
          <UpcomingEvents events={manifestations} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <MemberTeaser />
        </div>
      </section>

      <section className="section visit">
        <div className="wrap visit__grid">
          <div>
            <h2>Venir au local</h2>
            <p>
              <Icon name="pin" size={18} /> {SITE.local.label}
              <br />
              {SITE.local.street}, {SITE.local.city}
            </p>
            <p className="muted small">{SITE.local.parking}</p>
            <p className="muted small">
              L’accès aux permanences est réservé aux membres à jour de leur cotisation, sur présentation de la carte d’adhérent de l’année
              en cours. Première visite ? Écrivez-nous, nous vous accueillerons.
            </p>
          </div>
          <div>
            <h2>Nous écrire</h2>
            <p>
              <Icon name="mail" size={18} /> <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </p>
            <p>{SITE.postal.join(', ')}</p>
            <Link href="/contact" className="btn btn--quiet">Formulaire de contact</Link>
          </div>
        </div>
      </section>
    </>
  );
}
