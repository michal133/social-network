# רשת חברתית – Social Network

פרויקט רשת חברתית לפי דרישות הקורס: Node.js + Express + MongoDB (MVC) בצד השרת, React בצד הלקוח.

## תכונות

- **3 מודלים:** משתמשים, קבוצות, פוסטים (+ הודעות לצ'אט)
- **CRUD + List + Search** לכל מודל – דרך ממשק המשתמש
- **2 חיפושים מתקדמים** עם 3+ פרמטרים (פוסטים, קבוצות)
- **הרשאות:** התחברות, מנהל קבוצה, פרטיות קבוצות פרטיות
- **פיד** ו**הפוסטים שלי**
- **צ'אט** בזמן אמת (Socket.io)
- **React Video + Canvas**
- **CSS3:** text-shadow, transition, columns, font-face, border-radius
- **D3.js:** 2 גרפים דינמיים מה-DB

## דרישות מקדימות

- Node.js 18+
- MongoDB (מקומי או Atlas)

## התקנה והרצה

### 1. שרת

```bash
cd server
npm install
cp .env.example .env   # או ערכי .env קיימים
npm run seed             # מילוי נתוני דמו
npm run dev
```

### 2. לקוח

```bash
cd client
npm install
npm run dev
```

פתחי: http://localhost:5173

### משתמשי דמו (אחרי seed)

| משתמש | סיסמה |
|--------|--------|
| dana | 123456 |
| yossi | 123456 |
| michal | 123456 |

## מבנה MVC

```
server/
  models/       # Model
  controllers/  # Controller
  routes/
client/src/     # View (React)
```

## API עיקרי

- `POST /api/auth/login` – התחברות
- `GET /api/posts/feed` – פיד
- `GET /api/posts/search` – חיפוש פוסטים
- `GET /api/groups/search` – חיפוש קבוצות
- `GET /api/stats/posts-per-group` – נתונים ל-D3
