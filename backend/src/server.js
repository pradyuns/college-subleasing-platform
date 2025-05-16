const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const cookieParser = require('cookie-parser');
require('dotenv').config();

console.log('Environment Variables:', {
  nodeEnv: process.env.NODE_ENV,
  port: process.env.PORT,
  awsRegion: process.env.AWS_REGION,
  awsBucket: process.env.AWS_BUCKET_NAME,
  hasAwsKey: !!process.env.AWS_ACCESS_KEY_ID,
  hasAwsSecret: !!process.env.AWS_SECRET_ACCESS_KEY,
});

const app = express();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 30000,
  connectTimeoutMS: 10000,
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('Connected to MongoDB Atlas successfully');
  console.log('Database Name:', mongoose.connection.name);
  console.log('Host:', mongoose.connection.host);
  console.log('Port:', mongoose.connection.port);
})
.catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1); // Exit if we can't connect to the database
});

// Handle MongoDB connection events
mongoose.connection.on('error', err => {
  console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected. Attempting to reconnect...');
});

mongoose.connection.on('reconnected', () => {
  console.log('MongoDB reconnected');
});

// Middleware
const allowedOrigins = [
  'https://college-housing-frontend.onrender.com',
  'https://college-housing.onrender.com',
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:3001',
  'http://10.203.22.79:3001',
  'http://10.203.22.79:5173'
].filter(Boolean);

console.log('Allowed Origins:', allowedOrigins);

// CORS configuration with better error handling
app.use(cors({
  origin: function(origin, callback) {
    console.log('Incoming request origin:', origin);
    
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) {
      console.log('Request with no origin allowed');
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      console.log('Origin explicitly allowed:', origin);
      return callback(null, true);
    }

    // For production environment, allow all origins
    if (process.env.NODE_ENV === 'production') {
      console.log('Production mode: allowing origin:', origin);
      return callback(null, true);
    }

    console.log('Origin not allowed:', origin);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Allow-Origin',
    'Access-Control-Allow-Headers',
    'Access-Control-Allow-Methods',
    'Access-Control-Allow-Credentials',
    'Cache-Control',
    'Connection',
    'Cookie',
    'Host',
    'Pragma',
    'Referer',
    'Sec-Fetch-Dest',
    'Sec-Fetch-Mode',
    'Sec-Fetch-Site',
    'User-Agent',
    'Accept-Encoding',
    'Accept-Language',
    'Content-Length'
  ],
  exposedHeaders: ['set-cookie', 'Set-Cookie', 'Authorization'],
  maxAge: 600,
  preflightContinue: false,
  optionsSuccessStatus: 204
}));

// Add CORS preflight handler
app.options('*', cors());

// Add headers to all responses
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (process.env.NODE_ENV === 'production' || allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }
  
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Cache-Control, X-Requested-With, Accept, Origin, Connection, Accept-Encoding');
  
  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(204).send();
  }
  next();
});

// Cookie parser middleware with custom options
app.use(cookieParser(process.env.COOKIE_SECRET));

// Global middleware to set secure cookie options
app.use((req, res, next) => {
  // Set default cookie options
  res.cookie = res.cookie.bind(res);
  const originalCookie = res.cookie;
  res.cookie = function (name, value, options = {}) {
    const defaultOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    };
    
    console.log('Setting cookie:', {
      name,
      options: { ...defaultOptions, ...options },
      environment: process.env.NODE_ENV
    });
    
    return originalCookie.call(this, name, value, { ...defaultOptions, ...options });
  };
  next();
});

// Increase payload limits for image uploads
app.use(express.json({ limit: '150mb' }));
app.use(express.urlencoded({ extended: true, limit: '150mb' }));

// Add request logging middleware with more details
app.use((req, res, next) => {
  console.log('Incoming request:', {
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.path,
    origin: req.headers.origin,
    userAgent: req.headers['user-agent'],
    contentLength: req.headers['content-length'],
    contentType: req.headers['content-type'],
    host: req.headers.host,
    ip: req.ip,
    protocol: req.protocol,
    secure: req.secure
  });
  
  // Log response status
  res.on('finish', () => {
    console.log('Response sent:', {
      path: req.path,
      status: res.statusCode,
      contentLength: res.get('Content-Length'),
      timing: Date.now() - req._startTime
    });
  });
  
  req._startTime = Date.now();
  next();
});

// Add error handling middleware specifically for CORS errors
app.use((err, req, res, next) => {
  if (err.name === 'CORSError') {
    console.error('CORS Error:', {
      message: err.message,
      origin: req.headers.origin,
      method: req.method
    });
    return res.status(403).json({
      error: 'CORS error',
      message: 'Cross-Origin Request Blocked',
      details: err.message
    });
  }
  next(err);
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/listings', require('./routes/listings'));

// Serve frontend static files
if (process.env.NODE_ENV === 'production') {
  // Serve static files from the React app build directory
  app.use(express.static(path.join(__dirname, '../../frontend/dist')));

  // The "catchall" handler: for any request that doesn't
  // match one above, send back React's index.html file.
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../../frontend/dist/index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Something went wrong!' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});
