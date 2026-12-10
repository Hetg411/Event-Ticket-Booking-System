const jwt = require('jsonwebtoken');

function authenticate(request, response, next) {
  const authorization = request.headers.authorization;

  if (!authorization) {
    return response.status(401).json({ message: 'Authentication required' });
  }

  const parts = authorization.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return response.status(401).json({ message: 'Invalid authentication token' });
  }

  try {
    const decoded = jwt.verify(parts[1], process.env.JWT_SECRET);
    request.user = {
      id: decoded.userId,
      role: decoded.role,
    };
    return next();
  } catch (error) {
    return response.status(401).json({ message: 'Invalid authentication token' });
  }
}

module.exports = authenticate;
