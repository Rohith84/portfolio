'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { certifications, type Certification } from '@/content/certifications';
import CertificationViewer from './CertificationViewer';
import './certifications.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const all = [...certifications].sort((a, b) => a.galleryOrder - b.galleryOrder);
const featured = all.filter(item => item.featured).sort((a, b) => a.featuredOrder! - b.featuredOrder!);
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default function CertificationGallery({ complete = false, paused = false }) {
  const root = useRef<HTMLElement>(null);
  const [selection, setSelection] = useState<{ certificate: Certification; opener: HTMLButtonElement } | null>(null);
  const items = complete ? all : featured;
  const Heading = complete ? 'h1' : 'h2';
  const ItemHeading = complete ? 'h2' : 'h3';

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      if (!complete) {
        gsap.from(root.current, { backgroundColor: '#16171b', ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 87%', scrub: true },
        });
      }
      const heading = root.current!.querySelector('.cert-heading')!;
      gsap.from(heading.children, { yPercent: 104, rotate: 3, transformOrigin: 'left bottom',
        duration: .8, stagger: .02, ease: 'power3.out',
        scrollTrigger: { trigger: heading, start: 'top 98%', toggleActions: 'play none none reverse' },
      });

      const grid = root.current!.querySelector<HTMLElement>('.cert-grid');
      const layoutMedia = gsap.matchMedia();
      const addCardMotion = (columns: number) => {
        if (!grid) return;
        const cards = gsap.utils.toArray<HTMLElement>('.cert-item', grid);
        const visible = new Set<HTMLElement>();
        const observer = new IntersectionObserver(entries => {
          for (const entry of entries) {
            const card = entry.target as HTMLElement;
            if (entry.isIntersecting) visible.add(card);
            else {
              visible.delete(card);
            }
          }
        }, { rootMargin: '100px 0px' });

        cards.forEach(item => {
          observer.observe(item);
          const art = item.querySelector('.cert-image-motion');
          const meta = item.querySelector('.cert-meta');
          gsap.timeline({ scrollTrigger: { trigger: item, start: 'top 96%', once: true } })
            .from(art, { y: 7, duration: .55, ease: 'power2.out', clearProps: 'transform' })
            .from(meta, { y: 3, duration: .4, ease: 'power2.out', clearProps: 'transform' }, .06);
        });

        const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        const updatePlayback = () => {
          grid.dataset.paused = String(document.hidden || motionQuery.matches || root.current?.dataset.paused === 'true');
        };
        const visibilitychange = () => updatePlayback();
        document.addEventListener('visibilitychange', visibilitychange);
        motionQuery.addEventListener('change', updatePlayback);
        updatePlayback();
        return () => {
          document.removeEventListener('visibilitychange', visibilitychange);
          motionQuery.removeEventListener('change', updatePlayback);
          observer.disconnect();
          delete grid.dataset.paused;
        };
      };
      layoutMedia.add('(min-width: 1101px)', () => addCardMotion(3));
      layoutMedia.add('(min-width: 641px) and (max-width: 1100px)', () => addCardMotion(2));
      layoutMedia.add('(max-width: 640px)', () => addCardMotion(1));
      return () => layoutMedia.revert();
    });
    return () => {
        media.revert();
    };
  }, { scope: root, dependencies: [complete], revertOnUpdate: true });

  return (
    <section ref={root} id="certifications" className={`cert-gallery${complete ? ' cert-archive' : ''}`}
      data-header-theme="light" data-paused={paused} aria-labelledby="cert-title">
      {complete && (
        <nav className="cert-archive-nav" aria-label="Certifications navigation">
          <Link className="cert-home" href="/#certifications">← Back to portfolio</Link>
          <Link className="cert-talk" href="/#footer">LET&apos;S TALK <span aria-hidden="true">↗</span></Link>
        </nav>
      )}
      <Heading id="cert-title" className="cert-heading" aria-label="Certifications">
        {Array.from('CERTIFICATIONS', (letter, i) => <span key={i} aria-hidden="true">{letter}</span>)}
      </Heading>
      <ul className="cert-grid">
        {items.map(certificate => (
          <li className="cert-item" key={certificate.id}>
            <button type="button" className="cert-preview" aria-haspopup="dialog"
              aria-label={`View ${certificate.title} certificate from ${certificate.issuer}`}
              onPointerEnter={event => animateTitle(event.currentTarget, true)}
              onPointerLeave={event => animateTitle(event.currentTarget, false)}
              onFocus={event => animateTitle(event.currentTarget, true)}
              onBlur={event => animateTitle(event.currentTarget, false)}
              onClick={event => setSelection({ certificate, opener: event.currentTarget })}>
              <span className="cert-image-window" data-orientation={certificate.aspectRatio < 1 ? 'portrait' : 'landscape'}>
                <span className="cert-image-motion">
                  <span className="cert-image-art">
                    <img className="cert-image" src={certificate.preview} alt="" width={certificate.width} height={certificate.height}
                      loading="lazy" decoding="async" />
                  </span>
                </span>
              </span>
            </button>
            <p className="cert-meta">{certificate.issuer}{certificate.issueDate &&
              <> <span aria-hidden="true">·</span> <time dateTime={certificate.issueDate}>
                {dateFormat.format(new Date(certificate.issueDate))}</time></>}</p>
            <ItemHeading className="cert-name" aria-label={certificate.displayTitle ?? certificate.title}>
              <span className="cert-arrow" aria-hidden="true">▶</span>
              {(certificate.displayTitle ?? certificate.title).split(/(\s+)/).map((word, index) =>
                <span className="cert-title-word" aria-hidden="true" key={index}>{word}</span>)}
            </ItemHeading>
          </li>
        ))}
      </ul>
      {!complete && <div className="cert-end">
        <span>{String(featured.length).padStart(2, '0')} / {all.length} CERTIFICATIONS</span>
        <Link href="/certifications" className="cert-action">VIEW ALL CERTIFICATIONS <span aria-hidden="true">↗</span></Link>
      </div>}
      {selection && <CertificationViewer {...selection} paused={paused} onClose={() => setSelection(null)} />}
    </section>
  );
}

function animateTitle(preview: HTMLButtonElement, active: boolean) {
  const item = preview.closest<HTMLElement>('.cert-item');
  if (!item) return;
  item.dataset.certHovered = active ? 'true' : 'false';
  const portrait = item.querySelector<HTMLElement>('.cert-image-window')?.dataset.orientation === 'portrait';
  gsap.to(item, {
    '--cert-hover-scale': active ? (portrait ? 1.026 : 1.045) : 1,
    duration: .76,
    ease: 'power3.out',
    overwrite: 'auto',
  });
  const words = item.querySelectorAll('.cert-title-word');
  gsap.to(item.querySelector('.cert-arrow'), {
    x: active ? 0 : -9, scaleX: active ? 1 : .25, duration: .42, ease: 'power3.out', overwrite: true,
  });
  gsap.to(words, {
    x: active ? 0 : 15, duration: .56, stagger: active ? .016 : -.012,
    ease: 'power3.out', overwrite: true,
  });
}
