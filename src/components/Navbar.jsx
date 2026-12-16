import { useState } from 'react';
import { ArrowRight, Command, Menu, Moon, Search, Sun } from 'lucide-react';

export default function Navbar({ query, setQuery, active, onSearch, progress, dark, toggleTheme, onMenu, profile, onSignOut }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const initials = profile.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  return (
    <header className="topbar">
      <button className="icon-btn menu-toggle" aria-label="Open navigation" onClick={onMenu}><Menu size={19} /></button>
      <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{active}</strong></div>
      <label className="searchbox">
        <Search size={16} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && onSearch('search')} placeholder="Search algorithms..." />
        <kbd><Command size={11} /> K</kbd>
      </label>
      <div className="top-actions">
        <div className="top-progress"><span>Learning path</span><div className="mini-progress"><i style={{ width: `${progress}%` }} /></div><b>{progress}%</b></div>
        <button className="icon-btn theme-toggle" aria-label="Toggle theme" title={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={toggleTheme}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
        <button className="avatar" aria-label="Open profile menu" aria-expanded={profileOpen} title="Your learning profile" onClick={() => setProfileOpen((open) => !open)}>{initials}</button>
      </div>
      {profileOpen && <div className="profile-popover"><b>{profile.name}</b><span>{profile.email}</span><button onClick={() => { setProfileOpen(false); onSignOut(); }}>Sign out</button></div>}
      {query.trim() && <div className="search-popover"><p>QUICK NAVIGATION</p>{['Dashboard', 'Stack', 'Queue', 'Linked List', 'Binary Search Tree', 'Sorting Algorithms', 'Learning Progress', 'About'].filter((item) => item.toLowerCase().includes(query.toLowerCase())).map((item) => <button key={item} onClick={() => { onSearch(item); setQuery(''); }}><span>{item}</span><ArrowRight size={14} /></button>)}</div>}
    </header>
  );
}
