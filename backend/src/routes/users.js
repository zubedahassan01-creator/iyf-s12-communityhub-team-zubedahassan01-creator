const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const requireAuth = require('../middleware/auth');

const router = express.Router();

router.get('/me', requireAuth, (req, res) => {
  return res.json({
    user: {
      id: req.user._id,
      displayName: req.user.displayName,
      email: req.user.email,
      role: req.user.role
    }
  });
});

router.put('/me', requireAuth, async (req, res, next) => {
  const update = {};
  if (Object.prototype.hasOwnProperty.call(req.body || {}, 'displayName')) {
    if (typeof req.body.displayName !== 'string' || req.body.displayName.trim().length < 2 || req.body.displayName.trim().length > 60) {
      return res.status(400).json({ error: 'Display name must be between 2 and 60 characters' });
    }
    update.displayName = req.body.displayName.trim();
  }
  if (Object.prototype.hasOwnProperty.call(req.body || {}, 'email')) {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Enter a valid email address' });
    }
    update.email = email;
  }
  if (!Object.keys(update).length) {
    return res.status(400).json({ error: 'Provide a displayName or email to update' });
  }

  try {
    const user = await User.findByIdAndUpdate(req.user._id, update, {
      new: true,
      runValidators: true
    }).select('_id displayName email role');
    return res.json({ user: { id: user._id, displayName: user.displayName, email: user.email, role: user.role } });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ error: 'Email is already registered' });
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: 'Validation failed', details: Object.values(error.errors).map((item) => item.message) });
    }
    return next(error);
  }
});

router.get('/:id/posts', async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid user ID' });
  try {
    const user = await User.findById(req.params.id).select('_id displayName');
    if (!user) return res.status(404).json({ error: 'User not found' });
    const posts = await Post.find({ author: user._id }).populate('author', 'displayName').sort({ createdAt: -1 });
    return res.json({ user, posts });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
