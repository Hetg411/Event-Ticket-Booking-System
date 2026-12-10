const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function formatUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

async function register(request, response) {
  try {
    const name = typeof request.body.name === 'string'
      ? request.body.name.trim()
      : '';
    const email = typeof request.body.email === 'string'
      ? request.body.email.trim().toLowerCase()
      : '';
    const password = typeof request.body.password === 'string'
      ? request.body.password
      : '';

    if (name.length < 2 || name.length > 100) {
      return response.status(400).json({ message: 'Name must be between 2 and 100 characters' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return response.status(400).json({ message: 'Invalid email address' });
    }
    if (password.length < 6) {
      return response.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return response.status(409).json({ message: 'Email address is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: 'user',
    });

    return response.status(201).json({
      message: 'Registration successful',
      user: formatUser(user),
    });
  } catch (error) {
    return response.status(500).json({ message: 'Unable to register user' });
  }
}

async function login(request, response) {
  try {
    const email = typeof request.body.email === 'string'
      ? request.body.email.trim().toLowerCase()
      : '';
    const password = typeof request.body.password === 'string'
      ? request.body.password
      : '';

    if (!email || !password) {
      return response.status(400).json({ message: 'Email and password are required' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return response.status(400).json({ message: 'Invalid email address' });
    }

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      return response.status(401).json({ message: 'Invalid email or password' });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return response.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    return response.status(200).json({
      message: 'Login successful',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    return response.status(500).json({ message: 'Unable to login' });
  }
}

module.exports = {
  register,
  login,
};
