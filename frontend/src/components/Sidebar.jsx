import { useState } from 'react';

const NavItem = ({ icon, label, active, onClick, badge }) => (
  <button onClick={onClick} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 10, background: active ? 'var(--primary-glow)' : 'transparent', border: active ? '1px solid rgba(108,99,255,0.3)' : '1px solid transparent', color: active ? '#fff' : 'var(--text2)', transition: 'all 0.2s', cursor: 'pointer', textAlign: 'left' }}
    onMouseOver={e => { if (!active) { e.currentTarget.style.background = 'var(--surface2)'; e.currentTarget.style.color = 'var(--text)'; }}}
    onMouseOut={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text2)'; }}}>
    <span style={{ fontSize: 18 }}>{icon}</span>
    <span style={{ fontFamily: 'Syne', fontWeight: 600, fontSize: 13, flex: 1 }}>{label}</span>
    {badge && <span style={{ background: 'var(--primary)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 20 }}>{badge}</span>}
  </button>
);

export default function Sidebar({ activeTab, setActiveTab, user, onLogout, sessions, activeSession, setActiveSession, onNewSession, onDeleteSession }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div style={{ width: collapsed ? 60 : 260, minHeight: '100vh', background: 'var(--bg2)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', transition: 'width 0.3s cubic-bezier(0.4,0,0.2,1)', overflow: 'hidden', flexShrink: 0 }}>
      {/* Header */}
      <div style={{ padding: '20px 14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 0 16px var(--primary-glow)' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14,2 14,8 20,8"/>
          </svg>
        </div>
        {!collapsed && <div>
          <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 15, color: '#fff', letterSpacing: '-0.3px' }}>DocIntel</div>
          <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 500, letterSpacing: '0.5px' }}>INTELLIGENCE PLATFORM</div>
        </div>}
        <button onClick={() => setCollapsed(!collapsed)} style={{ marginLeft: 'auto', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text2)', width: 28, height: 28, borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {collapsed ? '›' : '‹'}
        </button>
      </div>

      {/* Nav */}
      <div style={{ padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {!collapsed && <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 700, letterSpacing: '1px', padding: '4px 8px 8px', textTransform: 'uppercase' }}>Navigation</div>}
        <NavItem icon="⬛" label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
        <NavItem icon="📄" label="Documents" active={activeTab === 'documents'} onClick={() => setActiveTab('documents')} />
        <NavItem icon="💬" label="Chat" active={activeTab === 'chat'} onClick={() => setActiveTab('chat')} />
      </div>

      {/* Sessions */}
      {!collapsed && activeTab === 'chat' && (
        <div style={{ flex: 1, padding: '0 10px 10px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 6px 8px' }}>
            <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Sessions</div>
            <button onClick={onNewSession} style={{ background: 'var(--primary)', color: '#fff', border: 'none', width: 22, height: 22, borderRadius: 6, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
            {sessions.map(s => (
              <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px', borderRadius: 8, background: activeSession?.id === s.id ? 'var(--primary-glow)' : 'transparent', border: activeSession?.id === s.id ? '1px solid rgba(108,99,255,0.25)' : '1px solid transparent', cursor: 'pointer', transition: 'all 0.15s' }}
                onClick={() => setActiveSession(s)}
                onMouseOver={e => { if (activeSession?.id !== s.id) e.currentTarget.style.background = 'var(--surface2)'; }}
                onMouseOut={e => { if (activeSession?.id !== s.id) e.currentTarget.style.background = 'transparent'; }}>
                <span style={{ fontSize: 12 }}>💬</span>
                <span style={{ flex: 1, fontSize: 12, color: activeSession?.id === s.id ? '#fff' : 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.title}</span>
                <button onClick={e => { e.stopPropagation(); onDeleteSession(s.id); }} style={{ background: 'none', color: 'var(--text3)', fontSize: 14, opacity: 0, transition: 'opacity 0.15s', padding: '0 2px' }}
                  onMouseOver={e => { e.target.style.opacity = 1; e.target.style.color = 'var(--danger)'; }}
                  onMouseOut={e => { e.target.style.opacity = 0; e.target.style.color = 'var(--text3)'; }}>×</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* User */}
      <div style={{ padding: '12px 14px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg, var(--primary), #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: 'Syne', fontWeight: 800, fontSize: 13, flexShrink: 0 }}>
          {user?.username?.[0]?.toUpperCase() || 'U'}
        </div>
        {!collapsed && <>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.username}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
          </div>
          <button onClick={onLogout} style={{ background: 'none', color: 'var(--text3)', fontSize: 16, padding: '4px 6px', borderRadius: 6, transition: 'color 0.15s' }}
            onMouseOver={e => e.target.style.color = 'var(--danger)'}
            onMouseOut={e => e.target.style.color = 'var(--text3)'}>⏻</button>
        </>}
      </div>
    </div>
  );
}
