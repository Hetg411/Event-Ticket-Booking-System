function authorizeAdmin(request, response, next) {
  if (!request.user || request.user.role !== 'admin') {
    return response.status(403).json({ message: 'Admin access required' });
  }

  return next();
}

module.exports = authorizeAdmin;
