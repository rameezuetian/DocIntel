import { useState, useEffect } from 'react';
import { auth, sessions, documents } from './api';
import AuthPage from './components/AuthPage';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Documents from './components/Documents';
import Chat from './components/Chat';
import './index.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sessionList, setSessionList] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [allDocs, setAllDocs] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { setLoading(false); return; }
    auth.profile().then(r => setUser(r.data)).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (user) {
      loadSessions();
      documents.list().then(r => setAllDocs(r.data)).catch(() => {});
    }
  }, [user]);

  const loadSessions = () => {
    sessions.list().then(r => setSessionList(r.data)).catch(() => {});
  };

  const handleAuth = userData => setUser(userData);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setSessionList([]);
    setActiveSession(null);
    setAllDocs([]);
  };

  const handleNewSession = async () => {
    try {
      const { data } = await sessions.create({ title: 'New Chat' });
      await loadSessions();
      setActiveSession(data);
      setActiveTab('chat');
    } catch (e) { console.error(e); }
  };

  const handleDeleteSession = async id => {
    await sessions.delete(id);
    if (activeSession?.id === id) setActiveSession(null);
    loadSessions();
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 0 24px var(--primary-glow)' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14,2 14,8 20,8"/>
          </svg>
        </div>
        <div className="spin" style={{ fontSize: 20, color: 'var(--primary)' }}>⟳</div>
      </div>
    </div>
  );

  if (!user) return <AuthPage onAuth={handleAuth} />;

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg)' }}>
      <Sidebar
        activeTab={activeTab}
        setActiveTab={tab => { setActiveTab(tab); }}
        user={user}
        onLogout={handleLogout}
        sessions={sessionList}
        activeSession={activeSession}
        setActiveSession={s => { setActiveSession(s); setActiveTab('chat'); }}
        onNewSession={handleNewSession}
        onDeleteSession={handleDeleteSession}
      />
      <main style={{ flex: 1, overflowY: activeTab === 'chat' ? 'hidden' : 'auto', display: 'flex', flexDirection: 'column' }}>
        {activeTab === 'dashboard' && <Dashboard user={user} />}
        {activeTab === 'documents' && <Documents onDocumentsChange={setAllDocs} />}
        {activeTab === 'chat' && (
          <Chat
            activeSession={activeSession}
            setActiveSession={setActiveSession}
            onSessionsChange={loadSessions}
            allDocs={allDocs}
          />
        )}
      </main>
    </div>
  );
}
