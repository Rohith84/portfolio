'use client';

import { useRef, type CSSProperties } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects } from '@/content/projects';
import { createProjectsRibbon, type ProjectsRibbonController } from './ProjectsRibbon';
import './projects.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function SelectedProjects({ paused }: { paused: boolean }) {
  const router = useRouter();
  const root = useRef<HTMLElement>(null);
  const pageCount = Math.ceil(projects.length / 4);
  const tabletPageCount = Math.ceil(projects.length / 2);

  useGSAP(() => {
    if (paused) return;
    const section = root.current;
    const fan = section?.querySelector<HTMLElement>('.project-fan');
    if (!section || !fan) return;
    const ribbonHost = section.querySelector<HTMLElement>('.projects-ribbon-host');
    const ribbon: ProjectsRibbonController | null = ribbonHost ? createProjectsRibbon(ribbonHost) : null;

    const cards = [...fan.querySelectorAll<HTMLElement>('.project-card')];
    const inners = cards.map(card => card.querySelector<HTMLElement>('.project-card-inner')!);
    const media = gsap.matchMedia();

    media.add({
      mobile: '(max-width: 600px), (max-height: 610px)',
      tablet: '(min-width: 601px) and (max-width: 1100px)',
      desktop: '(min-width: 1101px)',
    }, context => {
      const { mobile, tablet } = context.conditions as { mobile: boolean; tablet: boolean; desktop: boolean };

      if (mobile) {
        ribbon?.setMobile(true);
        const ribbonTrigger = ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: .45,
          invalidateOnRefresh: true,
          onUpdate: self => ribbon?.setProgress(self.progress),
          onRefresh: self => ribbon?.setProgress(self.progress),
        });
        inners.forEach(inner => {
          gsap.fromTo(inner, { rotateY: 180 }, {
            rotateY: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: inner.closest('.project-card'),
              start: 'top 90%',
              end: 'top 58%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
        });
        return () => ribbonTrigger.kill();
      }

      ribbon?.setMobile(false);

      const columns = tablet ? 2 : 4;
      const groupCount = Math.ceil(cards.length / columns);
      if (!groupCount) return;
      const step = 1.25;
      const heading = section.querySelector<HTMLElement>('.projects-heading')!;
      const all = section.querySelector<HTMLAnchorElement>('.projects-all')!;
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: .35,
          invalidateOnRefresh: true,
        },
      });

      const gap = () => Math.min(tablet ? 22 : 29, fan.clientWidth * .02);
      const width = () => Math.min(302.4, (fan.clientWidth - (tablet ? 48 : 112) - gap() * (columns - 1)) / columns);
      timeline.to(heading, { autoAlpha: 0, yPercent: -10, duration: .16 }, .04);
      const focusStops = new Map<HTMLElement, number>();

      cards.forEach((card, index) => {
        const group = Math.floor(index / columns);
        const start = group * step;
        const count = Math.min(columns, cards.length - group * columns);
        const slot = index % columns;
        const offset = slot - (count - 1) / 2;
        const appear = start + .22 + slot * .025;
        const link = card.querySelector<HTMLAnchorElement>('.project-card-link')!;
        focusStops.set(link, start + .94);
        gsap.set(card, { xPercent: -50, yPercent: -50, zIndex: cards.length - index });
        timeline.fromTo(card, {
          width, height: () => width() * 422 / 302.4,
          x: offset * 3, y: () => fan.clientHeight * .23,
          scale: .68, rotation: offset * 3.2, opacity: group === 0 ? 1 : 0,
        }, {
          x: () => offset * (width() + gap()), y: 0,
          rotation: 0, scale: 1, opacity: 1, duration: .52, ease: 'power2.inOut',
        }, appear);
        timeline.fromTo(inners[index], { rotationY: 180 },
          { rotationY: 0, duration: .31, ease: 'power1.inOut' }, appear + .15);
        if (group < groupCount - 1) {
          timeline.to(card, { y: () => -fan.clientHeight * .13, scale: .90, opacity: 0,
            duration: .23, ease: 'power1.in' }, start + 1.05);
        }
      });

      const end = (groupCount - 1) * step + 1.18;
      timeline.fromTo(all, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .18 }, end - .18);
      focusStops.set(all, end);

      let interactive = -2;
      const updateInput = () => {
        const time = timeline.time();
        const group = Math.min(groupCount - 1, Math.floor(time / step));
        const localTime = time - group * step;
        const active = localTime >= .64 && (group === groupCount - 1 || localTime <= 1.10) ? group : -1;
        all.style.pointerEvents = time > end - .1 ? 'auto' : 'none';
        if (interactive === active) return;
        interactive = active;
        cards.forEach((card, index) => {
          card.style.pointerEvents = Math.floor(index / columns) === active ? 'auto' : 'none';
        });
      };
      timeline.eventCallback('onUpdate', () => {
        updateInput();
        ribbon?.setProgress(timeline.progress());
      });
      updateInput();
      ribbon?.setProgress(timeline.progress());

      // Tab navigation brings each focused link's spread into view, in DOM order.
      const revealFocused = (event: FocusEvent) => {
        const target = event.target as HTMLElement;
        const time = focusStops.get(target);
        const trigger = timeline.scrollTrigger;
        if (time === undefined || !trigger || !target.matches(':focus-visible')) return;
        const progress = time / timeline.duration();
        window.scrollTo({ top: trigger.start + progress * (trigger.end - trigger.start), behavior: 'instant' });
        ScrollTrigger.update();
        trigger.getTween()?.progress(1);
      };
      section.addEventListener('focusin', revealFocused);
      return () => {
        section.removeEventListener('focusin', revealFocused);
        cards.forEach(card => card.style.removeProperty('pointer-events'));
        all.style.removeProperty('pointer-events');
      };
    });

    return () => {
      media.revert();
      ribbon?.dispose();
    };
  }, { scope: root, dependencies: [paused], revertOnUpdate: true });

  return <section id="projects" ref={root} data-static={paused ? 'true' : undefined}
    style={{ '--project-desktop-pages': pageCount, '--project-tablet-pages': tabletPageCount } as CSSProperties}
    aria-labelledby="projects-title">
    <div className="projects-stage">
      <div className="projects-ribbon-host" aria-hidden="true" />
      <header className="projects-heading">
        <h2 id="projects-title"><span>SELECTED</span><span className="projects-heading-second">PROJECTS</span></h2>
        <p>INDEPENDENT WORK<br/>AND ONGOING BUILDS</p>
      </header>
      <div className="project-fan">
        {projects.map((project, index) => <article className="project-card" key={project.slug} data-project-index={index + 1}>
          <Link className="project-card-link" href={'/projects/' + project.slug}
            onPointerEnter={() => router.prefetch('/projects/' + project.slug)}
            onFocus={() => router.prefetch('/projects/' + project.slug)}
            aria-label={project.title}
            aria-describedby={`project-description-${project.slug}`}>
            <div className="project-card-inner">
              <div className="project-card-face project-card-front">
                <div className="project-card-topline">
                  <span className="project-card-number">{String(index + 1).padStart(2, '0')}</span>
                  <span className="project-card-label">{project.cardLabel}</span>
                </div>
                <div className="project-card-head">
                  <h3 className="project-card-title">{project.title}</h3>
                  {project.cardEvent && (
                    <p className="project-card-event">{project.cardEvent}</p>
                  )}
                </div>
                <div className="project-card-art">
                  <img src={project.previewArtwork} alt="" draggable={false}/>
                </div>
                <p className="project-card-summary">{project.cardSummary}</p>
                <div className="project-card-tech">
                  <p className="project-card-tech-label">STACK &amp; SKILLS</p>
                  <ul className="project-card-pills" aria-label={`${project.title} technology stack`}>
                    {project.cardStack.map(tech => <li key={tech}>{tech}</li>)}
                  </ul>
                </div>
                <div className="project-card-footer" aria-hidden="true">
                  <span className="project-card-footer-mark">✳</span>
                  <span className="project-card-explore">
                    <span className="project-card-explore-mask">
                      <span className="project-card-explore-face">EXPLORE PROJECT</span>
                      <span className="project-card-explore-face project-card-explore-clone">EXPLORE PROJECT</span>
                    </span>
                    <span className="project-card-explore-arrow">↗</span>
                  </span>
                </div>
              </div>
              <div className="project-card-face project-card-back" aria-hidden="true">
                <img src={project.backArtwork} alt="" draggable={false}/>
              </div>
            </div>
            <span className="sr-only" id={`project-description-${project.slug}`}>
              {project.description} Technologies: {project.technologies.join(', ')}.
            </span>
          </Link>
        </article>)}
      </div>
      <Link className="projects-all" href="/projects">VIEW ALL PROJECTS <span aria-hidden="true">↗</span></Link>
    </div>
    <span className="sr-only">Project collection: {projects.map(project => project.title).join('. ')}</span>
  </section>;
}
