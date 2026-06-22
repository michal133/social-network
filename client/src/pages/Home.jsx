import { useAuth } from '../context/AuthContext';
import WelcomeVideo from '../components/WelcomeVideo';
import AvatarCanvas from '../components/AvatarCanvas';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="container">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <AvatarCanvas name={user?.displayName || user?.username} />
        <div>
          <h1>שלום, {user?.displayName}!</h1>
          <p style={{ color: 'var(--muted)' }}>ברוכה הבאה לרשת החברתית</p>
        </div>
      </div>
      <WelcomeVideo />
      <section className="card columns-2">
        <h2>מה אפשר לעשות?</h2>
        <p>צפי בפיד, פרסמי פוסטים, הצטרפי לקבוצות, שוחחי בצ&apos;אט וצפי בסטטיסטיקות.</p>
        <p>כל מודל (משתמשים, קבוצות, פוסטים) תומך ביצירה, עדכון, מחיקה, רשימה וחיפוש.</p>
      </section>
    </div>
  );
}
