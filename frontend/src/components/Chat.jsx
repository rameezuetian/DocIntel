import { useState, useEffect, useRef } from 'react';
import { sessions, documents } from '../api';

const Citation = ({ c, i }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'rgba(108,99,255,0.15)', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 6, padding: '2px 8px', fontSize: 11, color: 'var(--primary-light)', cursor: 'default', margin: '0 2px' }}
    title={`${c.document} — Page ${c.page}`}>
    [{i + 1}] p.{c.page}
  </span>
);

const Msg = ({ msg }) => {
  const isUser = msg.role === 'user';
  return (
    <div className="fade-in" style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', marginBottom: 16 }}>
      {!isUser && (
        <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0, marginRight: 10, alignSelf: 'flex-end', boxShadow: '0 0 12px var(--primary-glow)' }}>🤖</div>
      )}
      <div style={{ maxWidth: '75%' }}>
        <div style={{ padding: '12px 16px', borderRadius: isUser ? '16px 16px 4px 16px' : '4px 16px 16px 16px', background: isUser ? 'linear-gradient(135deg, var(--primary), var(--primary-light))' : 'var(--surface)', border: isUser ? 'none' : '1px solid var(--border)', color: '#fff', fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap', boxShadow: isUser ? '0 4px 16px var(--primary-glow)' : 'none' }}>
          {msg.content}
        </div>
        {msg.citations?.length > 0 && (
          <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4, alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: 'var(--text3)' }}>Sources:</span>
            {msg.citations.map((c, i) => <Citation key={i} c={c} i={i} />)}
          </div>
        )}
        <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 4, textAlign: isUser ? 'right' : 'left' }}>
          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
      {isUser && (
        <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg, #a78bfa, var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0, marginLeft: 10, alignSelf: 'flex-end' }}>👤</div>
      )}
    </div>
  );
};

export default function Chat({ activeSession, setActiveSession, onSessionsChange, allDocs }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [sessionDocs, setSessionDocs] = useState([]);
  const [showDocPicker, setShowDocPicker] = useState(false);
  const [loadingSession, setLoadingSession] = useState(false);
  const bottomRef = useRef();
  const inputRef = useRef();

  useEffect(() => {
    if (!activeSession) { setMessages([]); setSessionDocs([]); return; }
    setLoadingSession(true);
    sessions.get(activeSession.id).then(r => {
      setMessages(r.data.messages || []);
      setSessionDocs(r.data.document_ids || []);
    }).finally(() => setLoadingSession(false));
  }, [activeSession?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const send = async () => {
    if (!input.trim() || sending || !activeSession) return;
    const q = input.trim();
    setInput('');
    const tempMsg = { id: Date.now(), role: 'user', content: q, created_at: new Date().toISOString(), citations: [] };
    setMessages(p => [...p, tempMsg]);
    setSending(true);
    try {
      const { data } = await sessions.query(activeSession.id, q);
      setMessages(p => [...p, data]);
      onSessionsChange?.();
    } catch (e) {
      setMessages(p => [...p, { id: Date.now(), role: 'assistant', content: '⚠️ Error: ' + (e.response?.data?.error || 'Something went wrong'), created_at: new Date().toISOString(), citations: [] }]);
    } finally { setSending(false); }
  };

  const toggleDoc = async docId => {
    const newDocs = sessionDocs.includes(docId) ? sessionDocs.filter(d => d !== docId) : [...sessionDocs, docId];
    setSessionDocs(newDocs);
    // Update session via re-create approach - just track locally for now
  };

  if (!activeSession) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, padding: 40 }}>
        <div style={{ width: 72, height: 72, borderRadius: 20, background: 'linear-gradient(135deg, var(--primary-glow), var(--accent-glow))', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>💬</div>
        <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18, color: 'var(--text2)' }}>No session selected</div>
        <p style={{ color: 'var(--text3)', fontSize: 13, textAlign: 'center', maxWidth: 280 }}>Create a new session from the sidebar or select an existing one to start querying your documents.</p>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12, background: 'var(--bg2)', flexShrink: 0 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: '#fff' }}>{activeSession.title}</div>
          <div style={{ fontSize: 12, color: 'var(--text3)' }}>{sessionDocs.length} document{sessionDocs.length !== 1 ? 's' : ''} attached</div>
        </div>
        <div style={{ position: 'relative' }}>
          <button onClick={() => setShowDocPicker(!showDocPicker)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', background: 'var(--surface)', border: '1px solid var(--border2)', borderRadius: 9, color: 'var(--text2)', fontSize: 12, fontWeight: 600, transition: 'all 0.15s' }}
            onMouseOver={e => e.currentTarget.style.borderColor = 'var(--primary)'}
            onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border2)'}>
            📎 Attach Docs {sessionDocs.length > 0 && <span style={{ background: 'var(--primary)', color: '#fff', borderRadius: 10, padding: '1px 6px', fontSize: 10 }}>{sessionDocs.length}</span>}
          </button>
          {showDocPicker && (
            <div style={{ position: 'absolute', top: '110%', right: 0, width: 300, background: 'var(--surface2)', border: '1px solid var(--border2)', borderRadius: 12, padding: 12, zIndex: 100, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
              <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 12, color: 'var(--text2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Select Documents</div>
              {allDocs.filter(d => d.status === 'ready').length === 0 ? (
                <div style={{ color: 'var(--text3)', fontSize: 12, textAlign: 'center', padding: '12px 0' }}>No ready documents. Upload PDFs first.</div>
              ) : allDocs.filter(d => d.status === 'ready').map(doc => (
                <label key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 6px', borderRadius: 8, cursor: 'pointer', transition: 'background 0.15s' }}
                  onMouseOver={e => e.currentTarget.style.background = 'var(--surface)'}
                  onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                  <input type="checkbox" checked={sessionDocs.includes(doc.id)} onChange={() => toggleDoc(doc.id)} style={{ accentColor: 'var(--primary)', width: 15, height: 15 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.title}</div>
                    <div style={{ fontSize: 10, color: 'var(--text3)' }}>{doc.page_count} pages</div>
                  </div>
                </label>
              ))}
              <button onClick={() => setShowDocPicker(false)} style={{ width: '100%', marginTop: 8, padding: '8px', background: 'var(--primary)', color: '#fff', borderRadius: 8, fontFamily: 'Syne', fontWeight: 600, fontSize: 12 }}>Done</button>
            </div>
          )}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column' }}>
        {loadingSession ? (
          <div style={{ textAlign: 'center', color: 'var(--text2)', paddingTop: 60 }}>
            <div className="spin" style={{ fontSize: 24, display: 'inline-block', marginBottom: 12 }}>⟳</div>
            <div>Loading session...</div>
          </div>
        ) : messages.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <div style={{ fontSize: 40 }}>🔍</div>
            <div style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--text2)', fontSize: 16 }}>Ready to query</div>
            <p style={{ color: 'var(--text3)', fontSize: 13, textAlign: 'center', maxWidth: 340 }}>Attach documents using the button above, then ask any question about their content.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 8 }}>
              {['Summarize this document', 'What are the key findings?', 'List the main topics covered'].map(s => (
                <button key={s} onClick={() => { setInput(s); inputRef.current?.focus(); }} style={{ padding: '8px 14px', background: 'var(--surface)', border: '1px solid var(--border2)', borderRadius: 20, color: 'var(--text2)', fontSize: 12, transition: 'all 0.15s' }}
                  onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.color = '#fff'; }}
                  onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border2)'; e.currentTarget.style.color = 'var(--text2)'; }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map(msg => <Msg key={msg.id} msg={msg} />)}
            {sending && (
              <div className="fade-in" style={{ display: 'flex', alignItems: 'flex-end', gap: 10, marginBottom: 16 }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, boxShadow: '0 0 12px var(--primary-glow)' }}>🤖</div>
                <div style={{ padding: '12px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '4px 16px 16px 16px', display: 'flex', gap: 5, alignItems: 'center' }}>
                  {[0, 0.2, 0.4].map((d, i) => <div key={i} className="pulse" style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--primary)', animationDelay: `${d}s` }} />)}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', background: 'var(--bg2)', flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', background: 'var(--surface)', border: '1px solid var(--border2)', borderRadius: 14, padding: '10px 12px', transition: 'border-color 0.2s' }}
          onFocusCapture={e => e.currentTarget.style.borderColor = 'var(--primary)'}
          onBlurCapture={e => e.currentTarget.style.borderColor = 'var(--border2)'}>
          <textarea ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Ask anything about your documents... (Enter to send, Shift+Enter for new line)"
            rows={1}
            style={{ flex: 1, background: 'none', border: 'none', color: 'var(--text)', fontSize: 14, resize: 'none', lineHeight: 1.5, maxHeight: 120, overflowY: 'auto' }}
            onInput={e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'; }}
          />
          <button onClick={send} disabled={!input.trim() || sending || !activeSession} style={{ width: 36, height: 36, borderRadius: 10, background: input.trim() && !sending ? 'linear-gradient(135deg, var(--primary), var(--primary-light))' : 'var(--surface2)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, transition: 'all 0.2s', boxShadow: input.trim() && !sending ? '0 2px 10px var(--primary-glow)' : 'none', flexShrink: 0 }}>
            {sending ? <span className="spin" style={{ fontSize: 14 }}>⟳</span> : '↑'}
          </button>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text3)', textAlign: 'center', marginTop: 8 }}>AI responses are based on your uploaded documents via RAG pipeline</div>
      </div>
    </div>
  );
}
