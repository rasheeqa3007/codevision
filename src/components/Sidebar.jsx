import { Activity, BookOpenCheck, Boxes, CircleHelp, Code2, GitBranch, GitFork, Gauge, House, Layers3, ListOrdered, Menu, X } from 'lucide-react';

const links = [
  { id: 'Dashboard', icon: House, group: 'LEARN' },
  { id: 'Stack', icon: Layers3 },
  { id: 'Queue', icon: ListOrdered },
  { id: 'Linked List', icon: GitBranch },
  { id: 'Binary Search Tree', icon: GitFork },
  { id: 'Sorting Algorithms', icon: Activity },
  { id: 'Learning Progress', icon: Gauge, group: 'YOUR SPACE' },
  { id: 'About', icon: CircleHelp },
];

export default function Sidebar({ active, onNavigate, open, onClose }) {
  return (
    <>
      {open && <button className="mobile-scrim" aria-label="Close navigation" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><Code2 size={21} /></div>
          <div className="brand-name">code<span>vision</span><small>DSA VISUAL LAB</small></div>
          <button className="icon-btn sidebar-close" aria-label="Close menu" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="workspace-label">WORKSPACE <span className="online-dot" /></div>
        <nav className="side-nav">
          {links.map(({ id, icon: Icon, group }) => (
            <div key={id}>
              {group && <div className="nav-group">{group}</div>}
              <button className={`nav-link ${active === id ? 'active' : ''}`} onClick={() => { onNavigate(id); onClose(); }}>
                <Icon size={17} strokeWidth={1.8} /><span>{id}</span>
                {id === 'Sorting Algorithms' && <span className="nav-count">06</span>}
              </button>
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip"><div className="tip-icon"><BookOpenCheck size={17} /></div><strong>Keep learning</strong><p>Small steps add up. Explore one concept today.</p><button onClick={() => onNavigate('Learning Progress')}>View your progress <span>→</span></button></div>
          <div className="sidebar-foot"><span className="status-dot" /> All systems operational <span>v1.0</span></div>
        </div>
      </aside>
    </>
  );
}
