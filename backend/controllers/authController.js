const userModel = require('../models/userModel');
const { hashPassword, verifyPassword } = require('../utils/password');
const { createAuthToken } = require('../middleware/auth');

function validateRegisterPayload(body) {
  const errors = [];

  if (!body.fullName || typeof body.fullName !== 'string' || !body.fullName.trim()) {
    errors.push('fullName is required');
  }

  if (!body.email || typeof body.email !== 'string' || !body.email.trim()) {
    errors.push('email is required');
  }

  if (!body.password || typeof body.password !== 'string' || body.password.length < 6) {
    errors.push('password must be at least 6 characters');
  }

  return errors;
}

async function register(req, res, next) {
  const errors = validateRegisterPayload(req.body);
  if (errors.length) {
    return next({ status: 400, message: 'Validation failed', details: errors });
  }

  try {
    const email = req.body.email.trim().toLowerCase();
    const existing = await userModel.findByEmail(email);
    if (existing) {
      return next({ status: 409, message: 'Email already exists' });
    }

    const user = await userModel.create({
      fullName: req.body.fullName.trim(),
      email,
      passwordHash: hashPassword(req.body.password),
    });
    const token = createAuthToken(user);

    return res.status(201).json({
      message: 'Account created successfully',
      user,
      token,
    });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';

  if (!email || !password) {
    return next({ status: 400, message: 'email and password are required' });
  }

  try {
    const existing = await userModel.findByEmail(email);
    if (!existing || !verifyPassword(password, existing.password_hash)) {
      return next({ status: 401, message: 'Invalid email or password' });
    }
    const user = {
      id: existing.id,
      fullName: existing.full_name,
      email: existing.email,
      createdAt: existing.created_at,
    };
    const token = createAuthToken(user);

    return res.json({
      message: 'Login successful',
      user,
      token,
    });
  } catch (error) {
    return next(error);
  }
}

async function me(req, res, next) {
  try {
    const user = await userModel.findById(Number(req.user.id));
    if (!user) {
      return next({ status: 404, message: 'User not found' });
    }
    return res.json({ user });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  me,
};
