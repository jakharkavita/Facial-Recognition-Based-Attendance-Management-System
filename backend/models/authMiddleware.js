// backend/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const Teacher = require('./Teacher');

const protect = async (req, res, next) => {
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'defaultsecret');
      req.teacher = await Teacher.findById(decoded.id).select('-password');
      if (!req.teacher) {
        return res.status(401).json({ message: 'Not authorized, teacher not found' });
      }
      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

module.exports = { protect };