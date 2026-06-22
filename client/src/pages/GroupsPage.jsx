import { useEffect, useState } from 'react';
import api from '../api/client';
import PostCard from '../components/PostCard';
import { useAuth } from '../context/AuthContext';
import { getId } from '../utils/id';
import { getMembership, membershipLabel, canViewGroupPosts } from '../utils/groupMembership';
import { canDeletePost, canEditPost } from '../utils/postPermissions';

export default function GroupsPage() {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ name: '', description: '', topic: 'general', isPrivate: false });
  const [search, setSearch] = useState({ name: '', topic: '', isPrivate: '' });
  const [adminPending, setAdminPending] = useState([]);
  const [viewingGroup, setViewingGroup] = useState(null);
  const [groupPosts, setGroupPosts] = useState([]);

  const load = () => {
    api.get('/groups').then((res) => setGroups(res.data)).catch((e) => setError(e.message));
  };

  const loadAdminPending = () => {
    api
      .get('/groups/admin/pending')
      .then((res) => setAdminPending(res.data))
      .catch(() => setAdminPending([]));
  };

  useEffect(() => {
    load();
    loadAdminPending();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await api.post('/groups', form);
      setMsg('קבוצה נוצרה');
      setForm({ name: '', description: '', topic: 'general', isPrivate: false });
      load();
      loadAdminPending();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      const res = await api.get('/groups/search', { params: search });
      setGroups(res.data);
    } catch (e) {
      setError(e.message);
    }
  };

  const handleUpdate = async (g) => {
    const name = window.prompt('שם קבוצה', g.name);
    if (name === null) return;
    setError('');
    setMsg('');
    try {
      await api.put(`/groups/${g._id}`, { name });
      setMsg('הקבוצה עודכנה');
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('למחוק קבוצה?')) return;
    setError('');
    setMsg('');
    try {
      await api.delete(`/groups/${id}`);
      setMsg('הקבוצה נמחקה');
      if (viewingGroup?._id === id) {
        setViewingGroup(null);
        setGroupPosts([]);
      }
      load();
      loadAdminPending();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleJoin = async (id) => {
    setError('');
    setMsg('');
    try {
      await api.post(`/groups/${id}/join`);
      setMsg('בקשת הצטרפות נשלחה – ממתין לאישור מנהל');
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const approve = async (groupId, userId) => {
    setError('');
    setMsg('');
    try {
      await api.post(`/groups/${groupId}/approve/${userId}`);
      setMsg('המשתמש אושר');
      load();
      loadAdminPending();
    } catch (e) {
      setError(e.message);
    }
  };

  const reject = async (groupId, userId) => {
    setError('');
    setMsg('');
    try {
      await api.post(`/groups/${groupId}/reject/${userId}`);
      setMsg('הבקשה נדחתה');
      load();
      loadAdminPending();
    } catch (e) {
      setError(e.message);
    }
  };

  const viewPosts = async (group) => {
    setError('');
    try {
      setViewingGroup(group);
      const res = await api.get('/posts', { params: { groupId: group._id } });
      setGroupPosts(res.data);
    } catch (e) {
      setError(e.message);
    }
  };

  const handleDeletePost = async (id) => {
    if (!window.confirm('למחוק את הפוסט?')) return;
    setError('');
    setMsg('');
    try {
      await api.delete(`/posts/${id}`);
      setMsg('הפוסט נמחק');
      if (viewingGroup) viewPosts(viewingGroup);
    } catch (e) {
      setError(e.message);
    }
  };

  const isAdmin = (g) => getId(g.admin) === getId(user);
  const myMemberGroups = groups.filter((g) => canViewGroupPosts(getMembership(g, user)));
  const adminGroups = groups.filter((g) => isAdmin(g));

  return (
    <div className="container">
      <h1>ניהול קבוצות</h1>
      {error && <p className="error-msg">{error}</p>}
      {msg && <p className="success-msg">{msg}</p>}

      {adminGroups.length > 0 && (
        <section className="card admin-panel">
          <h2>ניהול קבוצות – מנהל/ת</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '0.75rem' }}>
            כאן מופיעות בקשות הצטרפות לקבוצות שאת מנהל/ת. ניתן לאשר או לדחות, ולמחוק פוסטים של חברי הקבוצה.
          </p>

          {adminPending.length === 0 ? (
            <p>אין בקשות הצטרפות ממתינות</p>
          ) : (
            <div className="admin-pending-list">
              {adminPending.map((req) => (
                <div key={`${req.groupId}-${req.user._id}`} className="admin-pending-item">
                  <div>
                    <strong>{req.user.displayName}</strong>
                    <span style={{ color: 'var(--muted)', marginRight: '0.5rem' }}>
                      רוצה להצטרף לקבוצה: {req.groupName}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="button" className="btn btn-primary" onClick={() => approve(req.groupId, req.user._id)}>
                      אשר
                    </button>
                    <button type="button" className="btn btn-danger" onClick={() => reject(req.groupId, req.user._id)}>
                      דחה
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <h3 style={{ marginTop: '1rem' }}>הקבוצות שאני מנהל/ת</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {adminGroups.map((g) => (
              <li key={g._id} style={{ marginBottom: '0.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <strong>{g.name}</strong>
                <button type="button" className="btn btn-secondary" onClick={() => handleUpdate(g)}>ערוך</button>
                <button type="button" className="btn btn-danger" onClick={() => handleDelete(g._id)}>מחק קבוצה</button>
                <button type="button" className="btn btn-primary" onClick={() => viewPosts(g)}>נהל פוסטים</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {myMemberGroups.length > 0 && (
        <section className="card">
          <h2>הקבוצות שלי</h2>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {myMemberGroups.map((g) => (
              <li key={g._id} style={{ marginBottom: '0.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <strong>{g.name}</strong>
                <span className="tag">{membershipLabel(getMembership(g, user))}</span>
                <button type="button" className="btn btn-secondary" onClick={() => viewPosts(g)}>
                  צפה בפוסטים
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <h2>יצירת קבוצה</h2>
        <form onSubmit={handleCreate}>
          <input placeholder="שם" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <textarea placeholder="תיאור" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input placeholder="נושא" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
          <label>
            <input type="checkbox" checked={form.isPrivate} onChange={(e) => setForm({ ...form, isPrivate: e.target.checked })} />
            קבוצה פרטית
          </label>
          <button type="submit" className="btn btn-primary">צור קבוצה</button>
        </form>
      </section>

      <section className="card">
        <h2>חיפוש קבוצות</h2>
        <form onSubmit={handleSearch}>
          <div className="form-row">
            <input placeholder="שם" value={search.name} onChange={(e) => setSearch({ ...search, name: e.target.value })} />
            <input placeholder="נושא" value={search.topic} onChange={(e) => setSearch({ ...search, topic: e.target.value })} />
            <select value={search.isPrivate} onChange={(e) => setSearch({ ...search, isPrivate: e.target.value })}>
              <option value="">הכל</option>
              <option value="false">ציבורית</option>
              <option value="true">פרטית</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary">חפש</button>
        </form>
      </section>

      {viewingGroup && (
        <section className="card">
          <h2>פוסטים בקבוצה: {viewingGroup.name}</h2>
          {isAdmin(viewingGroup) && (
            <p style={{ color: 'var(--muted)', marginBottom: '0.75rem' }}>
              כמנהל/ת – את יכולה למחוק פוסטים של חברי הקבוצה
            </p>
          )}
          <button type="button" className="btn btn-secondary" style={{ marginBottom: '0.75rem' }} onClick={() => { setViewingGroup(null); setGroupPosts([]); }}>
            סגור
          </button>
          {groupPosts.length === 0 ? (
            <p>אין פוסטים בקבוצה זו עדיין</p>
          ) : (
            groupPosts.map((p) => (
              <PostCard
                key={p._id}
                post={p}
                canEdit={canEditPost(p, user)}
                canDelete={canDeletePost(p, user)}
                onSave={async (id, data) => {
                  await api.put(`/posts/${id}`, data);
                  viewPosts(viewingGroup);
                }}
                onDelete={handleDeletePost}
              />
            ))
          )}
        </section>
      )}

      <h2>רשימת קבוצות</h2>
      {groups.map((g) => {
        const status = getMembership(g, user);
        return (
          <article key={g._id} className="card">
            <h3>
              {g.name}{' '}
              {g.isPrivate && <span className="tag">פרטית</span>}
              <span className="tag">{membershipLabel(status)}</span>
            </h3>
            <p>{g.description}</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
              נושא: {g.topic} | מנהל: {g.admin?.displayName}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
              {status === 'none' && (
                <button type="button" className="btn btn-secondary" onClick={() => handleJoin(g._id)}>
                  הצטרף
                </button>
              )}
              {status === 'pending' && (
                <span style={{ color: 'var(--muted)' }}>ממתין לאישור מנהל</span>
              )}
              {canViewGroupPosts(status) && (
                <button type="button" className="btn btn-primary" onClick={() => viewPosts(g)}>
                  צפה בפוסטים
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
