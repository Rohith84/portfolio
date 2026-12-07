import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { projects } from '@/content/projects';
import { studies } from '@/content/project-studies';
import sourceExcerpts from '@/content/project-excerpts.json';
import { CopyCode, ReadingMotion } from './ReadingTools';
import './technical.css';

type Props = { params: Promise<{ slug: string }> };
type Excerpt = (typeof sourceExcerpts)[keyof typeof sourceExcerpts];
const pad = (value: number) => String(value).padStart(2, '0');
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = projects.find(p => p.slug === slug);
  return { title: project && project.title + ' · Rohith M', description: project?.description };
}

function Section({ n, title, children, dark = false, id }: {
  n: string; title: string; children: ReactNode; dark?: boolean; id: string;
}) {
  return <section id={id} aria-labelledby={id+'-title'} className={'ts-section'+(dark ? ' ts-dark' : '')}>
    <header data-reveal><span className="ts-index" aria-hidden="true">{n}</span><h2 id={id+'-title'}>{title}</h2></header>
    <div className="ts-body">{children}</div>
  </section>;
}

function Matrix({ columns, rows, label }: { columns: string[]; rows: string[][]; label: string }) {
  return <div className="ts-table-wrap" data-reveal><table aria-label={label}>
    <thead><tr>{columns.map(col => <th key={col} scope="col">{col}</th>)}</tr></thead>
    <tbody>{rows.map(([first,...rest]) => <tr key={JSON.stringify([first, rest[0]])}><th scope="row">{first}</th>{rest.map((cell,i) => <td key={columns[i+1]}>{cell}</td>)}</tr>)}</tbody>
  </table></div>;
}

function Source({ snippet }: { snippet: Excerpt }) {
  const tokens = snippet.code.split(/(#[^\n]*|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:if|else|return|continue|not|and|in|const|true|false|False|None|null|int|float|len|round)\b|\b\d+(?:\.\d+)?\b)/g);
  return <div className="ts-source" data-reveal><div className="ts-source-top"><span>{snippet.language}</span><CopyCode code={snippet.code}/></div>
    <pre tabIndex={0} aria-label="Scrollable source excerpt"><code>{tokens.map((token,i) => i%2 ?
      <span key={i} className={/^(#|\/\/)/.test(token)?'syntax-comment':/^["']/.test(token)?'syntax-string':'syntax-key'}>{token}</span> : token)}</code></pre>
    <p className="ts-file">{snippet.url ? <a href={snippet.url}>{snippet.file} · L{snippet.line} ↗</a> : snippet.file+' · L'+snippet.line}</p>
  </div>;
}

export default async function CaseStudy({ params }: Props) {
  const {slug} = await params;
  const index = projects.findIndex(p=>p.slug===slug);
  if (index < 0) notFound();
  const project = projects[index], study = studies[slug], next = projects[index+1];
  const excerpt = sourceExcerpts[slug as keyof typeof sourceExcerpts];
  return <main className="technical-study" style={{'--ink-accent':study.accent} as CSSProperties}>
    <ReadingMotion slug={slug}/>
    <nav className="ts-nav" aria-label="Portfolio"><Link href="/projects">← All projects</Link><div>
      <Link className="ts-pill" href="/#footer">LET&apos;S TALK ↗</Link>
      <details><summary className="ts-pill">MENU</summary><div className="ts-menu"><Link href="/">Home</Link><Link href="/#about">About</Link><Link href="/projects">All projects</Link><Link href="/#contact">Contact</Link></div></details>
    </div></nav>
    <header className="ts-hero">
      <p className="ts-kicker">Engineering case study <span>{pad(index+1)} / {pad(projects.length)}</span></p>
      <div className="ts-opening"><h1>{project.title}</h1><div><p>{project.description}</p>
        <div className="ts-links">{project.repositoryUrl && <a href={project.repositoryUrl}>GitHub repository ↗</a>}{project.liveDemoUrl && <a href={project.liveDemoUrl}>Live demo ↗</a>}<a href="#execution">Execution flow ↓</a></div>
      </div></div>
      <dl className="ts-facts"><div><dt>Discipline</dt><dd>{study.discipline}</dd></div><div><dt>Categories</dt><dd>{project.categories.join(' / ')}</dd></div>
      {project.hackathonParticipation && project.slug !== 'modernizemap' && <div><dt>Event</dt><dd>{project.hackathonParticipation.event}</dd></div>}</dl>
    </header>
    <Section n="01" title="Problem and scope" id="scope"><h3 className="ts-question">{study.question}</h3><p>{study.problem}</p><h4>Goal and constraints</h4><p>{study.constraint}</p><h4>Solution</h4><p>{study.solution}</p></Section>
    <Section n="02" title="System architecture" id="architecture"><Matrix label="Component responsibilities and technology stack" columns={['Component','Responsibility','Technology']} rows={study.components}/>
      <h4>Data and implementation</h4><p>{study.data}</p></Section>
    <Section n="03" title="Execution flow" id="execution" dark><ol className="ts-stages">{study.stages.map(([title,body],i)=><li key={title} data-reveal><span aria-hidden="true">{pad(i+1)}</span><div><h3>{title}</h3><p>{body}</p></div></li>)}</ol>
      {study.agents && <><h3 className="ts-subhead">Agent handoffs</h3><Matrix label="Agent inputs, tools and outputs" columns={['Agent','Input','Tools or responsibility','Output']} rows={study.agents}/></>}
    </Section>
    <Section n="04" title="Implementation detail" id="implementation"><p className="ts-intro-copy">{excerpt.note}</p><Source snippet={excerpt}/>
      <h3 className="ts-subhead">{study.contract.columns[0]==='Method'?'API surface':'Data contract'}</h3><Matrix label="Implementation contract" {...study.contract}/>{study.example && <details className="ts-example"><summary>{study.example.caption}</summary><pre tabIndex={0} aria-label="Sanitized audit steps"><code>{study.example.text}</code></pre></details>}</Section>
    <Section n="05" title="Engineering decisions" id="decisions"><Matrix label="Engineering decision log" columns={['Decision','Benefit','Trade-off']} rows={study.decisions}/></Section>
    <Section n="06" title="Validation and outcomes" id="validation" dark><p className="ts-intro-copy">{study.outcome}</p>
      {study.metrics && <dl className="ts-metrics">{study.metrics.map(([value,meaning])=><div key={meaning}><dt>{meaning}</dt><dd>{value}</dd></div>)}</dl>}
      <h4>Validation evidence</h4><p>{study.validation}</p></Section>
    <Section n="07" title="Limits and next steps" id="limitations"><p>{study.limit}</p><h4>Proposed improvements</h4><ul>{study.proposals.map(item=><li key={item}>{item}</li>)}</ul></Section>
    <Link className="ts-next" href={next ? '/projects/'+next.slug : '/projects'}><span className="ts-kicker">{next ? 'Next project · '+pad(index+2)+' / '+pad(projects.length) : 'Complete collection · '+pad(projects.length)}</span><strong>{next?.title ?? 'Back to all projects'}</strong><span className="ts-arrow" aria-hidden="true">↗</span></Link>
  </main>;
}

