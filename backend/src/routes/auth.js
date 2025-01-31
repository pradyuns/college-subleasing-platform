const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { upload } = require('../config/s3');

// Middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    
    console.log('Authentication attempt:', {
      hasCookie: !!req.cookies,
      hasToken: !!token,
      headers: {
        origin: req.headers.origin,
        'user-agent': req.headers['user-agent']
      }
    });

    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.userId).select('-password');
    if (!req.user) {
      return res.status(404).json({ message: 'User not found' });
    }
    next();
  } catch (error) {
    console.error('Authentication error:', {
      error: error.message,
      stack: error.stack,
      cookies: req.cookies,
      headers: req.headers
    });
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// Register route with direct S3 upload
router.post('/register', upload.single('profilePicture'), async (req, res) => {
  try {
    console.log('Registration request received:', {
      body: req.body,
      file: req.file ? { 
        fieldname: req.file.fieldname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        location: req.file.location
      } : null
    });

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      console.log('Missing required fields:', { name: !!name, email: !!email, password: !!password });
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('User already exists with email:', email);
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Create new user with profile picture URL if available
    const user = new User({
      name,
      email,
      password,
      profilePicture: req.file ? req.file.location : null
    });

    console.log('Attempting to save user:', {
      name: user.name,
      email: user.email,
      hasProfilePicture: !!user.profilePicture
    });

    await user.save();
    console.log('User saved successfully');

    // Create JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Set cookie
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      path: '/'
    };

    console.log('Setting cookie with options:', cookieOptions);
    res.cookie('token', token, cookieOptions);

    // Send response
    const responseData = {
      message: 'User registered successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture
      }
    };
    console.log('Sending registration response:', responseData);
    res.status(201).json(responseData);
  } catch (error) {
    console.error('Registration error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      code: error.code
    });
    res.status(500).json({ 
      message: error.message || 'Error registering user'
    });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    console.log('Login attempt:', { 
      email: req.body.email,
      headers: {
        origin: req.headers.origin,
        'user-agent': req.headers['user-agent']
      }
    });
    
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      console.log('Invalid password for user:', email);
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    console.log('User authenticated successfully:', user._id);

    // Create token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Set cookie with appropriate options for cross-origin
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      path: '/'
    };

    console.log('Setting login cookie with options:', {
      ...cookieOptions,
      tokenLength: token.length,
      origin: req.headers.origin
    });
    
    res.cookie('token', token, cookieOptions);

    // Send response
    const responseData = {
      message: 'Logged in successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture
      },
      token: token
    };
    
    console.log('Sending login response:', {
      userId: user._id,
      cookieSet: true,
      origin: req.headers.origin,
      hasToken: !!token
    });
    
    res.json(responseData);
  } catch (error) {
    console.error('Login error:', {
      error: error.message,
      stack: error.stack,
      headers: req.headers
    });
    res.status(500).json({ 
      message: 'An error occurred during login'
    });
  }
});

// Logout user
router.post('/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  });
  res.json({ message: 'Logged out successfully' });
});

// Get current user
router.get('/me', authenticateToken, (req, res) => {
  res.json(req.user);
});

module.exports = router; 