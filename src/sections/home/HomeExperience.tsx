'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState } from 'react';
import LandscapeHero from '@/sections/hero/LandscapeHero';
import TechnicalSkills from '@/sections/skills/TechnicalSkills';
import SelectedProjects from '@/sections/projects/SelectedProjects';
import ExperienceSection from '@/sections/experience/ExperienceSection';
import AchievementsSection from '@/sections/achievements/AchievementsSection';
import EducationSection from '@/sections/education/EducationSection';
import CertificationGallery from '@/sections/certifications/CertificationGallery';
import ContactSection from '@/sections/contact/ContactSection';
import FooterSection from '@/sections/footer/FooterSection';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function HomeExperience() {
  const root = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const activeScrollTween = useRef<gsap.core.Tween | null>(null);
  const scrollCleanupRef = useRef<(() => void) | null>(null);
  const [paused, setPaused] = useState(false);
  const [onContact, setOnContact] = useState(false);

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPaused(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Automatically switch top-right nav ink between hero light (#22201c), dark (#e4e6ef), and Contact light (#171717)
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    let observer: IntersectionObserver | undefined;
    let heroVeilDark = false;
    let onLightSection = true;
    let onContactSection = false;

    const syncTheme = () => {
      nav.classList.toggle('is-contact', onContactSection);
      nav.classList.toggle('is-light', onLightSection && !heroVeilDark && !onContactSection);
      setOnContact(onContactSection);
    };

    const observeTheme = () => {
      observer?.disconnect();
      const center = Math.round(parseFloat(getComputedStyle(nav).top) + nav.offsetHeight / 2);
      const light = new Set<Element>();
      const contact = new Set<Element>();
      observer = new IntersectionObserver(
        entries => {
          for (const entry of entries) {
            const theme = entry.target.getAttribute('data-header-theme');
            if (theme === 'contact-light') {
              if (entry.isIntersecting) contact.add(entry.target);
              else contact.delete(entry.target);
            } else {
              if (entry.isIntersecting) light.add(entry.target);
              else light.delete(entry.target);
            }
          }
          onLightSection = light.size > 0;
          onContactSection = contact.size > 0;
          syncTheme();
        },
        {
          rootMargin: `-${center}px 0px -${Math.max(0, document.documentElement.clientHeight - center - 1)}px 0px`,
        }
      );
      root.current
        ?.querySelectorAll('[data-header-theme="light"], [data-header-theme="contact-light"]')
        .forEach(section => observer!.observe(section));
    };

    observeTheme();
    window.addEventListener('resize', observeTheme);

    const st = ScrollTrigger.create({
      trigger: '#home-hero',
      start: 'top -240px',
      end: 'bottom top',
      onEnter: () => {
        heroVeilDark = true;
        syncTheme();
      },
      onLeave: () => {
        heroVeilDark = false;
        syncTheme();
      },
      onEnterBack: () => {
        heroVeilDark = true;
        syncTheme();
      },
      onLeaveBack: () => {
        heroVeilDark = false;
        syncTheme();
      },
    });

    return () => {
      window.removeEventListener('resize', observeTheme);
      observer?.disconnect();
      st.kill();
    };
  }, []);

  const scrollToSection = (targetId: string, instant = false) => {
    const target = document.getElementById(targetId);
    if (!target) return;

    scrollCleanupRef.current?.();
    scrollCleanupRef.current = null;
    activeScrollTween.current?.kill();
    activeScrollTween.current = null;

    const nav = navRef.current;
    const navBottom = nav ? Math.round(nav.getBoundingClientRect().bottom) : 0;
    const hasOwnHeaderClearance = targetId === 'footer' || targetId === 'home' || targetId === 'projects';
    const offset = hasOwnHeaderClearance ? 0 : Math.max(0, navBottom - 12);

    if (instant || paused) {
      ScrollTrigger.refresh();
      const top = Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - offset));
      window.scrollTo({ top, behavior: 'instant' });
      return;
    }

    const contactPin = ScrollTrigger.getById('contact-pin');
    let startY = window.scrollY;
    let disabledPin = false;

    if (targetId === 'footer' && contactPin) {
      if (startY >= contactPin.start && startY < contactPin.end) {
        // Already inside the pinned Contact canvas: advance to pin end (identical visual frame)
        // so the footer enters immediately without a 250vh pause.
        startY = contactPin.end;
        window.scrollTo({ top: startY, behavior: 'instant' });
      } else if (startY < contactPin.start) {
        contactPin.disable(true);
        disabledPin = true;
      }
    }

    const targetTop = Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - offset));
    const restorePin = () => {
      if (!disabledPin || !contactPin) return;
      disabledPin = false;
      const beforeTop = target.getBoundingClientRect().top;
      contactPin.enable();
      ScrollTrigger.refresh();
      const afterTop = target.getBoundingClientRect().top;
      const delta = afterTop - beforeTop;
      if (Math.abs(delta) > 0.5) {
        window.scrollTo({ top: Math.max(0, window.scrollY + delta), behavior: 'instant' });
      }
    };

    const proxy = { y: startY };
    const distance = Math.abs(targetTop - startY);
    const duration = Math.min(1.45, Math.max(0.55, distance / 4200));

    const onInterrupt = () => {
      activeScrollTween.current?.kill();
      activeScrollTween.current = null;
      scrollCleanupRef.current?.();
      scrollCleanupRef.current = null;
      restorePin();
    };

    window.addEventListener('wheel', onInterrupt, { passive: true, once: true });
    window.addEventListener('touchstart', onInterrupt, { passive: true, once: true });
    scrollCleanupRef.current = () => {
      window.removeEventListener('wheel', onInterrupt);
      window.removeEventListener('touchstart', onInterrupt);
    };

    activeScrollTween.current = gsap.to(proxy, {
      y: targetTop,
      duration,
      ease: 'power3.inOut',
      onUpdate: () => {
        window.scrollTo({ top: proxy.y, behavior: 'instant' });
      },
      onComplete: () => {
        activeScrollTween.current = null;
        scrollCleanupRef.current?.();
        scrollCleanupRef.current = null;
        restorePin();
      },
    });
  };

  useEffect(() => {
    const scrollFromHash = (instant: boolean) => {
      const hash = window.location.hash;
      if (!hash || hash.length < 2) {
        if (!instant) window.scrollTo({ top: 0, behavior: paused ? 'instant' : 'smooth' });
        return;
      }
      const id = hash === '#contact-page' ? 'footer' : hash.slice(1);
      requestAnimationFrame(() => scrollToSection(id, instant));
    };

    if (window.location.hash) {
      scrollFromHash(true);
    }

    const onPopOrHash = () => scrollFromHash(false);
    window.addEventListener('popstate', onPopOrHash);
    window.addEventListener('hashchange', onPopOrHash);
    return () => {
      window.removeEventListener('popstate', onPopOrHash);
      window.removeEventListener('hashchange', onPopOrHash);
    };
  }, [paused]);

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    const target = document.getElementById(targetId);
    if (!target) return;
    event.preventDefault();
    scrollToSection(targetId, false);
    const hash = `#${targetId}`;
    if (window.location.hash !== hash) {
      window.history.pushState(null, '', hash);
    }
  };

  return (
    <main ref={root} id="home" className={'site-shell' + (paused ? ' still' : '')}>
      <nav ref={navRef} className="siman-nav is-light" aria-label="Primary navigation">
        <a
          className="siman-nav-link"
          href="#about"
          onClick={e => handleNavClick(e, 'about')}
        >
          ABOUT
        </a>
        <a
          className="siman-nav-link"
          href="#projects"
          onClick={e => handleNavClick(e, 'projects')}
        >
          WORK
        </a>
        <a
          className={`siman-nav-link${onContact ? ' is-active' : ''}`}
          href="#footer"
          onClick={e => handleNavClick(e, 'footer')}
        >
          CONTACT
        </a>
      </nav>

      <LandscapeHero paused={paused} />
      <TechnicalSkills paused={paused} />
      <SelectedProjects paused={paused} />
      <ExperienceSection />
      <EducationSection />
      <AchievementsSection paused={paused} />
      <CertificationGallery paused={paused} />
      <ContactSection paused={paused} />
      <FooterSection />
    </main>
  );
}
