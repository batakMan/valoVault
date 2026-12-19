import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { getError } from '../api/axios';
import { MAPS, AGENTS, SIDES, SITES } from '../constants';

const empty = {
  title: '', map: MAPS[0], agent: AGENTS[0], ability: '',
  side: 'Attack', site: 'A', description: '', mediaUrl: '',
};

export default function LineupForm() {
  const { id } = useParams(); // present only when editing
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get(`/lineups/${id}`)
      .then((res) => {
        const { title, map, agent, ability, side, site, description, mediaUrl } = res.data.data;
        setForm({ title, map, agent, ability, side, site, description, mediaUrl });
      })
      .catch((err) => setError(getError(err)));
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (id) await api.put(`/lineups/${id}`, form);
      else await api.post('/lineups', form);
      navigate('/');
    } catch (err) {
      setError(getError(err));
    } finally {
      setBusy(false);
    }
  };

  const select = (name, options) => (
    <select name={name} value={form[name]} onChange={handleChange}>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  return (
    <div className="card form-card">
      <h2>{id ? 'Edit lineup' : 'Add lineup'}</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <label>Title</label>
        <input name="title" value={form.title} onChange={handleChange} maxLength={100} required />
        <label>Map</label>{select('map', MAPS)}
        <label>Agent</label>{select('agent', AGENTS)}
        <label>Ability</label>
        <input name="ability" value={form.ability} onChange={handleChange} placeholder="e.g. Recon Bolt" required />
        <label>Side</label>{select('side', SIDES)}
        <label>Site</label>{select('site', SITES)}
        <label>Description (optional)</label>
        <textarea name="description" value={form.description} onChange={handleChange} maxLength={500} rows={3} />
        <label>Video / image link (optional)</label>
        <input name="mediaUrl" value={form.mediaUrl} onChange={handleChange} placeholder="https://..." />
        <button className="btn" disabled={busy}>{busy ? 'Saving...' : 'Save lineup'}</button>
      </form>
    </div>
  );
}