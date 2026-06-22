import Charts from '../components/Charts';
import api from '../api/client';
import { useEffect, useState } from 'react';

export default function Stats() {
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    api.get('/stats/overview').then((res) => setOverview(res.data));
  }, []);

  return (
    <div className="container">
      <h1>סטטיסטיקה (D3.js)</h1>
      {overview && (
        <p className="card">
          משתמשים: {overview.users} | קבוצות: {overview.groups} | פוסטים: {overview.posts}
        </p>
      )}
      <Charts />
    </div>
  );
}
