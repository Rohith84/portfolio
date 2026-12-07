import Link from 'next/link';
import Image from 'next/image';
import { projects } from '@/content/projects';
import { studies } from '@/content/project-studies';
import './studies.css';

export const metadata = {title:'All projects · Rohith M'};
export default function ProjectsPage() {
  return <main className="cs cs-index">
    <nav className="cs-nav"><Link href="/#projects">← Selected projects</Link><div className="cs-nav-actions"><Link className="cs-talk" href="/#footer">LET&apos;S TALK ↗</Link><Link href="/">Home ↗</Link></div></nav>
    <header><h1>Projects<sup>{String(projects.length).padStart(2,'0')}</sup></h1></header>
    <ol>{projects.map((p,i)=><li key={p.slug}><Link href={'/projects/'+p.slug}><span className="cs-label">{String(i+1).padStart(2,'0')}</span><Image width={320} height={178} sizes="(max-width:760px) 70px, 15vw" src={p.previewArtwork} alt="" /><div><small>{studies[p.slug].discipline}</small><h2>{p.title}</h2></div><span aria-hidden="true">↗</span></Link></li>)}</ol>
  </main>;
}
