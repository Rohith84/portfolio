import './loading.css';

export default function LoadingCaseStudy() {
  return <main className="technical-study ts-loading" aria-busy="true" aria-label="Loading project case study">
    <nav className="ts-nav"><span>← All projects</span><span className="ts-loading-pill">Opening project</span></nav>
    <header className="ts-hero">
      <p className="ts-kicker">Engineering case study</p>
      <div className="ts-loading-title" />
      <div className="ts-loading-copy"><i /><i /><i /></div>
      <div className="ts-loading-facts"><i /><i /><i /></div>
    </header>
    <div className="ts-loading-section"><i /><i /><i /></div>
  </main>;
}
