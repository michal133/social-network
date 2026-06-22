const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    joinedAt: { type: Date },
  },
  { _id: false }
);

const groupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', maxlength: 1000 },
    topic: { type: String, default: 'general', trim: true },
    isPrivate: { type: Boolean, default: false },
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: { type: [memberSchema], default: [] },
  },
  { timestamps: true }
);

const getId = (value) => {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  return String(value._id || value);
};

groupSchema.methods.isApprovedMember = function (userId) {
  const id = getId(userId);
  if (getId(this.admin) === id) return true;
  return (this.members || []).some((m) => getId(m.user) === id && m.status === 'approved');
};

groupSchema.methods.isAdmin = function (userId) {
  return getId(this.admin) === getId(userId);
};

module.exports = mongoose.model('Group', groupSchema);
