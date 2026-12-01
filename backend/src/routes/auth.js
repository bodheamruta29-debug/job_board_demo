const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { getJwtSecret, requireAdmin } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimiters');
const { isValidEmail } = require('../utils/validators');

const router = express.Router();

function getCookieOptions(httpOnly = true) {
  const isSecure =
    process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production';
  return {
    httpOnly,
    secure: isSecure,
    sameSite: 'lax',
    path: '/',
    maxAge: 8 * 60 * 60 * 1000, // 8 hours
  };
}

router.post('/login', loginLimiter, async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ error: 'Valid email and password are required.' });
    }

    const [rows] = await pool.execute(
      'SELECT id, name, email, password_hash FROM admins WHERE email = ? LIMIT 1',
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const admin = rows[0];
    const passwordMatches = await bcrypt.compare(password, admin.password_hash);
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, name: admin.name },
      getJwtSecret(),
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    const csrfToken = crypto.randomBytes(32).toString('hex');

    res.cookie('admin_token', token, getCookieOptions(true));
    res.cookie('csrf_token', csrfToken, getCookieOptions(false));

    return res.json({
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      },
      csrfToken,
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Authentication failed.' });
  }
});

router.post('/logout', (req, res) => {
  const opts = getCookieOptions(true);
  res.clearCookie('admin_token', { ...opts, maxAge: undefined });
  res.clearCookie('csrf_token', { ...getCookieOptions(false), maxAge: undefined });
  return res.json({ message: 'Logged out successfully.' });
});

router.get('/me', requireAdmin, (req, res) => {
  let csrfToken = req.cookies && req.cookies.csrf_token;
  if (!csrfToken) {
    csrfToken = crypto.randomBytes(32).toString('hex');
    res.cookie('csrf_token', csrfToken, getCookieOptions(false));
  }
  return res.json({
    admin: req.admin,
    csrfToken,
  });
});

module.exports = router;
