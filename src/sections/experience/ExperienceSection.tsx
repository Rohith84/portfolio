'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { experiences, type ExperienceDocument, type ExperienceTextSegment } from '@/content/experience';
import DocumentViewer from './DocumentViewer';
import './experience.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

function renderCopy(segments: ExperienceTextSegment[]) {
  return segments.map((segment, index) => segment.emphasis
    ? <strong className="experience-emphasis" key={index}>{segment.text}</strong>
    : <span key={index}>{segment.text}</span>);
}

export default function ExperienceSection() {
  const section = useRef<HTMLElement>(null);
  const [selectedDoc, setSelectedDoc] = useState<{ documentItem: ExperienceDocument; opener: HTMLButtonElement } | null>(null);

  useGSAP(() => {
    const root = section.current;
    if (!root) return;

    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      root.classList.add('experience-motion-enabled');
      const heading = root.querySelector('.experience-heading');
      const entries = [...root.querySelectorAll<HTMLElement>('.experience-entry')];
      const lines = [...root.querySelectorAll<HTMLElement>('.experience-divider')];
      const animation = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: 'top 78%',
          end: 'top 30%',
          scrub: .55,
          invalidateOnRefresh: true,
        },
      });

      animation.fromTo(heading, { y: 42, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .32, ease: 'power2.out' }, 0);
      lines.forEach((line, index) => {
        animation.fromTo(line, { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: .25 }, .12 + index * .12);
      });
      entries.forEach((entry, index) => {
        animation.fromTo(entry.querySelectorAll('[data-reveal]'), { y: 24, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: .35, stagger: .045, ease: 'power2.out',
        }, .16 + index * .13);
      });

      return () => {
        animation.scrollTrigger?.kill();
        animation.kill();
        root.classList.remove('experience-motion-enabled');
      };
    });
    return () => motion.revert();
  }, { scope: section });

  return <section id="experience" className="experience-section" ref={section} data-header-theme="light" aria-labelledby="experience-title">
    <div className="experience-inner">
      <header className="experience-heading">
        <p className="experience-kicker">PROFESSIONAL JOURNEY</p>
        <h2 id="experience-title">EXPERIENCE</h2>
        <p className="experience-intro">Building systems. Solving real problems.</p>
      </header>
      <div className="experience-list">
        {experiences.map(entry => <div key={entry.id}>
          <span className="experience-divider" aria-hidden="true"/>
          <article className="experience-entry">
          <div className="experience-entry-primary" data-reveal>
            <a className="experience-company" href={entry.website} target="_blank" rel="noreferrer">
              {entry.company}<span aria-hidden="true">↗</span>
            </a>
            <h3>{entry.role}</h3>
            <p className="experience-overview">{renderCopy(entry.overview)}</p>
            {entry.supportingDocuments && entry.supportingDocuments.length > 0 && (
              <div className="experience-documents">
                <p className="experience-documents-label">SUPPORTING DOCUMENTS</p>
                <ul className="experience-documents-list">
                  {entry.supportingDocuments.map(doc => (
                    <li key={doc.id}>
                      <button
                        type="button"
                        className="experience-doc-link"
                        aria-haspopup="dialog"
                        aria-label={`View ${doc.title} PDF`}
                        onClick={event => setSelectedDoc({ documentItem: doc, opener: event.currentTarget })}
                      >
                        <svg className="experience-doc-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path d="M3.5 1.75H9.75L12.5 4.5V14.25H3.5V1.75Z" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round" />
                          <path d="M9.5 1.75V4.75H12.5" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round" />
                          <path d="M5.5 8H10.5M5.5 10.75H8.75" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
                        </svg>
                        <span className="experience-doc-copy">
                          <span className="experience-doc-title">{doc.title}</span>
                          <span className="experience-doc-meta">{doc.subtitle}</span>
                        </span>
                        <span className="experience-doc-arrow" aria-hidden="true">↗</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="experience-entry-secondary">
            <p className="experience-meta" data-reveal>
              <span>{entry.startDate} — {entry.endDate}</span><span>{entry.employmentType}</span>
              {entry.location && <span>{entry.location}</span>}
            </p>
            <ul className="experience-contributions">
              {entry.contributions.map((item, index) => <li data-reveal key={index}>{renderCopy(item)}</li>)}
            </ul>
            <ul className="experience-technologies" aria-label="Technologies">
              {entry.technologies.map(item => <li data-reveal key={item}>{item}</li>)}
            </ul>
          </div>
          </article>
        </div>)}
        <span className="experience-divider experience-divider-last" aria-hidden="true"/>
      </div>
    </div>
    {selectedDoc && (
      <DocumentViewer
        documentItem={selectedDoc.documentItem}
        opener={selectedDoc.opener}
        onClose={() => setSelectedDoc(null)}
      />
    )}
  </section>;
}
