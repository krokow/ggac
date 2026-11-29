'use client';
/**
 * Animations globales, sans dépendance :
 *  - apparition au défilement (IntersectionObserver), en cascade dans les grilles
 *  - inclinaison 3D des couvertures au survol
 *  - halo qui suit le curseur et parallaxe dans le hero
 *  - compteurs animés ([data-count])
 * Tout est neutralisé si l'utilisateur préfère réduire les animations.
 */
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const REVEAL = [
  '.section-head',
  '.offer__card',
  '.book-grid > *',
  '.event',
  '.finder > *',
  '.member-teaser',
  '.member-teaser__list li',
  '.visit__grid > *',
  '.coll-block__head',
  '.coll-nav',
  '.dict-list li:not(.letter)',
  '.tiles > *',
  '.panel',
  '.shelf > *',
  '.prose > *',
  '.book > *',
  '.cart-line',
  '.tarifs > div',
  '.kpis > *',
  '.footer-grid > *',
  '.page-head h1',
  '.page-head .lead',
].join(',');

const TILT = '.book-card, .bookrow__item, .shelf__item';

export function Motion() {
  const pathname = usePathname();

  // apparition au défilement
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('motion');

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const el = e.target as HTMLElement;
            el.classList.add('is-in', 'reveal-wait');
            io.unobserve(el);
            // la cascade ne s'applique qu'à l'apparition, pas aux survols suivants
            window.setTimeout(() => el.classList.remove('reveal-wait'), 1600);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );

    const tag = () => {
      const els = document.querySelectorAll<HTMLElement>(REVEAL);
      const perParent = new Map<Element | null, number>();
      els.forEach((el) => {
        if (el.dataset.reveal) return;
        if (el.closest('.drawer, .demobar, .reader, .dropdown')) return;
        const i = perParent.get(el.parentElement) ?? 0;
        perParent.set(el.parentElement, i + 1);
        el.dataset.reveal = '1';
        el.style.setProperty('--i', String(Math.min(i, 8)));
        io.observe(el);
      });
    };

    tag();
    let t: number | undefined;
    const mo = new MutationObserver(() => {
      window.clearTimeout(t);
      t = window.setTimeout(tag, 60);
    });
    const main = document.getElementById('contenu');
    if (main) mo.observe(main, { childList: true, subtree: true });
    // filet de sécurité : rien ne doit rester invisible
    const safety = window.setTimeout(() => document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in')), 4000);
    return () => {
      io.disconnect();
      mo.disconnect();
      window.clearTimeout(t);
      window.clearTimeout(safety);
    };
  }, [pathname]);

  // compteurs
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const els = document.querySelectorAll<HTMLElement>('[data-count]');
    if (reduce || !els.length) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        const el = e.target as HTMLElement;
        const to = Number(el.dataset.count);
        const suffix = el.dataset.suffix ?? '';
        const start = performance.now();
        const dur = 1400;
        const step = (now: number) => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(to * eased).toLocaleString('fr-FR') + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }, { threshold: 0.5 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  // inclinaison des couvertures + halo du hero + parallaxe
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (reduce) return;

    const onMove = (e: PointerEvent) => {
      if (!fine) return;
      const target = e.target as Element | null;
      const card = target?.closest<HTMLElement>(TILT);
      if (card) {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', `${x * 14}deg`);
        card.style.setProperty('--rx', `${-y * 10}deg`);
        card.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
        card.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
      }
      const hero = target?.closest<HTMLElement>('.hero');
      if (hero) {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', `${e.clientX - r.left}px`);
        hero.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
    };
    const onOut = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest<HTMLElement>(TILT);
      if (card && !card.contains(e.relatedTarget as Node)) {
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      }
    };
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        document.documentElement.style.setProperty('--sy', String(Math.min(y, 1200)));
        document.documentElement.classList.toggle('is-scrolled', y > 40);
      });
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerout', onOut, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerout', onOut);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
