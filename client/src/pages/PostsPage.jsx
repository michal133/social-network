import { useEffect, useState } from 'react';
import api from '../api/client';
import PostCard from '../components/PostCard';
import { useAuth } from '../context/AuthContext';
import { canDeletePost, canEditPost } from '../utils/postPermissions';

export default function PostsPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [groupPosts, setGroupPosts] = useState([]);
  const [myGroups, setMyGroups] = useState([]);
  const [allGroups, setAllGroups] = useState([]);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    title: '',
    content: '',
    tags: '',
    audience: 'friends',
    group: '',
  });
  const [search, setSearch] = useState({
    title: '',
    tag: '',
    fromDate: '',
    toDate: '',
    groupId: '',
    authorName: '',
  });

  const load = () => {
    Promise.all([
      api.get('/posts'),
      api.get('/posts/groups'),
    ])
      .then(([all, groups]) => {
        setPosts(all.data);
        setGroupPosts(groups.data);
      })
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
    api.get('/groups/mine').then((res) => setMyGroups(res.data)).catch(() => {});
    api.get('/groups').then((res) => setAllGroups(res.data)).catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');

    if (form.audience === 'group' && !form.group) {
      setError('יש לבחור קבוצה');
      return;
    }

    try {
      await api.post('/posts', {
        title: form.title,
        content: form.content,
        tags: form.tags,
        visibility: form.audience,
        group: form.audience === 'group' ? form.group : undefined,
      });
      setForm({ title: '', content: '', tags: '', audience: 'friends', group: '' });
      setMsg('פוסט נוצר');
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.get('/posts/search', { params: search });
      setPosts(res.data);
      setGroupPosts(res.data.filter((p) => p.group));
    } catch (e) {
      setError(e.message);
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

  const renderPost = (p) => (
    <PostCard
      key={p._id}
      post={p}
      canEdit={canEditPost(p, user)}
      canDelete={canDeletePost(p, user)}
      onSave={handleSave}
      onDelete={handleDelete}
    />
  );

  const personalPosts = posts.filter((p) => !p.group);

  return (
    <div className="container">
      <h1>ניהול פוסטים</h1>
      {error && <p className="error-msg">{error}</p>}
      {msg && <p className="success-msg">{msg}</p>}

      <section className="card">
        <h2>יצירת פוסט</h2>
        <form onSubmit={handleCreate}>
          <input placeholder="כותרת" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <textarea placeholder="תוכן" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required rows={3} />

          <label>מי יראה את הפוסט?</label>
          <select
            value={form.audience}
            onChange={(e) => setForm({ ...form, audience: e.target.value, group: '' })}
          >
            <option value="friends">החברים שלי בלבד</option>
            <option value="group">קבוצה שאני חבר/ה בה</option>
          </select>

          {form.audience === 'group' && (
            <>
              <label>בחרי קבוצה</label>
              {myGroups.length === 0 ? (
                <p className="error-msg" style={{ marginBottom: '0.75rem' }}>
                  אין קבוצות מאושרות. הצטרפי לקבוצה בדף &quot;קבוצות&quot; וחכי לאישור מנהל.
                </p>
              ) : (
                <select
                  value={form.group}
                  onChange={(e) => setForm({ ...form, group: e.target.value })}
                  required
                >
                  <option value="">— בחרי קבוצה —</option>
                  {myGroups.map((g) => (
                    <option key={g._id} value={g._id}>{g.name}</option>
                  ))}
                </select>
              )}
            </>
          )}

          <input placeholder="תגיות, מופרדות בפסיק" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          <button type="submit" className="btn btn-primary" disabled={form.audience === 'group' && myGroups.length === 0}>
            פרסם
          </button>
        </form>
      </section>

      <section className="card">
        <h2>חיפוש פוסטים מתקדם</h2>
        <form onSubmit={handleSearch}>
          <div className="form-row">
            <input placeholder="כותרת" value={search.title} onChange={(e) => setSearch({ ...search, title: e.target.value })} />
            <input placeholder="תגית" value={search.tag} onChange={(e) => setSearch({ ...search, tag: e.target.value })} />
            <input type="date" value={search.fromDate} onChange={(e) => setSearch({ ...search, fromDate: e.target.value })} />
            <input type="date" value={search.toDate} onChange={(e) => setSearch({ ...search, toDate: e.target.value })} />
            <select value={search.groupId} onChange={(e) => setSearch({ ...search, groupId: e.target.value })}>
              <option value="">כל הקבוצות</option>
              {allGroups.map((g) => (
                <option key={g._id} value={g._id}>{g.name}</option>
              ))}
            </select>
            <input placeholder="שם מחבר" value={search.authorName} onChange={(e) => setSearch({ ...search, authorName: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary">חפש</button>
          <button type="button" className="btn btn-secondary" style={{ marginRight: '0.5rem' }} onClick={load}>
            הצג הכל
          </button>
        </form>
      </section>

      <h2>פוסטים מקבוצות</h2>
      {groupPosts.length === 0 ? (
        <p className="card">אין פוסטים מקבוצות שאת חבר/ה בהן</p>
      ) : (
        groupPosts.map(renderPost)
      )}

      <h2 style={{ marginTop: '1.5rem' }}>פוסטים אישיים וכלליים</h2>
      {personalPosts.length === 0 ? (
        <p className="card">אין פוסטים אישיים</p>
      ) : (
        personalPosts.map(renderPost)
      )}
    </div>
  );
}
