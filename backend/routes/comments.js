const express = require('express');
const mongoose = require('mongoose');
const Comment = require('../models/Comment');
const Post = require('../src/models/Post');
const requireAuth = require('../src/middleware/auth');

const router = express.Router();
const isValidId = (id) => mongoose.isValidObjectId(id);

// Mount this router at /api/posts.
router.get('/:postId/comments', async (req, res, next) => {
  if (!isValidId(req.params.postId)) {
    return res.status(400).json({ error: 'Invalid post ID' });
  }

  try {
    const post = await Post.findById(req.params.postId).select('_id');
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const comments = await Comment.find({ post: post._id })
      .populate('author', 'displayName')
      .sort({ createdAt: 1 });

    return res.status(200).json(comments);
  } catch (error) {
    return next(error);
  }
});

router.post('/:postId/comments', requireAuth, async (req, res, next) => {
  if (!isValidId(req.params.postId)) {
    return res.status(400).json({ error: 'Invalid post ID' });
  }

  const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
  if (!content || content.length > 500) {
    return res.status(400).json({
      error: 'Comment must contain 1 to 500 characters'
    });
  }

  try {
    const post = await Post.findById(req.params.postId).select('_id');
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const comment = await Comment.create({
      content,
      author: req.user._id,
      post: post._id
    });
    await comment.populate('author', 'displayName');

    return res.status(201).json(comment);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation failed',
        details: Object.values(error.errors).map((item) => item.message)
      });
    }
    return next(error);
  }
});

router.delete('/:postId/comments/:commentId', requireAuth, async (req, res, next) => {
  const { postId, commentId } = req.params;
  if (!isValidId(postId) || !isValidId(commentId)) {
    return res.status(400).json({ error: 'Invalid post or comment ID' });
  }

  try {
    const post = await Post.findById(postId).select('_id author');
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const comment = await Comment.findOne({ _id: commentId, post: post._id })
      .select('_id author');
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    const isCommentAuthor = comment.author.toString() === req.user._id.toString();
    const isPostAuthor = post.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isCommentAuthor && !isPostAuthor && !isAdmin) {
      return res.status(403).json({ error: 'You are not allowed to delete this comment' });
    }

    await comment.deleteOne();
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
