import { Check, CircleHelp, Info, RotateCcw, Sparkles } from 'lucide-react';

export function PageHeading({ eyebrow, title, description, badge }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title} {badge && <span className="title-badge">{badge}</span>}</h1><p>{description}</p></div></div>;
}

export function ComplexityPanel({ entries, facts = [] }) {
  return <section className="panel complexity-panel"><div className="panel-title"><span className="panel-icon violet"><Info size={15} /></span><div><h3>Complexity & concepts</h3><p>Know what happens under the hood</p></div></div>
    <div className="complexity-rows">{entries.map(([label, value]) => <div className="complexity-row" key={label}><span>{label}</span><code>{value}</code></div>)}</div>
    {!!facts.length && <div className="concept-list">{facts.map((fact) => <div key={fact}><Check size={13} /><span>{fact}</span></div>)}</div>}
  </section>;
}

export function CodePanel({ title = 'How it works', definition, pseudocode, applications, advantages, disadvantages }) {
  return <section className="panel code-panel"><div className="panel-title"><span className="panel-icon cyan"><Sparkles size={15} /></span><div><h3>{title}</h3><p>{definition}</p></div></div>
    {pseudocode && <div className="pseudo-block"><div className="pseudo-header"><span>ALGORITHM</span><span className="pseudo-language">PSEUDOCODE</span></div><pre>{pseudocode}</pre></div>}
    {applications && <div className="application-row"><CircleHelp size={14} /><span><b>Used in:</b> {applications}</span></div>}
    {(advantages || disadvantages) && <div className="tradeoff-grid">{advantages && <div><span>STRENGTH</span><p>{advantages}</p></div>}{disadvantages && <div><span>TRADE-OFF</span><p>{disadvantages}</p></div>}</div>}
  </section>;
}

export function OperationNotice({ notice, onReset }) {
  if (!notice) return <div className="notice notice-muted"><span className="notice-pulse" /> Ready for your next operation</div>;
  return <div className={`notice ${notice.type === 'error' ? 'notice-error' : 'notice-success'}`}><span className="notice-pulse" />{notice.text}{onReset && <button title="Reset visualization" onClick={onReset}><RotateCcw size={14} /></button>}</div>;
}
