'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { education } from '@/content/education';
import './education.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function EducationSection() {
  const section = useRef<HTMLElement>(null);

  useGSAP(() => {
    const root = section.current;
    if (!root) return;

    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      root.classList.add('education-motion-enabled');
      const heading = root.querySelector('.education-heading');
      const dividers = [...root.querySelectorAll<HTMLElement>('.education-divider')];
      const reveals = [...root.querySelectorAll<HTMLElement>('[data-reveal]')];
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: 'top 78%',
          end: 'top 30%',
          scrub: .55,
          invalidateOnRefresh: true,
        },
      });

      timeline.fromTo(heading, { y: 38, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .32, ease: 'power2.out' }, 0);
      dividers.forEach((divider, index) => {
        timeline.fromTo(divider, { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: .24 }, .1 + index * .17);
      });
      timeline.fromTo(reveals, { y: 20, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: .34, stagger: .045, ease: 'power2.out',
      }, .16);

      return () => {
        timeline.scrollTrigger?.kill();
        timeline.kill();
        root.classList.remove('education-motion-enabled');
      };
    });
    return () => motion.revert();
  }, { scope: section });

  return <section id="education" className="education-section" ref={section} data-header-theme="light" aria-labelledby="education-title">
    <div className="education-inner">
      <header className="education-heading">
        <p className="education-kicker">ACADEMIC BACKGROUND</p>
        <h2 id="education-title" aria-label="EDUCATION">
          EDUCA<span>T</span><span className="education-title-i">I</span>ON
        </h2>
      </header>

      <div className="education-divider" aria-hidden="true" />
      <article className="education-entry" aria-labelledby="education-institution">
        <div className="education-primary">
          <a
            className="education-institution"
            href={education.institutionWebsite}
            target="_blank"
            rel="noreferrer"
            aria-label={`Visit the official website of ${education.institution}`}
            data-reveal
          >
            <h3 id="education-institution">
              <span>Dr. N.G.P.</span>
              <span>Institute of Technology</span>
            </h3>
            <span className="education-link-mark" aria-hidden="true">↗</span>
          </a>
          <p className="education-degree" data-reveal>
            {education.degree}<span aria-hidden="true"> — </span>{education.specialization}
          </p>
          <p className="education-location" data-reveal>
            <span className="education-location-text">{education.location}</span>
            <span className="education-divider education-editorial-divider" aria-hidden="true" />
            <span className="education-editorial-statement">
              <span>{education.editorialStatement.firstLine}</span>
              {' '}
              <span>
                {education.editorialStatement.secondLineLead}
                <em>{education.editorialStatement.secondLineEmphasis}</em>
              </span>
            </span>
          </p>
        </div>

        <aside className="education-secondary" aria-labelledby="education-snapshot-title">
          <p className="education-snapshot-title" id="education-snapshot-title" data-reveal>ACADEMIC SNAPSHOT</p>
          <div className="education-snapshot-years">
            <div className="education-snapshot-year" data-reveal>
              <span className="education-snapshot-value">{education.startDate}</span>
              <span className="education-snapshot-label">STARTED</span>
            </div>
            <div className="education-snapshot-year" data-reveal>
              <span className="education-snapshot-value">{education.expectedGraduationDate}</span>
              <span className="education-snapshot-label">EXPECTED GRADUATION</span>
            </div>
          </div>
          <div className="education-divider education-snapshot-divider" aria-hidden="true" />
          {education.cgpa && <div className="education-cgpa" data-reveal>
            <span className="education-cgpa-value">
              {education.cgpa.value}<span className="education-cgpa-scale">{education.cgpa.scale}</span>
            </span>
            <span className="education-snapshot-label">CGPA</span>
          </div>}
        </aside>
      </article>
      <div className="education-divider education-divider-last" aria-hidden="true" />
    </div>
  </section>;
}
