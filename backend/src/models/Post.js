const mongoose = require('mongoose');

// Collection 2: posts. Likes and comments are embedded so only two collections are needed.
const commentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const postSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    text: { type: String, trim: true, maxlength: 2000, default: '' },
    image: { type: String, default: '' }, // image URL or base64 data URL
    likes: [{ user: mongoose.Schema.Types.ObjectId, username: String }],
    comments: [commentSchema]
  },
  { timestamps: true }
);

postSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);
