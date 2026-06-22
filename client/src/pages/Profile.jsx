import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const [form, setForm] = useState({ displayName: '', email: '', bio: '', password: '' });
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        displayName: user.displayName || '',
        email: user.email || '',
        bio: user.bio || '',
        password: '',
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const body = { displayName: form.displayName, email: form.email, bio: form.bio };
      if (form.password) body.password = form.password;
      await api.put(`/users/${user._id}`, body);
      setMsg('הפרופיל עודכן');
    } catch (e) {
      setError(e.message);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('למחוק את החשבון לצמיתות?')) return;
    try {
      await api.delete(`/users/${user._id}`);
      localStorage.removeItem('token');
      window.location.href = '/login';
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="container">
      <h1>הפרופיל שלי</h1>
      <p style={{ color: 'var(--muted)' }}>רק אתה יכול לראות ולערוך את הפרטים הפרטיים שלך</p>
      {error && <p className="error-msg">{error}</p>}
      {msg && <p className="success-msg">{msg}</p>}
      <section className="card">
        <form onSubmit={handleSubmit}>
          <label>שם תצוגה</label>
          <input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} required />
          <label>אימייל (פרטי)</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <label>ביוגרפיה</label>
          <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} />
          <label>סיסמה חדשה (אופציונלי)</label>
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button type="submit" className="btn btn-primary">שמור שינויים</button>
        </form>
        <button type="button" className="btn btn-danger" style={{ marginTop: '1rem' }} onClick={handleDelete}>
          מחק חשבון
        </button>
      </section>
    </div>
  );
}
