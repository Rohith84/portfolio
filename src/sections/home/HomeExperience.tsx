'use client';

import dynamic from 'next/dynamic';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { homeContent } from '@/content/home';
import AboutStory from '@/sections/about/AboutStory';
import TechnicalSkills from '@/sections/skills/TechnicalSkills';
import SelectedProjects from '@/sections/projects/SelectedProjects';
import ExperienceSection from '@/sections/experience/ExperienceSection';
import AchievementsSection from '@/sections/achievements/AchievementsSection';
import EducationSection from '@/sections/education/EducationSection';
import CertificationGallery from '@/sections/certifications/CertificationGallery';
import ContactSection from '@/sections/contact/ContactSection';
import FooterSection from '@/sections/footer/FooterSection';

gsap.registerPlugin(useGSAP,ScrollTrigger);
const BasinScene = dynamic(()=>import('./BasinScene'),{ssr:false});
class SceneBoundary extends Component<{children:ReactNode,onFailure:()=>void},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){this.props.onFailure();}
  render(){return this.state.failed ? null : this.props.children;}
}

export default function HomeExperience() {
  const root=useRef<HTMLElement>(null);
  const progress=useRef(0);
  const dialog=useRef<HTMLDialogElement>(null);
  const title=useRef<HTMLHeadingElement>(null);
  const frame=useRef<HTMLDivElement>(null);
  const [sceneVisible,setSceneVisible]=useState(true);
  const [initialized,setInitialized]=useState(false);
  const [paused,setPaused]=useState(false);
  const [failed,setFailed]=useState(false);
  const [ready,setReady]=useState(false);
  const [loaded,setLoaded]=useState(0);
  const [menu,setMenu]=useState(false);
  const staticScene=paused||failed;
  const onReady=useCallback(()=>{setReady(true);setLoaded(100);},[]);
  const onFailure=useCallback(()=>{setFailed(true);setReady(true);},[]);
  useEffect(()=>{
    const el=frame.current;
    if(!el)return;
    const observer=new IntersectionObserver(([entry])=>setSceneVisible(entry.isIntersecting));
    observer.observe(el);
    return ()=>observer.disconnect();
  },[]);
  useGSAP(() => {
    const brand = root.current?.querySelector<HTMLElement>('.floating-nav .brand');
    const skills = document.getElementById('skills');
    if (!brand || !skills) return;

    let fade: gsap.core.Tween | undefined;
    const setBrand = (visible: boolean, immediate = false) => {
      fade?.kill();
      const autoAlpha = visible ? 1 : 0;
      if (immediate || paused) gsap.set(brand, { autoAlpha });
      else fade = gsap.to(brand, { autoAlpha, duration: .34, ease: 'power2.inOut' });
    };

    // The sticky cinematic stage releases as Skills first enters the viewport.
    let boundary: ScrollTrigger | undefined;
    // Wait for pinned child timelines to finish their one-tick initialization
    // before creating the whole-page boundary, then refresh it after those pins.
    const frame = requestAnimationFrame(() => {
      boundary = ScrollTrigger.create({
        trigger: skills,
        start: 'top bottom',
        end: 'max',
        refreshPriority: -1,
        onEnter: () => setBrand(false),
        onLeaveBack: () => setBrand(true),
        onRefresh: self => setBrand(self.scroll() <= self.start, true),
      });
      setBrand(boundary.scroll() <= boundary.start, true);
    });
    return () => {
      cancelAnimationFrame(frame);
      boundary?.kill();
      fade?.kill();
    };
  }, { scope: root, dependencies: [staticScene, paused], revertOnUpdate: true });

  // Sample section colors along the header's centerline without polling scroll.
  useEffect(() => {
    const nav = root.current?.querySelector<HTMLElement>('.floating-nav');
    if (!nav) return;
    let observer: IntersectionObserver;
    const observeTheme = () => {
      observer?.disconnect();
      const center = Math.round(parseFloat(getComputedStyle(nav).top) + nav.offsetHeight / 2);
      const light = new Set<Element>();
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) light.add(entry.target);
          else light.delete(entry.target);
        }
        nav.classList.toggle('light-surface', light.size > 0);
      }, { rootMargin: `-${center}px 0px -${Math.max(0, document.documentElement.clientHeight - center - 1)}px 0px` });
      root.current?.querySelectorAll('[data-header-theme="light"]').forEach(section => observer.observe(section));
    };
    observeTheme();
    window.addEventListener('resize', observeTheme);
    return () => {
      window.removeEventListener('resize', observeTheme);
      observer.disconnect();
    };
  }, []);
  useEffect(()=>{
    const mq=matchMedia('(prefers-reduced-motion: reduce)');
    const sync=()=>setPaused(mq.matches);
    sync();setInitialized(true);mq.addEventListener('change',sync);
    document.addEventListener('webglcontextcreationerror',onFailure,true);
    return ()=>{
      mq.removeEventListener('change',sync);
      document.removeEventListener('webglcontextcreationerror',onFailure,true);
    };
  },[onFailure]);
  useEffect(()=>{
    const el=title.current;
    if(!el)return;
    let active=true;
    const fit=()=>{if(active&&el.parentElement){const ratio=Math.min(1,el.parentElement.clientWidth/el.offsetWidth)*.93;el.style.scale=ratio+' '+ratio;}};
    fit();document.fonts.ready.then(fit);
    const observer=new ResizeObserver(fit);observer.observe(el);if(el.parentElement)observer.observe(el.parentElement);
    return ()=>{active=false;observer.disconnect();};
  },[]);
  useGSAP(()=>{
    if(!initialized)return;
    if(staticScene){
      // Hydration replaces the long animated track with normal document flow.
      // Resolve the incoming fragment against that final layout.
      const hash=window.location.hash;
      if(hash==='#about'||hash==='#landscape'||hash==='#skills'||hash==='#achievements'||hash==='#certifications'||hash==='#contact'||hash==='#footer'){
        const frame=requestAnimationFrame(()=>document.getElementById(hash.slice(1))?.scrollIntoView({behavior:'instant'}));
        return ()=>cancelAnimationFrame(frame);
      }
      return;
    }
    const timeline=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
      trigger:'.home-sequence',start:'top top',end:'bottom bottom',scrub:.38,invalidateOnRefresh:true
    }});
    timeline.fromTo(progress,{current:0},{current:1,duration:1},0)
      .to('.opening-layer',{yPercent:-12,autoAlpha:0,duration:.115},.115)
      .fromTo('.intro-copy',{autoAlpha:0,y:28},{autoAlpha:1,y:0,duration:.105},.247)
      .to(progress,{current:1.75,duration:.75},1)
      .to('.intro-copy',{xPercent:-120,autoAlpha:0,duration:.36,ease:'power2.inOut'},1)
      .fromTo('.about-story',{xPercent:125,autoAlpha:0},{xPercent:0,autoAlpha:1,duration:.65,ease:'power2.inOut'},1.08);
    let hashFrame = 0;
    if (window.location.hash === '#footer') {
      hashFrame = requestAnimationFrame(() => {
        hashFrame = requestAnimationFrame(() => {
          ScrollTrigger.refresh();
          const footer = document.getElementById('footer');
          if (footer) {
            const top = footer.getBoundingClientRect().top + window.scrollY;
            window.scrollTo({ top, behavior: 'instant' });
          }
        });
      });
    }
    return ()=>{if (hashFrame) cancelAnimationFrame(hashFrame);timeline.scrollTrigger?.kill();timeline.kill();};
  },{scope:root,dependencies:[initialized,staticScene],revertOnUpdate:true});
  const openMenu=()=>{dialog.current?.showModal();setMenu(true);};
  return <main ref={root} id="home" className={'site-shell'+(staticScene?' still':'')}>
    <noscript><style>{'.loader{display:none}'}</style></noscript>
    <header className="floating-nav">
      <a className="brand" href="#home" aria-label={homeContent.name}>{homeContent.name}</a>
      <nav aria-label="Primary navigation">
        {homeContent.contactHref ? (
          <a
            className="talk-pill"
            href={homeContent.contactHref}
            onClick={event => {
              if (!homeContent.contactHref?.startsWith('#')) return;
              const target = document.getElementById(homeContent.contactHref.slice(1));
              if (!target) return;
              event.preventDefault();
              const top = target.getBoundingClientRect().top + window.scrollY;
              window.scrollTo({ top, behavior: paused ? 'instant' : 'smooth' });
              if (window.location.hash !== homeContent.contactHref) {
                window.history.replaceState(null, '', homeContent.contactHref);
              }
            }}
          >
            <span className="talk-pill-label">LET&apos;S TALK</span><i aria-hidden="true" />
          </a>
        ) : (
          <button className="talk-pill" type="button" disabled aria-label="Let's talk, contact destination not configured">
            <span className="talk-pill-label">LET&apos;S TALK</span><i aria-hidden="true" />
          </button>
        )}
        <button className="menu-pill" onClick={openMenu} aria-haspopup="dialog" aria-expanded={menu}>MENU <i/></button>
      </nav>
    </header>
    <section className="home-sequence" aria-label="Home introduction">
      <div className="stage">
        <div className="canvas-frame" ref={frame} aria-hidden="true">
          {initialized && !staticScene && <SceneBoundary onFailure={onFailure}><BasinScene progress={progress} still={false} visible={sceneVisible||!ready} onReady={onReady} onLoad={setLoaded} onFailure={onFailure}/></SceneBoundary>}
        </div>
        <div className="register" aria-hidden="true">{[0,1,2,3,4].map(v=><i key={v}/>)}</div>
        <div className="opening-layer"><div className="word-box"><h1 ref={title} className="wordmark">{homeContent.opening.heroTitle}</h1></div>
          <a className="scroll-cue" href="#landscape">{homeContent.opening.scrollLabel}</a>
        </div>
        <div className="intro-copy">
          <p>{homeContent.introduction.left.firstLine}<br/>{homeContent.introduction.left.secondLinePrefix} <em>{homeContent.introduction.left.emphasizedWord}</em></p>
          <p>{homeContent.introduction.right.firstLine}<br/>{homeContent.introduction.right.secondLinePrefix} <em>{homeContent.introduction.right.emphasizedWord}</em></p>
        </div>
        <AboutStory/>
      </div>
      <span id="landscape" aria-hidden="true"/>
      <span id="about" aria-hidden="true"/>
    </section>
    <TechnicalSkills paused={staticScene}/>
    <SelectedProjects paused={staticScene}/>
    <ExperienceSection/>
    <EducationSection/>
    <AchievementsSection paused={paused}/>
    <CertificationGallery paused={paused}/>
    <ContactSection paused={paused}/>
    <FooterSection/>
    <dialog ref={dialog} aria-label="Home menu" onClose={()=>setMenu(false)} onClick={e=>{if(e.target===dialog.current)dialog.current.close();}}>
      <div className="menu-panel">
        <form method="dialog"><button autoFocus aria-label="Close menu">CLOSE <span aria-hidden="true">×</span></button></form>
        <ol className="menu-sections">
          {['Home','About','Skills','Projects','Experience','Education','Achievements','Certifications','Contact'].map((label,index)=>(
            <li key={label}>{index < 9
              ? <a href={'#'+label.toLowerCase()} onClick={()=>dialog.current?.close()}>{label}</a>
              : <span aria-disabled="true">{label}</span>}</li>
          ))}
        </ol>
      </div>
    </dialog>
    <div className={'loader'+(ready||staticScene?' finished':'')} aria-hidden={ready||staticScene}>
      <span aria-hidden="true">{String(loaded).padStart(3,'0')}</span>
      <span className="sr-only" role="status">Loading landscape</span>
    </div>
  </main>;
}

