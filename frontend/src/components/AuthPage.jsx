import { useState } from 'react';
import { auth } from '../api';

export default function AuthPage({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const fn = mode === 'login' ? auth.login : auth.register;
      const { data } = await fn(form);
      localStorage.setItem('token', data.token);
      onAuth(data.user);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', position: 'relative', overflow: 'hidden' }}>
      {/* Background orbs */}
      <div style={{ position: 'absolute', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(108,99,255,0.12) 0%, transparent 70%)', top: '-100px', left: '-100px', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,212,170,0.08) 0%, transparent 70%)', bottom: '-80px', right: '-80px', pointerEvents: 'none' }} />

      <div className="slide-up" style={{ width: '100%', maxWidth: 420, padding: '0 24px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg, var(--primary), var(--accent))', marginBottom: 16, boxShadow: '0 0 30px var(--primary-glow)' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10,9 9,9 8,9"/>
            </svg>
          </div>
          <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, background: 'linear-gradient(135deg, #fff, var(--text2))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.5px' }}>DocIntel</h1>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>Document Intelligence Platform</p>
        </div>

        {/* Card */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: 32 }}>
          {/* Tabs */}
          <div style={{ display: 'flex', background: 'var(--bg2)', borderRadius: 12, padding: 4, marginBottom: 28 }}>
            {['login', 'register'].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(''); }} style={{ flex: 1, padding: '8px 0', borderRadius: 8, background: mode === m ? 'var(--primary)' : 'transparent', color: mode === m ? '#fff' : 'var(--text2)', fontFamily: 'Syne', fontWeight: 600, fontSize: 13, transition: 'all 0.2s', textTransform: 'capitalize' }}>
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <form onSubmit={handle}>
            {['username', ...(mode === 'register' ? ['email'] : []), 'password'].map(field => (
              <div key={field} style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>{field}</label>
                <input
                  type={field === 'password' ? 'password' : field === 'email' ? 'email' : 'text'}
                  value={form[field]}
                  onChange={e => setForm(p => ({ ...p, [field]: e.target.value }))}
                  placeholder={field === 'username' ? 'your_username' : field === 'email' ? 'you@example.com' : '••••••••'}
                  required
                  style={{ width: '100%', padding: '12px 14px', background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)', fontSize: 14, transition: 'border-color 0.2s' }}
                  onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border2)'}
                />
              </div>
            ))}

            {error && <div style={{ padding: '10px 14px', background: 'rgba(255,91,127,0.1)', border: '1px solid rgba(255,91,127,0.3)', borderRadius: 8, color: 'var(--danger)', fontSize: 13, marginBottom: 16 }}>{error}</div>}

            <button type="submit" disabled={loading} style={{ width: '100%', padding: '13px', background: loading ? 'var(--surface2)' : 'linear-gradient(135deg, var(--primary), var(--primary-light))', color: '#fff', borderRadius: 10, fontFamily: 'Syne', fontWeight: 700, fontSize: 14, transition: 'all 0.2s', boxShadow: loading ? 'none' : '0 4px 20px var(--primary-glow)', transform: loading ? 'none' : 'translateY(0)', marginTop: 4 }}
              onMouseOver={e => { if (!loading) e.target.style.transform = 'translateY(-1px)'; }}
              onMouseOut={e => e.target.style.transform = 'translateY(0)'}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
