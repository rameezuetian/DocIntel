import { useState, useEffect, useRef } from 'react';
import { documents } from '../api';

const StatusBadge = ({ status }) => {
  const map = { ready: ['var(--accent)', 'rgba(0,212,170,0.15)', '✓ Ready'], processing: ['var(--warning)', 'rgba(255,179,71,0.15)', '⏳ Processing'], failed: ['var(--danger)', 'rgba(255,91,127,0.15)', '✗ Failed'] };
  const [color, bg, label] = map[status] || map.failed;
  return <span style={{ fontSize: 11, fontWeight: 700, color, background: bg, padding: '3px 9px', borderRadius: 20 }}>{label}</span>;
};

export default function Documents({ onDocumentsChange }) {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [search, setSearch] = useState('');
  const fileRef = useRef();

  const load = () => {
    documents.list().then(r => { setDocs(r.data); onDocumentsChange?.(r.data); }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const upload = async file => {
    if (!file || !file.name.endsWith('.pdf')) { alert('Only PDF files are supported'); return; }
    setUploading(true); setUploadProgress(0);
    const interval = setInterval(() => setUploadProgress(p => Math.min(p + 10, 85)), 200);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', file.name.replace('.pdf', ''));
      await documents.upload(fd);
      clearInterval(interval); setUploadProgress(100);
      setTimeout(() => { setUploading(false); setUploadProgress(0); load(); }, 600);
    } catch (e) {
      clearInterval(interval); setUploading(false); setUploadProgress(0);
      alert(e.response?.data?.error || 'Upload failed');
    }
  };

  const del = async id => {
    if (!confirm('Delete this document?')) return;
    await documents.delete(id);
    load();
  };

  const fmt = bytes => {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024*1024) return `${(bytes/1024).toFixed(1)}KB`;
    return `${(bytes/(1024*1024)).toFixed(1)}MB`;
  };

  const filtered = docs.filter(d => d.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Syne', fontSize: 24, fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' }}>Documents</h1>
          <p style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>{docs.length} document{docs.length !== 1 ? 's' : ''} in your library</p>
        </div>
        <button onClick={() => fileRef.current.click()} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: 'linear-gradient(135deg, var(--primary), var(--primary-light))', color: '#fff', borderRadius: 10, fontFamily: 'Syne', fontWeight: 700, fontSize: 13, boxShadow: '0 4px 16px var(--primary-glow)', transition: 'transform 0.15s' }}
          onMouseOver={e => e.currentTarget.style.transform = 'translateY(-1px)'}
          onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
          <span>＋</span> Upload PDF
        </button>
        <input ref={fileRef} type="file" accept=".pdf" style={{ display: 'none' }} onChange={e => upload(e.target.files[0])} />
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => { e.preventDefault(); setDragOver(false); upload(e.dataTransfer.files[0]); }}
        onClick={() => !uploading && fileRef.current.click()}
        style={{ border: `2px dashed ${dragOver ? 'var(--primary)' : 'var(--border2)'}`, borderRadius: 14, padding: '32px', textAlign: 'center', marginBottom: 24, cursor: 'pointer', transition: 'all 0.2s', background: dragOver ? 'var(--primary-glow)' : 'transparent' }}>
        {uploading ? (
          <div>
            <div style={{ fontSize: 28, marginBottom: 8 }}>📤</div>
            <div style={{ fontFamily: 'Syne', fontWeight: 600, color: '#fff', marginBottom: 12 }}>Uploading & Processing...</div>
            <div style={{ background: 'var(--surface)', borderRadius: 999, height: 6, maxWidth: 300, margin: '0 auto', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${uploadProgress}%`, background: 'linear-gradient(90deg, var(--primary), var(--accent))', borderRadius: 999, transition: 'width 0.3s' }} />
            </div>
            <div style={{ color: 'var(--text2)', fontSize: 12, marginTop: 8 }}>{uploadProgress}%</div>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📁</div>
            <div style={{ fontFamily: 'Syne', fontWeight: 600, color: dragOver ? '#fff' : 'var(--text2)', marginBottom: 4 }}>Drop PDF here or click to browse</div>
            <div style={{ fontSize: 12, color: 'var(--text3)' }}>Supports PDF files up to 50MB</div>
          </div>
        )}
      </div>

      {/* Search */}
      {docs.length > 0 && (
        <div style={{ position: 'relative', marginBottom: 18 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', fontSize: 15 }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search documents..." style={{ width: '100%', padding: '10px 14px 10px 38px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text)', fontSize: 14 }} />
        </div>
      )}

      {/* List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text2)' }}>
          <div className="spin" style={{ fontSize: 24, display: 'inline-block', marginBottom: 12 }}>⟳</div>
          <div>Loading documents...</div>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
          <div style={{ fontFamily: 'Syne', fontWeight: 600, color: 'var(--text2)', marginBottom: 6 }}>{docs.length === 0 ? 'No documents yet' : 'No matches'}</div>
          <div style={{ fontSize: 13, color: 'var(--text3)' }}>{docs.length === 0 ? 'Upload your first PDF to get started' : 'Try a different search'}</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(doc => (
            <div key={doc.id} className="fade-in" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16, transition: 'border-color 0.2s' }}
              onMouseOver={e => e.currentTarget.style.borderColor = 'var(--border2)'}
              onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, rgba(108,99,255,0.2), rgba(108,99,255,0.05))', border: '1px solid rgba(108,99,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>📄</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 4 }}>{doc.title}</div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                  <StatusBadge status={doc.status} />
                  <span style={{ fontSize: 12, color: 'var(--text3)' }}>📏 {fmt(doc.file_size)}</span>
                  {doc.page_count > 0 && <span style={{ fontSize: 12, color: 'var(--text3)' }}>📖 {doc.page_count} pages</span>}
                  {doc.chunk_count > 0 && <span style={{ fontSize: 12, color: 'var(--text3)' }}>🧩 {doc.chunk_count} chunks</span>}
                  <span style={{ fontSize: 12, color: 'var(--text3)' }}>🕐 {new Date(doc.uploaded_at).toLocaleDateString()}</span>
                </div>
              </div>
              <button onClick={() => del(doc.id)} style={{ background: 'rgba(255,91,127,0.1)', border: '1px solid rgba(255,91,127,0.2)', color: 'var(--danger)', padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, transition: 'all 0.15s' }}
                onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,91,127,0.2)'; }}
                onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,91,127,0.1)'; }}>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
