const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

const protect = catchAsync(async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication token required', 401, 'UNAUTHORIZED'));
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return next(new AppError('Authentication token required', 401, 'UNAUTHORIZED'));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Token expired', 401, 'TOKEN_EXPIRED'));
    }
    return next(new AppError('Invalid or expired authentication token', 401, 'UNAUTHORIZED'));
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.id },
    select: { id: true, email: true, name: true, role: true, tokenVersion: true },
  });

  if (!user) {
    return next(new AppError('User account not found', 401, 'UNAUTHORIZED'));
  }

  // Single-device enforcement: if the token's version does not match the
  // current value in the database, another device has logged in since this
  // token was issued. Reject it with a distinct code so the client can show
  // a specific message instead of a generic "unauthorized".
  if (decoded.tv !== user.tokenVersion) {
    return next(new AppError(
      'You were signed out because another device logged in with this account.',
      401,
      'SESSION_REPLACED'
    ));
  }

  req.user = user;
  next();
});

// Non-blocking: attaches req.user when a valid token is present and ignores
// missing/invalid tokens. Used on public routes to enrich responses for admins.
const optionalUser = catchAsync(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
        const user = await prisma.user.findUnique({
          where: { id: decoded.id },
          select: { id: true, email: true, name: true, role: true },
        });
        if (user) req.user = user;
      } catch (err) {
        // Invalid/expired token on a public route — just ignore it.
      }
    }
  }
  next();
});


module.exports = { protect, optionalUser };
