const Post = require('../models/Post');
const Group = require('../models/Group');
const User = require('../models/User');

exports.postsPerGroup = async (req, res, next) => {
  try {
    const data = await Post.aggregate([
      { $match: { group: { $exists: true, $ne: null } } },
      { $group: { _id: '$group', count: { $sum: 1 } } },
      { $lookup: { from: 'groups', localField: '_id', foreignField: '_id', as: 'group' } },
      { $unwind: '$group' },
      { $project: { name: '$group.name', count: 1 } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);
    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.postsPerMonth = async (req, res, next) => {
  try {
    const data = await Post.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          label: {
            $concat: [
              { $toString: '$_id.year' },
              '-',
              { $toString: '$_id.month' },
            ],
          },
          count: 1,
        },
      },
    ]);
    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.overview = async (req, res, next) => {
  try {
    const [users, groups, posts] = await Promise.all([
      User.countDocuments(),
      Group.countDocuments(),
      Post.countDocuments(),
    ]);
    res.json({ users, groups, posts });
  } catch (err) {
    next(err);
  }
};
