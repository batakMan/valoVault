import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api, { getError } from '../api/axios';

const toChart = (rows) => rows.map((r) => ({ name: r._id, Games: r.games, Wins: r.wins }));

function Chart({ title, data }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={toChart(data)}>
          <XAxis dataKey="name" stroke="#aaa" />
          <YAxis allowDecimals={false} stroke="#aaa" />
          <Tooltip contentStyle={{ background: '#1f2933', border: 'none' }} />
          <Legend />
          <Bar dataKey="Games" fill="#8a8f98" />
          <Bar dataKey="Wins" fill="#ff4655" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/matches/stats')
      .then((res) => setStats(res.data.data))
      .catch((err) => setError(getError(err)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p className="center">Loading...</p>;
  if (stats.total === 0) {
    return (
      <p className="center muted">
        No matches yet. <Link to="/matches/new">Log your first match</Link> to see stats.
      </p>
    );
  }

  const cards = [
    ['Matches', stats.total],
    ['Win rate', `${stats.winRate}%`],
    ['K/D', stats.kd],
    ['Avg ACS', stats.avgAcs],
    ['Avg HS%', `${stats.avgHeadshot}%`],
  ];

  return (
    <div>
      <h2>Dashboard</h2>
      <div className="stat-grid">
        {cards.map(([label, value]) => (
          <div className="card stat" key={label}>
            <div className="stat-value">{value}</div>
            <div className="muted">{label}</div>
          </div>
        ))}
      </div>
      <div className="grid">
        <Chart title="By agent" data={stats.byAgent} />
        <Chart title="By map" data={stats.byMap} />
      </div>
    </div>
  );
}