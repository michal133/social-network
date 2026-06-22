const Group = require('../models/Group');

const canViewGroup = (group, userId) => {
  if (!group.isPrivate) return true;
  return group.isApprovedMember(userId);
};

exports.create = async (req, res, next) => {
  try {
    const { name, description, topic, isPrivate } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: 'שם קבוצה חובה' });

    const group = await Group.create({
      name: name.trim(),
      description: description || '',
      topic: topic || 'general',
      isPrivate: Boolean(isPrivate),
      admin: req.user._id,
      members: [{ user: req.user._id, status: 'approved', joinedAt: new Date() }],
    });
    await group.populate('admin', 'username displayName');
    res.status(201).json(group);
  } catch (err) {
    next(err);
  }
};

exports.myGroups = async (req, res, next) => {
  try {
    const groups = await Group.find({
      $or: [
        { admin: req.user._id },
        { members: { $elemMatch: { user: req.user._id, status: 'approved' } } },
      ],
    })
      .populate('admin', 'username displayName')
      .sort({ name: 1 });
    res.json(groups);
  } catch (err) {
    next(err);
  }
};

exports.list = async (req, res, next) => {
  try {
    const groups = await Group.find();
    const visible = groups.filter((g) => canViewGroup(g, req.user._id));
    await Group.populate(visible, [
      { path: 'admin', select: 'username displayName' },
      { path: 'members.user', select: 'username displayName' },
    ]);
    res.json(visible);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('admin', 'username displayName')
      .populate('members.user', 'username displayName');
    if (!group) return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    if (!canViewGroup(group, req.user._id)) {
      return res.status(403).json({ message: 'אין גישה לקבוצה פרטית זו' });
    }
    res.json(group);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    if (!group.isAdmin(req.user._id)) {
      return res.status(403).json({ message: 'רק מנהל הקבוצה יכול לערוך' });
    }
    const allowed = ['name', 'description', 'topic', 'isPrivate'];
    allowed.forEach((k) => {
      if (req.body[k] !== undefined) group[k] = req.body[k];
    });
    await group.save();
    res.json(group);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    if (!group.isAdmin(req.user._id)) {
      return res.status(403).json({ message: 'רק מנהל הקבוצה יכול למחוק' });
    }
    await group.deleteOne();
    res.json({ message: 'הקבוצה נמחקה' });
  } catch (err) {
    next(err);
  }
};

exports.search = async (req, res, next) => {
  try {
    const { name, topic, isPrivate } = req.query;
    const filter = {};
    if (name) filter.name = new RegExp(name, 'i');
    if (topic) filter.topic = new RegExp(topic, 'i');
    if (isPrivate !== undefined && isPrivate !== '') {
      filter.isPrivate = isPrivate === 'true';
    }
    const groups = await Group.find(filter).populate('admin', 'username displayName').limit(50);
    const visible = groups.filter((g) => canViewGroup(g, req.user._id));
    res.json(visible);
  } catch (err) {
    next(err);
  }
};

exports.requestJoin = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    if (!group.isPrivate && group.isApprovedMember(req.user._id)) {
      return res.status(400).json({ message: 'כבר חבר בקבוצה' });
    }
    const existing = group.members.find((m) => m.user.toString() === req.user._id.toString());
    if (existing) {
      return res.status(400).json({ message: 'כבר נשלחה בקשה או שאתה חבר' });
    }
    group.members.push({ user: req.user._id, status: group.isPrivate ? 'pending' : 'approved', joinedAt: group.isPrivate ? undefined : new Date() });
    await group.save();
    res.json(group);
  } catch (err) {
    next(err);
  }
};

exports.approveMember = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    if (!group.isAdmin(req.user._id)) {
      return res.status(403).json({ message: 'רק מנהל יכול לאשר הצטרפות' });
    }
    const member = group.members.find((m) => m.user.toString() === req.params.userId);
    if (!member) return res.status(404).json({ message: 'בקשה לא נמצאה' });
    member.status = 'approved';
    member.joinedAt = new Date();
    await group.save();
    res.json(group);
  } catch (err) {
    next(err);
  }
};

exports.rejectMember = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    if (!group.isAdmin(req.user._id)) {
      return res.status(403).json({ message: 'רק מנהל יכול לדחות' });
    }
    group.members = group.members.filter((m) => m.user.toString() !== req.params.userId);
    await group.save();
    res.json(group);
  } catch (err) {
    next(err);
  }
};

exports.pendingRequests = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id).populate('members.user', 'username displayName');
    if (!group) return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    if (!group.isAdmin(req.user._id)) {
      return res.status(403).json({ message: 'רק מנהל' });
    }
    const pending = group.members.filter((m) => m.status === 'pending');
    res.json(pending);
  } catch (err) {
    next(err);
  }
};

exports.adminPendingAll = async (req, res, next) => {
  try {
    const groups = await Group.find({ admin: req.user._id }).populate('members.user', 'username displayName');
    const result = [];
    for (const group of groups) {
      const pending = group.members.filter((m) => m.status === 'pending');
      for (const m of pending) {
        result.push({
          groupId: group._id,
          groupName: group.name,
          user: m.user,
          requestedAt: m.joinedAt,
        });
      }
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
};
