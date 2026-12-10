import Link from "next/link";
import { programs } from "../lib/content";
export default function Home() {
  return <>
    <section className="hero"><div className="wrap hero-grid">
      <div><p className="eyebrow">VINPREP LEARN · DEVELOPMENT PREVIEW</p>
        <h1>Learn smarter.<br/>Build skills.<br/><span>Achieve more.</span></h1>
        <p className="lead">A planned personalized English Language Arts platform for U.S. learners — from middle school foundations to SAT preparation and academic writing.</p>
        <div className="actions"><Link className="btn primary" href="#programs">Explore programs</Link><Link className="btn secondary" href="/preview">Preview dashboards</Link></div>
        <p className="small">Phase 1: website and interface foundation. Enrollment and AI practice are not yet live.</p>
      </div>
      <aside className="hero-panel" aria-label="Planned learning pathway">
        <p className="eyebrow">YOUR LEARNING PATH</p><h2>Small steps. Stronger skills.</h2>
        {["Discover your starting point","Learn the rule with examples","Practice at the right level","Review feedback and progress"].map((step,i)=><div className="path-step" key={step}><span>{String(i+1).padStart(2,"0")}</span>{step}</div>)}
        <p className="small">Illustrative workflow · Adaptive learning is planned.</p>
      </aside>
    </div></section>
    <section id="programs" className="section wrap"><p className="eyebrow">CURRICULUM</p><h2>Six paths to stronger English</h2><p className="section-intro">Explore the planned learning modules.</p>
      <div className="card-grid">{programs.map(p=><article className="tile" key={p.code}><span className="number">{p.code}</span><h3>{p.title}</h3><p>{p.description}</p><span className="status">Planned module</span></article>)}</div>
    </section>
    <section id="approach" className="band"><div className="wrap section"><p className="eyebrow">THE VINPREP APPROACH</p><h2>Learn. Practice. Reflect.</h2><div className="three-grid">{[["Understand","Clear rules, examples and explanations."],["Apply","Targeted exercises and progressive challenges."],["Improve","Skill-level feedback and next-step recommendations."]].map(([title,description])=><article key={title}><h3>{title}</h3><p>{description}</p></article>)}</div><Link className="btn secondary" href="/preview">Explore the portal layouts</Link></div></section>
  </>;
}
