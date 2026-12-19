import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { getError } from '../api/axios';
import { MAPS, AGENTS, MODES, RESULTS } from '../constants';

const today = () => new Date().toISOString().slice(0, 10);

const empty = {
  map: MAPS[0], agent: AGENTS[0], mode: 'Competitive', result: 'Win',
  kills: 0, deaths: 0, assists: 0, roundsWon: 0, roundsLost: 0,
  acs: 0, headshotPercent: 0, notes: '', playedAt: today(),
};

const NUMBER_FIELDS = ['kills', 'deaths', 'assists', 'roundsWon', 'roundsLost', 'acs', 'headshotPercent'];

export default function MatchForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get(`/matches/${id}`)
      .then((res) => {
        const m = res.data.data;
        setForm({ ...empty, ...m, playedAt: m.playedAt.slice(0, 10) });
      })
      .catch((err) => setError(getError(err)));
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    // Inputs give strings, the API wants numbers
    const payload = { ...form };
    NUMBER_FIELDS.forEach((f) => { payload[f] = Number(payload[f]); });
    try {
      if (id) await api.put(`/matches/${id}`, payload);
      else await api.post('/matches', payload);
      navigate('/matches');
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

  const num = (name, label, max) => (
    <div>
      <label>{label}</label>
      <input name={name} type="number" min="0" max={max} value={form[name]} onChange={handleChange} required />
    </div>
  );

  return (
    <div className="card form-card">
      <h2>{id ? 'Edit match' : 'Log match'}</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <label>Date</label>
        <input name="playedAt" type="date" value={form.playedAt} onChange={handleChange} required />
        <label>Map</label>{select('map', MAPS)}
        <label>Agent</label>{select('agent', AGENTS)}
        <label>Mode</label>{select('mode', MODES)}
        <label>Result</label>{select('result', RESULTS)}
        <div className="two-col">
          {num('kills', 'Kills')}
          {num('deaths', 'Deaths')}
          {num('assists', 'Assists')}
          {num('acs', 'ACS')}
          {num('roundsWon', 'Rounds won')}
          {num('roundsLost', 'Rounds lost')}
          {num('headshotPercent', 'Headshot %', 100)}
        </div>
        <label>Notes (optional)</label>
        <textarea name="notes" value={form.notes} onChange={handleChange} maxLength={300} rows={2} />
        <button className="btn" disabled={busy}>{busy ? 'Saving...' : 'Save match'}</button>
      </form>
    </div>
  );
}