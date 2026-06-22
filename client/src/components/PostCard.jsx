import { useState, useEffect } from 'react';

export default function PostCard({ post, onSave, onDelete, canEdit, canDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(post.title);
  const [content, setContent] = useState(post.content);
  const [saving, setSaving] = useState(false);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    setTitle(post.title);
    setContent(post.content);
  }, [post.title, post.content]);

  const handleSave = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (!title.trim() || !content.trim()) {
      setLocalError('כותרת ותוכן חובה');
      return;
    }
    setSaving(true);
    try {
      await onSave(post._id, { title: title.trim(), content: content.trim() });
      setEditing(false);
    } catch (err) {
      setLocalError(err.message || 'שמירה נכשלה');
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <article className="card">
        <h3>עריכת פוסט</h3>
        {localError && <p className="error-msg">{localError}</p>}
        <form onSubmit={handleSave}>
          <label>כותרת</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          <label>תוכן</label>
          <textarea value={content} onChange={(e) => setContent(e.target.value)} required rows={4} />
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'שומר...' : 'שמור'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setEditing(false);
                setTitle(post.title);
                setContent(post.content);
                setLocalError('');
              }}
            >
              ביטול
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className="card">
      <h3>{post.title}</h3>
      <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
        {post.author?.displayName || post.author?.username} ·{' '}
        {post.visibility === 'friends' && 'לחברים · '}
        {post.visibility === 'group' && post.group?.name && `קבוצה: ${post.group.name} · `}
        {post.visibility === 'public' && 'ציבורי · '}
        {new Date(post.createdAt).toLocaleDateString('he-IL')}
      </p>
      <p>{post.content}</p>
      {post.tags?.length > 0 && (
        <p>
          {post.tags.map((t) => (
            <span key={t} className="tag">{t}</span>
          ))}
        </p>
      )}
      {(canEdit || canDelete) && (
        <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
          {canEdit && onSave && (
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(true)}>
              ערוך
            </button>
          )}
          {canDelete && onDelete && (
            <button type="button" className="btn btn-danger" onClick={() => onDelete(post._id)}>
              מחק
            </button>
          )}
        </div>
      )}
    </article>
  );
}
