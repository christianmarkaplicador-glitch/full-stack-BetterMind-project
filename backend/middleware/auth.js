const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'mind-matters-dev-secret';

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next({ status: 401, message: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = {
      id: payload.sub,
      email: payload.email,
      fullName: payload.fullName,
    };
    return next();
  } catch {
    return next({ status: 401, message: 'Invalid or expired token' });
  }
}

function createAuthToken(user) {
  return jwt.sign(
    {
      email: user.email,
      fullName: user.fullName,
    },
    JWT_SECRET,
    {
      subject: String(user.id),
      expiresIn: '7d',
    }
  );
}

module.exports = {
  requireAuth,
  createAuthToken,
};
