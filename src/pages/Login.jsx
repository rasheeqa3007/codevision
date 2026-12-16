import { useState } from 'react';
import { ArrowRight, Code2 } from 'lucide-react';

export default function Login({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const submit = (event) => {
    event.preventDefault();
    const profileName = name.trim();
    const profileEmail = email.trim().toLowerCase();
    if (!profileName || !profileEmail) return;
    onLogin({ name: profileName, email: profileEmail });
  };

  return <div className="login-screen">
    <section className="login-card">
      <div className="login-brand"><span className="brand-mark"><Code2 size={21} /></span><span className="brand-name">code<span>vision</span><small>DSA VISUAL LAB</small></span></div>
      <div className="eyebrow">YOUR LEARNING WORKSPACE</div>
      <h1>Welcome to CodeVision</h1>
      <p className="login-intro">Create a local demo profile to keep your learning journey on this device.</p>
      <form className="login-form" onSubmit={submit}>
        <label htmlFor="profile-name">Name</label>
        <input id="profile-name" autoComplete="name" required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
        <label htmlFor="profile-email">Email</label>
        <input id="profile-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        <button className="primary-btn login-submit" type="submit">Continue to CodeVision <ArrowRight size={15} /></button>
      </form>
      <p className="login-disclaimer"><b>Demo profile only.</b> This is not a real login: there is no password or account service. Your name and email are saved in this browser and are not sent to a server.</p>
    </section>
  </div>;
}
