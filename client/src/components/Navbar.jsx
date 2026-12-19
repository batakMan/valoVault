import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">VALO<span>VAULT</span></Link>
      <div className="links">
        <Link to="/">Lineups</Link>
        {user ? (
          <>
            <Link to="/matches">My Matches</Link>
            <Link to="/dashboard">Dashboard</Link>
            <span className="muted">Hi, {user.username}</span>
            <button className="btn small" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}