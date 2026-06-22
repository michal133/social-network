import { useEffect, useState } from 'react';
import api from '../api/client';
import PostCard from '../components/PostCard';
import { useAuth } from '../context/AuthContext';
import { canDeletePost, canEditPost } from '../utils/postPermissions';

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    api
      .get('/posts/feed')
      .then((res) => setPosts(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSave = async (id, { title, content }) => {
    setError('');
    setMsg('');
    try {
      await api.put(`/posts/${id}`, { title, content });
      setMsg('הפוסט עודכן');
      load();
    } catch (e) {
      setError(e.message);
      throw e;
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('למחוק את הפוסט?')) return;
    setError('');
    setMsg('');
    try {
      await api.delete(`/posts/${id}`);
      setMsg('הפוסט נמחק');
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  if (loading) return <div className="container">טוען פיד...</div>;

  return (
    <div className="container">
      <h1>פיד</h1>
      <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>
        פוסטים מחברים ומקבוצות שאת חברה בהן
      </p>
      {error && <p className="error-msg">{error}</p>}
      {msg && <p className="success-msg">{msg}</p>}
      {posts.length === 0 ? (
        <p className="card">אין פוסטים בפיד כרגע</p>
      ) : (
        posts.map((p) => (
          <PostCard
            key={p._id}
            post={p}
            canEdit={canEditPost(p, user)}
            canDelete={canDeletePost(p, user)}
            onSave={handleSave}
            onDelete={handleDelete}
          />
        ))
      )}
    </div>
  );
}
