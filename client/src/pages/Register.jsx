import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({
    username: '',
    password: '',
    displayName: '',
    email: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, user } = useAuth();
  const navigate = useNavigate();

  if (user) {
    navigate('/');
    return null;
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('סיסמה לפחות 6 תווים');
      return;
    }
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1>הרשמה</h1>
        {error && <p className="error-msg">{error}</p>}
        <form onSubmit={handleSubmit}>
          <label>שם משתמש</label>
          <input name="username" value={form.username} onChange={handleChange} required minLength={3} />
          <label>שם תצוגה</label>
          <input name="displayName" value={form.displayName} onChange={handleChange} required />
          <label>אימייל</label>
          <input name="email" type="email" value={form.email} onChange={handleChange} required />
          <label>סיסמה</label>
          <input name="password" type="password" value={form.password} onChange={handleChange} required minLength={6} />
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'נרשם...' : 'הירשם'}
          </button>
        </form>
        <p style={{ marginTop: '1rem' }}>
          יש חשבון? <Link to="/login">התחברות</Link>
        </p>
      </div>
    </div>
  );
}
