"use client";

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const TARGETS = '#main-content :is(article, section, .grid > *)';

// Fades in content and photos below the fold as they scroll into view.
// Only elements still below the viewport at mount are hidden, so first paint, no-JS and crawlers see everything.
export default function RevealOnScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const main = document.getElementById('main-content');
    if (!main || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver((entries) => {
      let i = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        io.unobserve(el);
        el.style.transitionDelay = `${Math.min(i++, 5) * 70}ms`;
        el.classList.add('reveal-in');
        // Drop the classes afterwards so hover transforms and transitions work as before.
        setTimeout(() => {
          el.classList.remove('reveal-pending', 'reveal-in');
          el.style.transitionDelay = '';
        }, 1100);
      }
    }, { rootMargin: '0px 0px -8% 0px' });

    const done = new WeakSet();
    const scan = () => {
      const fold = window.innerHeight;
      main.querySelectorAll(TARGETS).forEach((el) => {
        if (done.has(el)) return;
        done.add(el);
        if (el.getBoundingClientRect().top < fold) return;
        el.classList.add('reveal-pending');
        io.observe(el);
      });
      main.querySelectorAll('img').forEach((img) => {
        if (done.has(img)) return;
        done.add(img);
        if (img.complete && img.naturalWidth) return;
        img.classList.add('img-loading');
        const settle = () => img.classList.replace('img-loading', 'img-fade-in');
        img.addEventListener('load', settle, { once: true });
        img.addEventListener('error', settle, { once: true });
      });
    };

    scan();
    // Catches cards added later: category filters, pagination, client fetches.
    let frame = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scan);
    });
    mo.observe(main, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return null;
}
