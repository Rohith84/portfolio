'use client';

import { useEffect, useRef, useState } from 'react';
import { buildLandscape } from '@/sections/hero/landscape';
import './hero-tree-study.css';

export default function HeroTreeStudy() {
  const root = useRef<HTMLDivElement>(null);
  const [treeStyle, setTreeStyle] = useState<'current' | 'refined'>('refined');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setTreeStyle(new URLSearchParams(window.location.search).get('trees') === 'current' ? 'current' : 'refined');
  }, []);

  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const svg = buildLandscape(container, { treeStyle });
    const resize = () => {
      const mobile = window.innerWidth <= 720;
      svg.setAttribute('viewBox', mobile ? '20 -250 1080 1210' : '0 0 1800 960');
      svg.setAttribute('preserveAspectRatio', mobile ? 'xMinYMax slice' : 'xMidYMax slice');
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    setReady(true);
    return () => {
      window.removeEventListener('resize', resize);
      container.replaceChildren();
    };
  }, [treeStyle]);

  return (
    <main className="tree-study" data-tree-style={treeStyle}>
      <div className="tree-study__landscape" ref={root} aria-hidden="true" />
      <header className="tree-study__copy">
        <h1>Hi, I’m Rohith,<br />an AI Engineer.</h1>
        <p>Building intelligent systems at the intersection of AI, agentic systems and software engineering.</p>
      </header>
      <nav className="tree-study__switch" aria-label="Tree rendering comparison">
        <span>Tree study · {ready ? treeStyle : 'loading'}</span>
        <a href="?trees=refined" aria-current={treeStyle === 'refined' ? 'page' : undefined}>refined</a>
        <a href="?trees=current" aria-current={treeStyle === 'current' ? 'page' : undefined}>current</a>
      </nav>
    </main>
  );
}
