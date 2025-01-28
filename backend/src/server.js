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
  'http://localhost:3001'
].filter(Boolean);

console.log('Allowed Origins:', allowedOrigins);

app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) === -1) {
      console.log('Origin not allowed:', origin);
      var msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie', 'X-Requested-With'],
  exposedHeaders: ['set-cookie']
}));

// Enable pre-flight requests for all routes
app.options('*', cors());

app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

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
    console.log('Received chat request:', {
      messageCount: req.body.messages?.length,
      environment: process.env.NODE_ENV
    });
    
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Invalid messages format' });
    }

    if (!process.env.OPENAI_API_KEY) {
      console.error('OpenAI API key is not configured');
      return res.status(500).json({ error: 'Chat service is not configured' });
    }

    // Ensure we have the system message at the start
    const systemMessage = {
      role: "system",
      content: "You are a helpful college town assistant. Only answer questions related to colleges, student housing, campus life, local activities, food spots, and events around colleges. If a question is not related to colleges or student life, politely explain that you can only help with college-related topics."
    };

    // Combine system message with conversation history
    const fullMessages = [systemMessage, ...messages];

    console.log('Sending to OpenAI:', {
      messageCount: fullMessages.length,
      model: "gpt-3.5-turbo"
    });

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: fullMessages,
      max_tokens: 500,
      temperature: 0.7,
    });

    console.log('OpenAI response received:', {
      status: 'success',
      messageLength: completion.choices[0].message.content.length
    });

    res.json({ response: completion.choices[0].message.content });
  } catch (error) {
    console.error('OpenAI API error:', {
      message: error.message,
      type: error.type,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
    
    // Handle specific OpenAI error types
    if (error.type === 'invalid_request_error') {
      return res.status(400).json({ error: 'Invalid request to AI service' });
    } else if (error.type === 'api_connection_error') {
      return res.status(503).json({ error: 'Unable to connect to AI service' });
    } else if (error.type === 'rate_limit_error') {
      return res.status(429).json({ error: 'Too many requests to AI service' });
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
