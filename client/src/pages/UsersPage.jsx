import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function UsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState({ username: '', displayName: '', topic: '' });

  const load = () => {
    api.get('/users').then((res) => setUsers(res.data)).catch((e) => setError(e.message));
  };

  useEffect(load, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      const res = await api.get('/users/search', { params: search });
      setUsers(res.data);
    } catch (e) {
      setError(e.message);
    }
  };

  const addFriend = async (friendId) => {
    setError('');
    setMsg('');
    try {
      await api.post(`/users/friends/${friendId}`);
      setMsg('חבר נוסף');
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="container">
      <h1>משתמשים</h1>
      {error && <p className="error-msg">{error}</p>}
      {msg && <p className="success-msg">{msg}</p>}

      <section className="card">
        <h2>חיפוש משתמשים</h2>
        <form onSubmit={handleSearch}>
          <div className="form-row">
            <input placeholder="שם משתמש" value={search.username} onChange={(e) => setSearch({ ...search, username: e.target.value })} />
            <input placeholder="שם תצוגה" value={search.displayName} onChange={(e) => setSearch({ ...search, displayName: e.target.value })} />
            <input placeholder="מילה בביוגרפיה" value={search.topic} onChange={(e) => setSearch({ ...search, topic: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary">חפש</button>
          <button type="button" className="btn btn-secondary" style={{ marginRight: '0.5rem' }} onClick={load}>הצג הכל</button>
        </form>
      </section>

      <h2>רשימת משתמשים</h2>
      {users.map((u) => (
        <article key={u._id} className="card">
          <h3>{u.displayName}</h3>
          <p>@{u.username}</p>
          {u.bio && <p>{u.bio}</p>}
          {u._id !== user._id && (
            <button type="button" className="btn btn-primary" onClick={() => addFriend(u._id)}>
              הוסף חבר
            </button>
          )}
        </article>
      ))}
    </div>
  );
}
