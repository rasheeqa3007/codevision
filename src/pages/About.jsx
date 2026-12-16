import { Activity, BookOpen, Code2, Heart, Lightbulb, Sparkles } from 'lucide-react';
import { PageHeading } from '../components/Shared.jsx';

export default function About() {
  return <div className="page-content about-page"><PageHeading eyebrow="ABOUT THIS PROJECT" title="Ideas, made visible." description="CodeVision turns abstract data structures and algorithms into something you can explore, test, and understand." />
    <div className="about-hero panel"><div className="about-mark"><Code2 size={30} /></div><div><div className="eyebrow">BUILT FOR THE CURIOUS</div><h2>CodeVision is your visual lab for computer science.</h2><p>Great software is built on ideas that are often invisible. CodeVision makes those ideas tangible: change a value, run an operation, and watch what actually happens at each step.</p></div><div className="about-stats"><div><b>05</b><span>visual modules</span></div><div><b>06</b><span>sorting algorithms</span></div><div><b>100%</b><span>in your browser</span></div></div></div>
    <div className="about-values"><article className="panel"><span className="value-icon purple"><Lightbulb size={19} /></span><h3>Learn through doing</h3><p>Every visualization responds to your input. Explore edge cases, make mistakes, and build intuition by experimenting.</p></article><article className="panel"><span className="value-icon blue"><Activity size={19} /></span><h3>See every step</h3><p>Compare actual algorithm states with visible complexity and pseudocode to connect implementation and theory.</p></article><article className="panel"><span className="value-icon cyan"><BookOpen size={19} /></span><h3>Keep your progress</h3><p>Your explored topics and quiz scores are stored locally on this device. No account or backend required.</p></article></div>
    <div className="about-footer"><span><Sparkles size={16} /> Made for the next generation of builders.</span><span><Heart size={14} /> Learn something new today.</span></div>
  </div>;
}
