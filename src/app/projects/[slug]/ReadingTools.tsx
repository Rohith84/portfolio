'use client';

import { useEffect, useState } from 'react';

export function CopyCode({ code }: { code: string }) {
  const [status, setStatus] = useState('');
  useEffect(() => {
    if (!status) return;
    const timeout = setTimeout(() => setStatus(''), 2500);
    return () => clearTimeout(timeout);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus('Copied');
    } catch {
      setStatus('Select code to copy');
    }
  }
  return <button className="copy-code" onClick={copy} aria-live="polite">{status || 'Copy code'}</button>;
}

export function ReadingMotion({ slug }: { slug: string }) {
  useEffect(() => {
    const match = window.matchMedia('(prefers-reduced-motion: reduce)');
    let disposed = false;
    let revert = () => {};
    if (!match.matches) {
      Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{gsap}, {ScrollTrigger}]) => {
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          document.querySelectorAll<HTMLElement>('.technical-study [data-reveal]').forEach(el => {
            gsap.from(el, { y: 12, duration: .48, ease: 'power2.out', immediateRender: false,
              scrollTrigger: { trigger: el, start: 'top 96%', once: true } });
          });
        });
        revert = () => mm.revert();
      });
    }
    return () => { disposed = true; revert(); };
  }, [slug]);
  return null;
}
