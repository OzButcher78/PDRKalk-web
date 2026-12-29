'use client';

import {useEffect} from 'react';

/**
 * One observer for the small line icons and the workflow stepper.
 *
 * Every `[data-animate]` element is complete at rest — also without scripts
 * and under prefers-reduced-motion. It plays once when it scrolls into view
 * (`.playing` + `.arrival`, staggered through `--order` for elements that
 * arrive together) and, unless it is `data-animate="once"`, again when its
 * card is hovered or reached with the keyboard ("icon": an icon tile,
 * "flow": the licence steps). The motion itself is CSS
 * (app/globals.css, "Icon motion"); this only adds and removes the classes.
 *
 * Mounted once per home page; renders nothing.
 */
export default function IconMotion() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>('[data-animate]');
    if (
      !targets.length ||
      !('IntersectionObserver' in window) ||
      !('getAnimations' in Element.prototype) ||
      typeof CSSAnimation === 'undefined'
    ) return;

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const listeners = new AbortController();

    async function play(el: HTMLElement, first = false) {
      if (!motion.matches || el.classList.contains('playing')) return;
      el.classList.toggle('arrival', first);
      el.classList.add('playing');
      // Parts start at different times. Ignore further triggers until every
      // part has settled, including an animation the browser cancelled.
      const parts = el.getAnimations({subtree: true}).filter(a => a instanceof CSSAnimation);
      await Promise.allSettled(parts.map(part => part.finished));
      el.classList.remove('playing', 'arrival');
    }

    const observer = new IntersectionObserver(entries => {
      // Only elements that arrive in the same frame are staggered; on a phone
      // the next card may appear long after the previous one has finished.
      let order = 0;
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        // A list of steps is taller than an icon: half of it in view is enough.
        const need = el.dataset.animate === 'flow' ? 0.5 : 0.8;
        if (!entry.isIntersecting || entry.intersectionRatio < need) continue;
        observer.unobserve(el);
        el.style.setProperty('--order', String(Math.min(order++, 5)));
        void play(el, true);
      }
    }, {threshold: [0.5, 0.8]});

    for (const el of targets) {
      observer.observe(el);
      if (el.dataset.animate === 'once' || !el.parentElement) continue;
      const card = el.parentElement;
      const {signal} = listeners;
      // Touch also fires pointerenter. Taps and links are left alone.
      card.addEventListener('pointerenter', () => void play(el), {signal});
      card.addEventListener('focusin', event => {
        if (event.target instanceof Element && event.target.matches(':focus-visible')) void play(el);
      }, {signal});
    }

    return () => {
      observer.disconnect();
      listeners.abort();
    };
  }, []);

  return null;
}
