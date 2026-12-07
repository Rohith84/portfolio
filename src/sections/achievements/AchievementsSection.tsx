'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { achievements } from '@/content/achievements';
import './achievements.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export default function AchievementsSection({ paused }: { paused: boolean }) {
  const section = useRef<HTMLElement>(null);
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
              <span className="ach-label"><small>{item.category}</small><strong>{item.highlight
                ? <><b className="ach-stat">{item.highlight}</b>{item.title.slice(item.highlight.length)}</>
                : item.title}</strong></span>
              {item.date && <span className="ach-year">{item.date.slice(0, 4)}</span>}
              <span className="ach-toggle" aria-hidden="true" />
            </summary>
            <div className="ach-detail">
              <div className="ach-story">
                {item.recognition && <h3>{item.recognition}</h3>}
                <p>{item.description}</p>
              </div>
              <div className="ach-notes">
                {item.organizer && <span>{item.organizer}</span>}
                {item.date && <time dateTime={item.date}>{dateFormat.format(new Date(item.date))}</time>}
                {item.evidence && <span>{item.evidence}</span>}
                {item.profileUrl && <a href={item.profileUrl}>View LeetCode profile ↗</a>}
              </div>
            </div>
          </details>
        </article>)}
      </div>
    </div>
  </section>;
}
