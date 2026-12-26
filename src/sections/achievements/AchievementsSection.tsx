'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { achievements, type Achievement } from '@/content/achievements';
import './achievements.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export default function AchievementsSection({ paused }: { paused: boolean }) {
  const section = useRef<HTMLElement>(null);
  const certDialog = useRef<HTMLDialogElement>(null);
  const [activeCert, setActiveCert] = useState<NonNullable<Achievement['certificate']> | null>(null);

  useEffect(() => {
    const dialog = certDialog.current;
    if (!dialog) return;
    if (activeCert) {
      if (!dialog.open) dialog.showModal();
      const prevOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      return () => {
        document.documentElement.style.overflow = prevOverflow;
      };
    } else if (dialog.open) {
      dialog.close();
    }
  }, [activeCert]);
  useGSAP(() => {
    if (paused) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const timeline = gsap.timeline({ scrollTrigger: {
        trigger: section.current, start: 'top 90%', end: 'top 24%', scrub: .35,
      } });
      timeline.from('.ach-heading span', { yPercent: 86, ease: 'power2.out' })
        .from('.ach-entry', { y: 20, stagger: .12, ease: 'power2.out' }, .12)
        .from('.ach-rule', { scaleX: .06, transformOrigin: 'left', stagger: .09 }, .12);
    });
    return () => media.revert();
  }, { scope: section, dependencies: [paused], revertOnUpdate: true });

  return <section id="achievements" aria-labelledby="achievement-title" ref={section} data-header-theme="dark">
    <div className="ach-wrap">
      <header>
        <p className="ach-kicker">Recognition &amp; milestones</p>
        <h2 className="ach-heading" id="achievement-title"><span>ACHIEVEMENTS</span></h2>
      </header>
      <div className="ach-list">
        {achievements.map((item, index) => <article key={item.id} className="ach-entry">
          <div className="ach-rule" aria-hidden="true" />
          <details open={index === 0} name="achievement-evidence">
            <summary>
              <span className="ach-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="ach-label"><small>{item.isPublication && <svg className="ach-pub-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 3.2A1.7 1.7 0 0 1 4.2 1.5H13.5V12.5H4.2a1.7 1.7 0 0 0-1.7 1.7V3.2Z"/><path d="M2.5 14.2V12.5a1.7 1.7 0 0 1 1.7-1.7H13.5"/><path d="M5.5 4.8H10.5M5.5 7.3H9.5"/></svg>}{item.category}</small><strong>{item.highlight
                ? <><b className="ach-stat">{item.highlight}</b>{item.title.slice(item.highlight.length)}</>
                : item.title}</strong></span>
              {item.date && <span className="ach-year">{item.date.slice(0, 4)}</span>}
              <span className="ach-toggle" aria-hidden="true" />
            </summary>
            <div className="ach-detail">
              <div className="ach-story">
                {item.recognition && <h3>{item.recognition}</h3>}
                {Array.isArray(item.description)
                  ? item.description.map(paragraph => <p key={paragraph}>{paragraph}</p>)
                  : <p>{item.description}</p>}
              </div>
              <div className="ach-notes">
                {item.organizer && <span>{item.organizer}</span>}
                {item.date && <time dateTime={item.date}>{dateFormat.format(new Date(item.date))}</time>}
                {item.evidence && <span>{item.evidence}</span>}
                {item.profileUrl && <a href={item.profileUrl} target="_blank" rel="noreferrer">View LeetCode profile ↗</a>}
                {item.certificate && (
                  <div className="ach-documents">
                    <p className="ach-documents-label">SUPPORTING CERTIFICATE</p>
                    <button
                      type="button"
                      className="ach-doc-link"
                      aria-haspopup="dialog"
                      aria-label="View Noble Book of World Records certificate"
                      onClick={() => setActiveCert(item.certificate!)}
                    >
                      <svg className="ach-doc-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3.5 1.75H9.75L12.5 4.5V14.25H3.5V1.75Z" />
                        <path d="M9.5 1.75V4.75H12.5" />
                        <path d="M5.5 8H10.5M5.5 10.5H8.75" />
                      </svg>
                      <span className="ach-doc-copy">
                        <span className="ach-doc-title">View Certificate</span>
                        <span className="ach-doc-meta">Original Certificate · Noble Book of World Records</span>
                      </span>
                      <span className="ach-doc-arrow" aria-hidden="true">↗</span>
                    </button>
                  </div>
                )}
                {(item.paperUrl || item.projectUrl) && (
                  <div className="ach-actions">
                    {item.paperUrl && (
                      <a className="ach-btn ach-btn-primary" href={item.paperUrl} target="_blank" rel="noreferrer">
                        Read Published Paper ↗
                      </a>
                    )}
                    {item.projectUrl && (
                      <Link className="ach-btn ach-btn-secondary" href={item.projectUrl}>
                        View Project →
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          </details>
        </article>)}
      </div>
    </div>
    <dialog
      ref={certDialog}
      className="ach-cert-dialog"
      aria-label={activeCert?.alt ?? 'Achievement certificate'}
      onCancel={e => {
        e.preventDefault();
        setActiveCert(null);
      }}
      onClick={e => {
        if (e.target === certDialog.current) setActiveCert(null);
      }}
    >
      <button
        type="button"
        className="ach-cert-close"
        aria-label="Close certificate"
        onClick={() => setActiveCert(null)}
      >
        <span aria-hidden="true">×</span>
      </button>
      {activeCert && (
        <img
          src={activeCert.src}
          width={activeCert.width}
          height={activeCert.height}
          alt={activeCert.alt}
        />
      )}
    </dialog>
  </section>;
}
