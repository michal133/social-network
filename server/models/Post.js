const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    content: { type: String, required: true, maxlength: 5000 },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group' },
    tags: [{ type: String, trim: true }],
    visibility: { type: String, enum: ['public', 'friends', 'group'], default: 'public' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Post', postSchema);
