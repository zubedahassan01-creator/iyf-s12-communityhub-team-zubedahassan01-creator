const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();
const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(user) {
  return {
    id: user._id,
    displayName: user.displayName,
    email: user.email,
    role: user.role
  };
}

function makeToken(user) {
  return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h'
  });
}

router.post('/register', async (req, res, next) => {
  const displayName = typeof req.body?.displayName === 'string' ? req.body.displayName.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = req.body?.password;

  if (displayName.length < 2 || displayName.length > 60) {
    return res.status(400).json({ error: 'Display name must be between 2 and 60 characters' });
  }
  if (!validEmail.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address' });
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'Password must be between 8 and 128 characters' });
  }

  try {
    if (await User.exists({ email })) {
      return res.status(400).json({ error: 'Email is already registered' });
    }

    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const user = await User.create({
      displayName,
      email,
      password,
      role: adminEmail && email === adminEmail ? 'admin' : 'member'
    });
    return res.status(201).json({ user: publicUser(user), token: makeToken(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Email is already registered' });
    }
    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = req.body?.password;

  if (!validEmail.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address' });
  }
  if (typeof password !== 'string' || password.length < 1 || password.length > 128) {
    return res.status(400).json({ error: 'Password is required' });
  }

  try {
    const user = await User.findOne({ email }).select('+password');
    const valid = user ? await user.comparePassword(password) : false;
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    return res.json({ user: publicUser(user), token: makeToken(user) });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
