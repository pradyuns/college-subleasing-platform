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

app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) {
      console.log('Request with no origin allowed (mobile)');
      return callback(null, true);
    }

    // Allow all origins in production
    if (process.env.NODE_ENV === 'production') {
      console.log('Production mode: allowing origin:', origin);
      return callback(null, true);
    }

    // For development, check against allowed origins
    if (allowedOrigins.indexOf(origin) !== -1 || !origin) {
      return callback(null, true);
    }

    console.log('Origin allowed:', origin);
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
    'Cache-Control',
    'Content-Length'
  ],
  exposedHeaders: ['set-cookie']
}));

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

// Increase payload limit for image uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Add request logging middleware
app.use((req, res, next) => {
  console.log('Incoming request:', {
    method: req.method,
    path: req.path,
    origin: req.headers.origin,
    userAgent: req.headers['user-agent'],
    contentLength: req.headers['content-length'],
    contentType: req.headers['content-type']
  });
  next();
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
