const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    // Allow guest access for chat functionality
    req.user = { id: 'guest' };
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    // Allow guest access even with invalid token
    req.user = { id: 'guest' };
    next();
  }
};

module.exports = auth;
