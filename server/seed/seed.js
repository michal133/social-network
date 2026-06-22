require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Group = require('../models/Group');
const Post = require('../models/Post');
const Message = require('../models/Message');

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/social_network';

const usersData = [
  { username: 'dana', password: '123456', displayName: 'דנה כהן', email: 'dana@example.com', bio: 'אוהבת טיולים' },
  { username: 'yossi', password: '123456', displayName: 'יוסי לוי', email: 'yossi@example.com', bio: 'מפתח תוכנה' },
  { username: 'michal', password: '123456', displayName: 'מיכל ברלין', email: 'michal@example.com', bio: 'סטודנטית' },
  { username: 'avi', password: '123456', displayName: 'אבי שמש', email: 'avi@example.com', bio: 'צלם חובב' },
  { username: 'noa', password: '123456', displayName: 'נועה גולן', email: 'noa@example.com', bio: 'יוגה ומדיטציה' },
  { username: 'omer', password: '123456', displayName: 'עומר דוד', email: 'omer@example.com', bio: 'גיימר' },
  { username: 'lital', password: '123456', displayName: 'ליטל אברהם', email: 'lital@example.com', bio: 'עיצוב גרפי' },
  { username: 'admin', password: '123456', displayName: 'מנהל מערכת', email: 'admin@example.com', bio: 'מנהל', role: 'admin' },
];

async function seed() {
  await mongoose.connect(uri);
  console.log('מנקה מסד נתונים...');
  await Promise.all([User.deleteMany({}), Group.deleteMany({}), Post.deleteMany({}), Message.deleteMany({})]);

  const users = await User.create(usersData);

  users[0].friends.push(users[1]._id, users[2]._id);
  users[1].friends.push(users[0]._id, users[3]._id);
  users[2].friends.push(users[0]._id, users[4]._id);
  users[3].friends.push(users[1]._id);
  users[4].friends.push(users[2]._id, users[5]._id);
  await Promise.all(users.map((u) => u.save()));

  const groups = await Group.create([
    {
      name: 'מפתחי JavaScript',
      description: 'קבוצה לשיתוף ידע ב-JS',
      topic: 'technology',
      isPrivate: false,
      admin: users[1]._id,
      members: [
        { user: users[1]._id, status: 'approved', joinedAt: new Date() },
        { user: users[0]._id, status: 'approved', joinedAt: new Date() },
        { user: users[5]._id, status: 'approved', joinedAt: new Date() },
      ],
    },
    {
      name: 'יוגה בוקר',
      description: 'תרגול יומי',
      topic: 'wellness',
      isPrivate: false,
      admin: users[4]._id,
      members: [
        { user: users[4]._id, status: 'approved', joinedAt: new Date() },
        { user: users[2]._id, status: 'approved', joinedAt: new Date() },
      ],
    },
    {
      name: 'צלמים מתחילים',
      description: 'קבוצה פרטית לצלמים',
      topic: 'photography',
      isPrivate: true,
      admin: users[3]._id,
      members: [
        { user: users[3]._id, status: 'approved', joinedAt: new Date() },
        { user: users[6]._id, status: 'pending' },
      ],
    },
    {
      name: 'גיימינג לילה',
      description: 'משחקים אונליין',
      topic: 'gaming',
      isPrivate: true,
      admin: users[5]._id,
      members: [
        { user: users[5]._id, status: 'approved', joinedAt: new Date() },
        { user: users[0]._id, status: 'pending' },
      ],
    },
  ]);

  const now = Date.now();
  const posts = [];
  const titles = ['שלום לכולם', 'עדכון חשוב', 'שאלה לקבוצה', 'טיפ מומלץ', 'סוף שבוע נהדר'];
  for (let i = 0; i < 25; i++) {
    const author = users[i % users.length];
    const group = i % 3 === 0 ? groups[i % groups.length]._id : undefined;
    posts.push({
      title: titles[i % titles.length] + ' #' + (i + 1),
      content: 'תוכן הפוסט מספר ' + (i + 1) + '. זהו תוכן לדוגמה לרשת החברתית.',
      author: author._id,
      group,
      tags: ['כללי', group ? 'קבוצה' : 'אישי'],
      visibility: group ? 'group' : 'public',
      createdAt: new Date(now - i * 86400000),
    });
  }
  await Post.insertMany(posts);

  await Message.create([
    { sender: users[0]._id, recipient: users[1]._id, text: 'היי יוסי, מה נשמע?' },
    { sender: users[1]._id, recipient: users[0]._id, text: 'מעולה דנה, תודה!' },
    { sender: users[2]._id, recipient: users[4]._id, text: 'נועה, מתי השיעור הבא?' },
    { sender: users[4]._id, recipient: users[2]._id, text: 'ביום ראשון בבוקר' },
  ]);

  console.log('Seed הושלם בהצלחה!');
  console.log('משתמשים לדוגמה: dana / 123456 , yossi / 123456 , michal / 123456');
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
