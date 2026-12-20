const router = require('express').Router();
const Post = require('../models/Post');
const auth = require('../middleware/auth');

// GET /api/posts?page=1&limit=10  -> paginated public feed (newest first)
router.get('/', async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
  const [posts, total] = await Promise.all([
    Post.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Post.countDocuments()
  ]);
  res.json({ posts, page, hasMore: page * limit < total });
});

// POST /api/posts  -> text, image, or both (at least one)
router.post('/', auth, async (req, res) => {
  const text = (req.body.text || '').trim();
  const image = req.body.image || '';
  if (!text && !image) return res.status(400).json({ message: 'Add some text or an image' });
  const post = await Post.create({ user: req.user.id, username: req.user.username, text, image });
  res.status(201).json(post);
});

// POST /api/posts/:id/like  -> toggle like
router.post('/:id/like', auth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  const i = post.likes.findIndex((l) => String(l.user) === req.user.id);
  if (i >= 0) post.likes.splice(i, 1);
  else post.likes.push({ user: req.user.id, username: req.user.username });
  await post.save();
  res.json(post);
});

// POST /api/posts/:id/comments
router.post('/:id/comments', auth, async (req, res) => {
  const text = (req.body.text || '').trim();
  if (!text) return res.status(400).json({ message: 'Comment cannot be empty' });
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  post.comments.push({ user: req.user.id, username: req.user.username, text });
  await post.save();
  res.status(201).json(post);
});

module.exports = router;
