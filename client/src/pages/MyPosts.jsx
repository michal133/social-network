import { useEffect, useState } from 'react';
import api from '../api/client';
import PostCard from '../components/PostCard';
import { useAuth } from '../context/AuthContext';
import { canDeletePost, canEditPost } from '../utils/postPermissions';

export default function MyPosts() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => {
    api
      .get('/posts', { params: { mine: 'true' } })
      .then((res) => setPosts(res.data))
      .catch((e) => setError(e.message));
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
      setMsg('');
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

  return (
    <div className="container">
      <h1>הפוסטים שלי</h1>
      {error && <p className="error-msg">{error}</p>}
      {msg && <p className="success-msg">{msg}</p>}
      {posts.map((p) => (
        <PostCard
          key={p._id}
          post={p}
          canEdit={canEditPost(p, user)}
          canDelete={canDeletePost(p, user)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}
