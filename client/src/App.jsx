import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Lineups from './pages/Lineups';
import LineupForm from './pages/LineupForm';
import Matches from './pages/Matches';
import MatchForm from './pages/MatchForm';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';

const protect = (el) => <ProtectedRoute>{el}</ProtectedRoute>;

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Lineups />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/lineups/new" element={protect(<LineupForm />)} />
          <Route path="/lineups/:id/edit" element={protect(<LineupForm />)} />
          <Route path="/matches" element={protect(<Matches />)} />
          <Route path="/matches/new" element={protect(<MatchForm />)} />
          <Route path="/matches/:id/edit" element={protect(<MatchForm />)} />
          <Route path="/dashboard" element={protect(<Dashboard />)} />
          <Route path="*" element={<p className="center">Page not found</p>} />
        </Routes>
      </main>
    </>
  );
}