const jwt = require('jsonwebtoken');

const getJwtSecret = () => process.env.JWT_SECRET || 'skillbloom_dev_fallback_secret_change_in_prod';

const signToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const verifyToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};

module.exports = { signToken, verifyToken };
