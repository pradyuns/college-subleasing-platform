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

const OpenAI = require('openai');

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

    // In production, allow all origins
    if (process.env.NODE_ENV === 'production') {
      console.log('Production mode: allowing all origins');
      return callback(null, true);
    }

    // In development, check against allowedOrigins
    if (allowedOrigins.includes(origin)) {
      console.log('Origin explicitly allowed:', origin);
      return callback(null, true);
    }

    // For any other origin, still allow in development
    console.log('Allowing origin in development:', origin);
    return callback(null, true);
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
  maxAge: 600, // Increase preflight cache to 10 minutes
  preflightContinue: false,
  optionsSuccessStatus: 204
}));

// Add CORS preflight handler
app.options('*', cors());

// Add headers to all responses
app.use((req, res, next) => {
  // Allow all origins in production
  if (process.env.NODE_ENV === 'production') {
    res.header('Access-Control-Allow-Origin', req.headers.origin);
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

// Initialize OpenAI with configuration
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  timeout: 30000, // 30 second timeout
  maxRetries: 3
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/listings', require('./routes/listings'));

// Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      console.error('Invalid messages format:', messages);
      return res.status(400).json({ error: 'Invalid messages format' });
    }

    console.log('Processing chat request:', {
      messageCount: messages.length,
      lastMessage: messages[messages.length - 1]
    });

    // Ensure we have the system message at the start
    const systemMessage = {
      role: "system",
      content: "You are a helpful college town assistant. Only answer questions related to colleges, student housing, campus life, local activities, food spots, and events around colleges. If a question is not related to colleges or student life, politely explain that you can only help with college-related topics."
    };

    // Combine system message with conversation history
    const fullMessages = [systemMessage, ...messages];

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: fullMessages,
      max_tokens: 500,
      temperature: 0.7,
    });

    const response = completion.choices[0].message.content;
    console.log('Chat response generated:', {
      messageLength: response.length,
      preview: response.substring(0, 100)
    });

    res.json({ response });
  } catch (error) {
    console.error('OpenAI API error:', {
      name: error.name,
      message: error.message,
      status: error.status,
      stack: error.stack
    });
    
    if (error.response?.status === 401) {
      return res.status(500).json({ error: 'OpenAI API key is invalid or missing' });
    }
    
    res.status(500).json({ error: 'Failed to get response from AI' });
  }
});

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
