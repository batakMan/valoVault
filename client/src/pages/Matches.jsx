import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getError } from '../api/axios';
import { MAPS, AGENTS, RESULTS } from '../constants';

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [filters, setFilters] = useState({ map: '', agent: '', result: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    setLoading(true);
    api.get('/matches', { params })
      .then((res) => { setMatches(res.data.data); setError(''); })
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, [filters]);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this match?')) return;
    try {
      await api.delete(`/matches/${id}`);
      setMatches(matches.filter((m) => m._id !== id));
    } catch (err) {
      setError(getError(err));
    }
  };

  const select = (name, options, label) => (
    <select name={name} value={filters[name]} onChange={handleFilter}>
      <option value="">{label}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  return (
    <div>
      <div className="row between">
        <h2>My Matches</h2>
        <Link className="btn" to="/matches/new">+ Log Match</Link>
      </div>
      <div className="filters">
        {select('map', MAPS, 'All maps')}
        {select('agent', AGENTS, 'All agents')}
        {select('result', RESULTS, 'All results')}
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="center">Loading...</p>}
      {!loading && matches.length === 0 && <p className="center muted">No matches logged yet.</p>}

      {matches.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Date</th><th>Map</th><th>Agent</th><th>Mode</th><th>Result</th>
                <th>K/D/A</th><th>ACS</th><th>HS%</th><th></th></tr>
            </thead>
            <tbody>
              {matches.map((m) => (
                <tr key={m._id}>
                  <td>{new Date(m.playedAt).toLocaleDateString()}</td>
                  <td>{m.map}</td>
                  <td>{m.agent}</td>
                  <td>{m.mode}</td>
                  <td className={m.result === 'Win' ? 'win' : m.result === 'Loss' ? 'loss' : ''}>
                    {m.result} ({m.roundsWon}-{m.roundsLost})
                  </td>
                  <td>{m.kills}/{m.deaths}/{m.assists}</td>
                  <td>{m.acs}</td>
                  <td>{m.headshotPercent}</td>
                  <td className="row">
                    <Link className="btn small" to={`/matches/${m._id}/edit`}>Edit</Link>
                    <button className="btn small danger" onClick={() => handleDelete(m._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}