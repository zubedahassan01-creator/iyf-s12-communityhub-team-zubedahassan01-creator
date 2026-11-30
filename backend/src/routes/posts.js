const express = require('express');
const mongoose = require('mongoose');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const requireAuth = require('../middleware/auth');

const router = express.Router();
const validId = (id) => mongoose.isValidObjectId(id);

function validationError(res, error) {
  return res.status(400).json({
    error: 'Validation failed',
    details: Object.values(error.errors || {}).map((item) => item.message)
  });
}

router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const filter = {};
    if (typeof req.query.author === 'string' && validId(req.query.author)) {
      filter.author = req.query.author;
    }
    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      filter.$text = { $search: req.query.search.trim() };
    }
    const sort = req.query.sort === 'oldest' ? { createdAt: 1 } :
      req.query.sort === 'popular' ? { likes: -1, createdAt: -1 } : { createdAt: -1 };

    const [posts, total] = await Promise.all([
      Post.find(filter).populate('author', 'displayName email').sort(sort).skip((page - 1) * limit).limit(limit),
      Post.countDocuments(filter)
    ]);
    return res.json({ posts, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return next(error);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const post = await Post.create({
      title: req.body?.title,
      content: req.body?.content,
      tags: req.body?.tags,
      published: req.body?.published,
      author: req.user._id
    });
    await post.populate('author', 'displayName email');
    return res.status(201).json(post);
  } catch (error) {
    if (error.name === 'ValidationError') return validationError(res, error);
    return next(error);
  }
});

router.get('/:id/comments', async (req, res, next) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid post ID' });
  try {
    if (!(await Post.exists({ _id: req.params.id }))) return res.status(404).json({ error: 'Post not found' });
    const comments = await Comment.find({ post: req.params.id })
      .populate('author', 'displayName')
      .sort({ createdAt: 1 });
    return res.json(comments);
  } catch (error) {
    return next(error);
  }
});

router.post('/:id/comments', requireAuth, async (req, res, next) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid post ID' });
  try {
    if (!(await Post.exists({ _id: req.params.id }))) return res.status(404).json({ error: 'Post not found' });
    const comment = await Comment.create({
      content: req.body?.content,
      author: req.user._id,
      post: req.params.id
    });
    await comment.populate('author', 'displayName');
    return res.status(201).json(comment);
  } catch (error) {
    if (error.name === 'ValidationError') return validationError(res, error);
    return next(error);
  }
});

router.delete('/:id/comments/:commentId', requireAuth, async (req, res, next) => {
  const { id, commentId } = req.params;
  if (!validId(id) || !validId(commentId)) {
    return res.status(400).json({ error: 'Invalid post or comment ID' });
  }

  try {
    const post = await Post.findById(id).select('_id author');
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const comment = await Comment.findOne({ _id: commentId, post: id }).select('_id author');
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    const isCommentAuthor = comment.author.toString() === req.user._id.toString();
    const isPostAuthor = post.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isCommentAuthor && !isPostAuthor && !isAdmin) {
      return res.status(403).json({ error: 'You can delete only your own comments' });
    }

    await comment.deleteOne();
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid post ID' });
  try {
    const post = await Post.findById(req.params.id).populate('author', 'displayName email');
    if (!post) return res.status(404).json({ error: 'Post not found' });
    return res.json(post);
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id', requireAuth, async (req, res, next) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid post ID' });
  const allowed = ['title', 'content', 'tags', 'published'];
  const update = {};
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(req.body || {}, key)) update[key] = req.body[key];
  }
  if (!Object.keys(update).length) return res.status(400).json({ error: 'Provide at least one editable field' });

  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can edit only your own posts' });
    }
    Object.assign(post, update);
    await post.save();
    await post.populate('author', 'displayName email');
    return res.json(post);
  } catch (error) {
    if (error.name === 'ValidationError') return validationError(res, error);
    return next(error);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid post ID' });
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can delete only your own posts' });
    }
    await post.deleteOne();
    await Comment.deleteMany({ post: post._id });
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
