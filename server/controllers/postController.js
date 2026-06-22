const Post = require('../models/Post');
const Group = require('../models/Group');

const getId = (value) => {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  return String(value._id || value);
};

const getPostGroup = async (post) => {
  if (!post.group) return null;
  return Group.findById(getId(post.group));
};

const canViewPost = async (post, user) => {
  if (getId(post.author) === getId(user)) return true;
  if (!post.group) {
    return post.visibility === 'public' || (user.friends || []).some((f) => getId(f) === getId(post.author));
  }
  const group = await getPostGroup(post);
  if (!group) return false;
  return group.isApprovedMember(user._id);
};

const canDeletePost = async (post, user) => {
  if (getId(post.author) === getId(user)) return true;
  if (!post.group) return false;
  const group = await getPostGroup(post);
  if (!group) return false;
  return group.isAdmin(user._id);
};

exports.create = async (req, res, next) => {
  try {
    const { title, content, group, tags, visibility } = req.body;
    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ message: 'כותרת ותוכן חובה' });
    }
    const vis = visibility || 'friends';

    if (vis === 'friends') {
      if (group) {
        return res.status(400).json({ message: 'פוסט לחברים לא יכול להיות משויך לקבוצה' });
      }
    } else if (vis === 'group') {
      if (!group) {
        return res.status(400).json({ message: 'יש לבחור קבוצה לפרסום' });
      }
      const g = await Group.findById(group);
      if (!g) return res.status(404).json({ message: 'קבוצה לא נמצאה' });
      if (!g.isApprovedMember(req.user._id)) {
        return res.status(403).json({ message: 'אין הרשאה לפרסם בקבוצה – רק לחברים מאושרים' });
      }
    } else if (vis !== 'public') {
      return res.status(400).json({ message: 'סוג פרסום לא תקין' });
    }

    const post = await Post.create({
      title: title.trim(),
      content: content.trim(),
      author: req.user._id,
      group: vis === 'group' ? group : undefined,
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim())) : [],
      visibility: vis,
    });
    await post.populate('author', 'username displayName');
    await post.populate('group', 'name admin');
    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
};

exports.list = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.mine === 'true') filter.author = req.user._id;
    if (req.query.groupId) filter.group = req.query.groupId;

    const posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .populate('author', 'username displayName')
      .populate('group', 'name isPrivate admin')
      .limit(100);

    const visible = [];
    for (const p of posts) {
      if (await canViewPost(p, req.user)) visible.push(p);
    }
    res.json(visible);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username displayName')
      .populate('group', 'name admin');
    if (!post) return res.status(404).json({ message: 'פוסט לא נמצא' });
    if (!(await canViewPost(post, req.user))) {
      return res.status(403).json({ message: 'אין גישה לפוסט' });
    }
    res.json(post);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'פוסט לא נמצא' });
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'ניתן לערוך רק פוסטים שפרסמת' });
    }
    if (req.body.title) post.title = req.body.title.trim();
    if (req.body.content) post.content = req.body.content.trim();
    if (req.body.tags) {
      post.tags = Array.isArray(req.body.tags)
        ? req.body.tags
        : req.body.tags.split(',').map((t) => t.trim());
    }
    await post.save();
    await post.populate('author', 'username displayName');
    res.json(post);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('group');
    if (!post) return res.status(404).json({ message: 'פוסט לא נמצא' });
    if (!(await canDeletePost(post, req.user))) {
      return res.status(403).json({ message: 'אין הרשאה למחוק פוסט זה' });
    }
    await post.deleteOne();
    res.json({ message: 'הפוסט נמחק' });
  } catch (err) {
    next(err);
  }
};

exports.groupPosts = async (req, res, next) => {
  try {
    const groups = await Group.find({
      $or: [
        { admin: req.user._id },
        { members: { $elemMatch: { user: req.user._id, status: 'approved' } } },
      ],
    });
    const groupIds = groups.map((g) => g._id);

    const posts = await Post.find({ group: { $in: groupIds } })
      .sort({ createdAt: -1 })
      .populate('author', 'username displayName')
      .populate('group', 'name isPrivate admin')
      .limit(100);

    const visible = [];
    for (const p of posts) {
      if (await canViewPost(p, req.user)) visible.push(p);
    }
    res.json(visible);
  } catch (err) {
    next(err);
  }
};

exports.search = async (req, res, next) => {
  try {
    const { title, tag, fromDate, toDate, groupId, authorName } = req.query;
    const filter = {};
    if (title) filter.title = new RegExp(title, 'i');
    if (tag) filter.tags = new RegExp(tag, 'i');
    if (groupId) filter.group = groupId;
    if (fromDate || toDate) {
      filter.createdAt = {};
      if (fromDate) filter.createdAt.$gte = new Date(fromDate);
      if (toDate) filter.createdAt.$lte = new Date(toDate);
    }

    let posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .populate('author', 'username displayName')
      .populate('group', 'name admin')
      .limit(100);

    if (authorName) {
      const re = new RegExp(authorName, 'i');
      posts = posts.filter((p) => re.test(p.author?.displayName || '') || re.test(p.author?.username || ''));
    }

    const visible = [];
    for (const p of posts) {
      if (await canViewPost(p, req.user)) visible.push(p);
    }
    res.json(visible);
  } catch (err) {
    next(err);
  }
};

exports.feed = async (req, res, next) => {
  try {
    const groups = await Group.find({
      $or: [
        { admin: req.user._id },
        { members: { $elemMatch: { user: req.user._id, status: 'approved' } } },
      ],
    });
    const groupIds = groups.map((g) => g._id);
    const friendIds = [...(req.user.friends || []), req.user._id];

    const posts = await Post.find({
      $or: [
        { author: { $in: friendIds }, visibility: { $in: ['public', 'friends'] }, group: { $exists: false } },
        { group: { $in: groupIds } },
        { author: req.user._id },
      ],
    })
      .sort({ createdAt: -1 })
      .populate('author', 'username displayName')
      .populate('group', 'name admin')
      .limit(50);

    const visible = [];
    for (const p of posts) {
      if (await canViewPost(p, req.user)) visible.push(p);
    }
    res.json(visible);
  } catch (err) {
    next(err);
  }
};
