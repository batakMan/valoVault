import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getError } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { MAPS, AGENTS, SIDES, SITES } from '../constants';

export default function Lineups() {
  const { user } = useAuth();
  const [lineups, setLineups] = useState([]);
  const [filters, setFilters] = useState({ map: '', agent: '', side: '', site: '' });
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setFavorites(user ? user.favorites.map(String) : []);
  }, [user]);

  useEffect(() => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    setLoading(true);
    api.get('/lineups', { params })
      .then((res) => { setLineups(res.data.data); setError(''); })
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, [filters]);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const toggleFavorite = async (id) => {
    try {
      const res = await api.post(`/lineups/${id}/favorite`);
      setFavorites(res.data.favorites.map(String));
    } catch (err) {
      setError(getError(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this lineup?')) return;
    try {
      await api.delete(`/lineups/${id}`);
      setLineups(lineups.filter((l) => l._id !== id));
    } catch (err) {
      setError(getError(err));
    }
  };

  const visible = onlyFavs ? lineups.filter((l) => favorites.includes(l._id)) : lineups;

  const select = (name, options, label) => (
    <select name={name} value={filters[name]} onChange={handleFilter}>
      <option value="">{label}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  return (
    <div>
      <div className="row between">
        <h2>Lineup Vault</h2>
        {user && <Link className="btn" to="/lineups/new">+ Add Lineup</Link>}
      </div>

      <div className="filters">
        {select('map', MAPS, 'All maps')}
        {select('agent', AGENTS, 'All agents')}
        {select('side', SIDES, 'Both sides')}
        {select('site', SITES, 'All sites')}
        {user && (
          <label className="check">
            <input type="checkbox" checked={onlyFavs} onChange={(e) => setOnlyFavs(e.target.checked)} />
            Favorites only
          </label>
        )}
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="center">Loading lineups...</p>}
      {!loading && visible.length === 0 && <p className="center muted">No lineups found.</p>}

      <div className="grid">
        {visible.map((l) => {
          const isOwner = user && l.createdBy && l.createdBy._id === user.id;
          const isFav = favorites.includes(l._id);
          return (
            <div className="card" key={l._id}>
              <h3>{l.title}</h3>
              <p>
                <span className="tag">{l.agent}</span>
                <span className="tag">{l.map}</span>
                <span className="tag">{l.side}</span>
                <span className="tag">Site {l.site}</span>
              </p>
              <p><b>Ability:</b> {l.ability}</p>
              {l.description && <p className="muted">{l.description}</p>}
              {l.mediaUrl && (
                <p><a href={l.mediaUrl} target="_blank" rel="noreferrer">▶ Watch / view lineup</a></p>
              )}
              <p className="muted small">by {l.createdBy?.username || 'unknown'}</p>
              <div className="row">
                {user && (
                  <button className="btn small" onClick={() => toggleFavorite(l._id)}>
                    {isFav ? '★ Favorited' : '☆ Favorite'}
                  </button>
                )}
                {isOwner && (
                  <>
                    <Link className="btn small" to={`/lineups/${l._id}/edit`}>Edit</Link>
                    <button className="btn small danger" onClick={() => handleDelete(l._id)}>Delete</button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}