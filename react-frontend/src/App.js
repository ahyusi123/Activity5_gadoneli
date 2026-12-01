import React, { useEffect, useState } from 'react';
import './App.css';
import Post from './components/ui/Post';
import AnalyticsDashboard from './components/AnalyticsDashboard';

function App() {
  const [activeSection, setActiveSection] = useState(
    window.location.hash.replace('#', '') || 'myspace'
  );

  useEffect(() => {
    const syncSection = () => {
      const section = window.location.hash.replace('#', '') || 'myspace';
      setActiveSection(section === 'dashboard' ? 'myspace' : section);
    };
    window.addEventListener('hashchange', syncSection);
    return () => window.removeEventListener('hashchange', syncSection);
  }, []);

  const displayName = 'Admin';
  const initial = 'A';
  const isAnalytics = activeSection === 'analytics';

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">M</span><span>MySpace</span></div>
        <div className="side-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <a className={`nav-link${!isAnalytics ? ' active' : ''}`} href="#myspace" onClick={() => setActiveSection('myspace')}>
            <span>◎</span> MySpace
          </a>
          <a className={`nav-link${isAnalytics ? ' active' : ''}`} href="#analytics" onClick={() => setActiveSection('analytics')}>
            <span>▦</span> Dashboard Analytics
          </a>
        </nav>
        <div className="sidebar-bottom">
          <div className="profile-mini"><div className="avatar">{initial}</div><div><strong>{displayName}</strong><small>Administrator</small></div></div>
        </div>
      </aside>

      <main className="main-area">
        {isAnalytics ? (
          <AnalyticsDashboard />
        ) : (
          <>
            <header className="topbar">
              <div><span className="eyebrow">MYSPACE COMMUNITY</span><h1>MySpace</h1></div>
              <div className="topbar-right"><span className="status-dot"></span><span>Welcome back, {displayName}!</span><div className="avatar">{initial}</div></div>
            </header>

            <section className="welcome-panel">
              <div>
                <span className="welcome-tag">YOUR COMMUNITY SPACE</span>
                <h2>Good day, {displayName}! 👋</h2>
                <p>Share what's on your mind and stay connected with your community.</p>
              </div>
              <div className="welcome-art" aria-hidden="true">✦</div>
            </section>

            <section className="stats-grid" aria-label="MySpace overview">
              <article className="stat-card"><div className="stat-icon purple">▤</div><div><span>POSTS</span><strong>Community feed</strong><small>Latest updates in one place</small></div></article>
              <article className="stat-card"><div className="stat-icon blue">◎</div><div><span>SHARE</span><strong>Your thoughts</strong><small>Start a conversation</small></div></article>
              <article className="stat-card"><div className="stat-icon green">✓</div><div><span>STATUS</span><strong>You're connected</strong><small>Community workspace</small></div></article>
            </section>

            <section className="content-grid">
              <div className="feed-column">
                <div className="section-heading"><div><span className="eyebrow">COMMUNITY</span><h2>What's happening?</h2></div><span className="live-pill"><i></i> Live feed</span></div>
                <Post />
              </div>
              <aside className="right-column">
                <div className="side-card">
                  <span className="eyebrow">QUICK GUIDE</span><h3>Make a post</h3>
                  <p>Share an update, ask a question, or tell the community what's happening.</p>
                  <div className="guide-step"><span>1</span> Write your message</div>
                  <div className="guide-step"><span>2</span> Select Post to share</div>
                  <div className="guide-step"><span>3</span> Your update appears in the feed</div>
                </div>
                <div className="side-card help-card"><div className="help-icon">✦</div><h3>Stay connected</h3><p>Check the feed regularly to see the latest community updates.</p></div>
              </aside>
            </section>
            <footer className="footer">MySpace Community <span>•</span> Made for sharing</footer>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
