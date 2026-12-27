import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Viewer from './Viewer.jsx';
import './style.css';
const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const SAMPLE = '/studio-speaker.glb';
async function request(path, options) {
  const response = await fetch(`${API}/api${path}`, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}
function App() {
  const [url, setUrl] = useState(SAMPLE), [name, setName] = useState('Studio speaker'), [background, setBackground] = useState('#e8edf4'), [wireframe, setWireframe] = useState(false);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState(''), [saved, setSaved] = useState([]), [loading, setLoading] = useState(false);
  async function upload(e) {
    const file = e.target.files?.[0]; e.target.value = ''; if (!file) return;
    setMessage(''); setBusy(true);
    try { const body = new FormData(); body.append('model', file); const data = await request('/models', { method: 'POST', body }); setUrl(data.url); setName(data.name); setMessage('Model uploaded successfully.'); }
    catch (e) { setMessage(`Upload failed: ${e.message}`); } finally { setBusy(false); }
  }
  async function save() {
    setBusy(true); setMessage('');
    try { const data = await request('/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ background, wireframe, modelName: name, modelUrl: url }) }); setSaved(old => [data, ...old].slice(0, 50)); setMessage('Viewer settings saved.'); }
    catch (e) { setMessage(`Save failed: ${e.message}`); } finally { setBusy(false); }
  }
  async function fetchSaved() {
    setLoading(true); setMessage('');
    try { const data = await request('/settings'); setSaved(data); setMessage(data.length ? 'Saved configurations loaded.' : 'No saved configurations yet.'); }
    catch (e) { setMessage(`Load failed: ${e.message}`); } finally { setLoading(false); }
  }
  return <main className="app"><header><div className="brand"><span className="mark">F</span><div><strong>Forma</strong><small>3D product studio</small></div></div><span className="tag">MODEL VIEWER</span></header>
    <section className="intro"><div className="eyebrow">PRODUCT WORKSPACE</div><h1>Explore in 3D</h1><p>Inspect a product, customize the scene, and save your viewer settings.</p></section>
    <div className="workspace"><section className="stage"><div className="stage-head"><div><small>ACTIVE MODEL</small><h2>{name}</h2></div><button className="secondary" onClick={() => { setUrl(SAMPLE); setName('Studio speaker'); setMessage('Sample model selected.'); }}>Load sample</button></div>
      <Viewer url={url} background={background} wireframe={wireframe}/><div className="hint">Drag to rotate <span>·</span> Scroll to zoom <span>·</span> Right-drag to pan</div></section>
    <aside className="panel"><h2>Scene controls</h2><p className="muted">Customize your viewing environment.</p>
      <label className="field">Upload model <span className="muted">GLB or self-contained GLTF · max 20 MB</span><input type="file" accept=".glb,.gltf" disabled={busy} onChange={upload}/></label>
      <label className="field">Background color <div className="color"><input type="color" value={background} onChange={e => setBackground(e.target.value)}/><code>{background}</code></div></label>
      <label className="toggle"><span>Wireframe mode</span><input type="checkbox" checked={wireframe} onChange={e => setWireframe(e.target.checked)}/></label>
      <button className="primary" disabled={busy} onClick={save}>Save settings</button><button className="secondary full" disabled={loading} onClick={fetchSaved}>{loading ? 'Loading…' : 'Fetch saved settings'}</button>
      {message && <p className="message" role="status">{message}</p>}
      {saved.length > 0 && <div className="saved"><h3>Saved configurations</h3>{saved.map(s => <button key={s._id} className="saved-item" onClick={() => { setBackground(s.background); setWireframe(s.wireframe); if (s.modelUrl) { setUrl(s.modelUrl); setName(s.modelName || "Saved Model");
      } setMessage('Configuration applied.'); }}><span className="swatch" style={{background:s.background}}/><span>{new Date(s.timestamp).toLocaleString()}<small>{s.wireframe ? 'Wireframe' : 'Solid'}</small></span></button>)}</div>}
    </aside></div><footer>Forma · MERN + Three.js product viewer</footer></main>;
}
createRoot(document.getElementById('root')).render(<App/>);
