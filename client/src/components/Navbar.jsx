import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">רשת חברתית</Link>
        <div className="navbar-links">
          <Link to="/feed">פיד</Link>
          <Link to="/my-posts">הפוסטים שלי</Link>
          <Link to="/posts">פוסטים</Link>
          <Link to="/groups">קבוצות</Link>
          <Link to="/users">משתמשים</Link>
          <Link to="/chat">צ&apos;אט</Link>
          <Link to="/stats">סטטיסטיקה</Link>
          <Link to="/profile">פרופיל</Link>
        </div>
        <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{user.displayName}</span>
        <button type="button" className="btn btn-secondary" onClick={handleLogout}>
          התנתק
        </button>
      </div>
    </nav>
  );
}
