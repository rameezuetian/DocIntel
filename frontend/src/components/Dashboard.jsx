import { useState, useEffect } from 'react';
import { stats } from '../api';

const StatCard = ({ icon, label, value, color, glow }) => (
  <div className="fade-in" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '24px 22px', position: 'relative', overflow: 'hidden', transition: 'transform 0.2s, border-color 0.2s' }}
    onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = color; }}
    onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'var(--border)'; }}>
    <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: `radial-gradient(circle, ${glow} 0%, transparent 70%)` }} />
    <div style={{ fontSize: 28, marginBottom: 12 }}>{icon}</div>
    <div style={{ fontSize: 32, fontFamily: 'Syne', fontWeight: 800, color: color, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 6 }}>{label}</div>
  </div>
);

export default function Dashboard({ user }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    stats.get().then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const items = data ? [
    { icon: '📄', label: 'Total Documents', value: data.total_documents, color: 'var(--primary)', glow: 'var(--primary-glow)' },
    { icon: '✅', label: 'Ready Documents', value: data.ready_documents, color: 'var(--accent)', glow: 'var(--accent-glow)' },
    { icon: '💬', label: 'Chat Sessions', value: data.total_sessions, color: '#a78bfa', glow: 'rgba(167,139,250,0.2)' },
    { icon: '🔍', label: 'Total Queries', value: data.total_queries, color: 'var(--warning)', glow: 'rgba(255,179,71,0.2)' },
  ] : [];

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100, margin: '0 auto' }}>
      {/* Hero */}
      <div style={{ marginBottom: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px var(--primary-glow)' }}>
            <span style={{ fontSize: 22 }}>👋</span>
          </div>
          <div>
            <h1 style={{ fontFamily: 'Syne', fontSize: 26, fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' }}>
              Welcome back, <span style={{ background: 'linear-gradient(135deg, var(--primary-light), var(--accent))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{user?.username}</span>
            </h1>
            <p style={{ color: 'var(--text2)', fontSize: 14 }}>Here's your document intelligence overview</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {[1,2,3,4].map(i => (
            <div key={i} style={{ background: 'var(--surface)', borderRadius: 16, padding: 24, height: 130, background: 'linear-gradient(90deg, var(--surface) 25%, var(--surface2) 50%, var(--surface) 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
          ))}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 36 }}>
          {items.map((item, i) => <StatCard key={i} {...item} />)}
        </div>
      )}

      {/* Features */}
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 700, color: 'var(--text)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 3, height: 18, background: 'var(--primary)', borderRadius: 2, display: 'inline-block' }} />
          Platform Features
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {[
            { icon: '🔍', title: 'Semantic Search', desc: 'Query your documents with natural language. Get precise answers with page-level citations using RAG pipeline.', color: 'var(--primary)' },
            { icon: '📚', title: 'Multi-Doc Q&A', desc: 'Analyze multiple documents simultaneously. Cross-reference information across your entire library.', color: 'var(--accent)' },
            { icon: '✂️', title: 'Smart Summarization', desc: 'Get concise summaries of long documents with key insights extracted automatically.', color: '#a78bfa' },
            { icon: '🔒', title: 'Secure & Private', desc: 'JWT authentication with role-based access. Your documents are private and encrypted.', color: 'var(--warning)' },
            { icon: '⚡', title: 'Async Processing', desc: 'Documents are processed asynchronously. Upload and continue working while indexing happens in background.', color: 'var(--danger)' },
            { icon: '📊', title: 'Usage Analytics', desc: 'Track your queries, sessions, and document processing stats with detailed usage dashboard.', color: '#38bdf8' },
          ].map((f, i) => (
            <div key={i} className="fade-in" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '20px', display: 'flex', gap: 14, alignItems: 'flex-start', transition: 'border-color 0.2s, transform 0.2s', cursor: 'default' }}
              onMouseOver={e => { e.currentTarget.style.borderColor = f.color; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
              <div style={{ fontSize: 24, lineHeight: 1 }}>{f.icon}</div>
              <div>
                <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14, color: f.color, marginBottom: 4 }}>{f.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.5 }}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Getting Started */}
      <div style={{ marginTop: 32, background: 'linear-gradient(135deg, rgba(108,99,255,0.08), rgba(0,212,170,0.06))', border: '1px solid rgba(108,99,255,0.2)', borderRadius: 16, padding: '24px 28px' }}>
        <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: '#fff', marginBottom: 14 }}>🚀 Quick Start Guide</h3>
        <div style={{ display: 'flex', gap: 0, flexWrap: 'wrap' }}>
          {[
            { step: '01', text: 'Upload PDF documents from the Documents tab' },
            { step: '02', text: 'Create a new chat session' },
            { step: '03', text: 'Attach your documents to the session' },
            { step: '04', text: 'Ask questions and get AI-powered answers with citations' },
          ].map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px 8px 0', minWidth: 260 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--primary)', color: '#fff', fontFamily: 'Syne', fontWeight: 800, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{s.step}</div>
              <span style={{ fontSize: 13, color: 'var(--text2)' }}>{s.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
