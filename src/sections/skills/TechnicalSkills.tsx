'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { skillsContent } from '@/content/skills';
import './skills.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function TechnicalSkills({ paused }: { paused: boolean }) {
  const section = useRef<HTMLElement>(null);

  useGSAP(() => {
    const element = section.current;
    if (!element || paused) return;
    const tracks = [...element.querySelectorAll<HTMLElement>('.skills-track')];
    const setters = tracks.map(track => gsap.quickSetter(track, 'x', 'px'));
    let periods: number[] = [];
    let elapsed = 0;
    let scrollDistance = 0;
    const draw = () => {
      tracks.forEach((_, i) => {
        const period = periods[i];
        if (!period) return;
        const slot = period / skillsContent.rows[i].technologies.length;
        const speed = skillsContent.rows[i].speed * slot / 216;
        const distance = elapsed * speed - scrollDistance * speed / 130 + slot * (.5 + i * .3);
        setters[i](gsap.utils.wrap(-period, 0, distance));
      });
    };
    const measure = () => {
      periods = tracks.map(track => track.firstElementChild!.getBoundingClientRect().width);
      draw();
    };
    const tick = (_time: number, delta: number) => {
      elapsed += Math.min(delta, 80) / 1000;
      draw();
    };
    const trigger = ScrollTrigger.create({
      trigger: element, start: 'top bottom', end: 'bottom top',
      onUpdate: self => { scrollDistance = self.scroll() - self.start; draw(); },
    });
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) gsap.ticker.add(tick);
      else gsap.ticker.remove(tick);
    });
    visibility.observe(element);
    measure();
    return () => {
      gsap.ticker.remove(tick);
      trigger.kill();
      resize.disconnect();
      visibility.disconnect();
      tracks.forEach(track => track.style.removeProperty('transform'));
    };
  }, { scope: section, dependencies: [paused], revertOnUpdate: true });

  return <section id="skills" className={paused ? undefined : 'skills-moving'} ref={section} aria-labelledby="skills-title">
    <header className="skills-heading">
      <h2 id="skills-title">{skillsContent.title}</h2>
      <p>{skillsContent.supportingText}</p>
    </header>
    <div className="skills-rows">
      {skillsContent.rows.map(row => <div key={row.category} className="skills-track">
        {[0, 1, 2].map(copy => <ul key={copy} aria-label={copy === 0 ? row.category : undefined}
          aria-hidden={copy > 0 || undefined} className="skills-group">
          {row.technologies.map(tech => <li key={tech.asset}>
            <img src={'/skills/' + tech.asset + '.svg'} alt={copy === 0 ? tech.name : ''}
              width={Math.round(tech.aspect * 1000)} height={1000}
              style={{width: tech.width + '%'}} draggable={false} />
          </li>)}
        </ul>)}
      </div>)}
    </div>
  </section>;
}
