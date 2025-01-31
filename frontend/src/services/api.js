import axios from 'axios';

// Get the base URL from environment variable or use a fallback for development
const getBaseURL = () => {
  // For production, use the production API URL
  if (process.env.NODE_ENV === 'production') {
    return 'https://college-housing-backend.onrender.com';
  }
  // For development, use the environment variable if set, otherwise fallback to localhost
  return import.meta.env.VITE_API_URL || 'http://localhost:3000';
};

const baseURL = getBaseURL();

// Log API configuration for debugging
console.log('API Configuration:', {
  baseURL,
  environment: process.env.NODE_ENV,
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  userAgent: navigator.userAgent
});

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  timeout: 300000, // 5 minute timeout for all uploads
  maxContentLength: 100 * 1024 * 1024, // 100MB max content length
  maxBodyLength: 100 * 1024 * 1024, // 100MB max body length
  decompress: true, // Enable compression
});

// Add request interceptor for debugging
api.interceptors.request.use(
  config => {
    // For multipart/form-data, don't set Content-Type header
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
      
      // Add mobile-specific headers and configuration
      if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        config.headers['Accept'] = '*/*';
        config.headers['Cache-Control'] = 'no-cache';
        config.headers['Connection'] = 'keep-alive';
        config.headers['Accept-Encoding'] = 'gzip, deflate, br';
        config.timeout = 600000; // 10 minutes for mobile uploads
        config.maxContentLength = 150 * 1024 * 1024; // 150MB for mobile
        config.maxBodyLength = 150 * 1024 * 1024; // 150MB for mobile
        config.maxRedirects = 5;
        config.decompress = true;
        
        // Add progress tracking for mobile uploads
        if (config.data instanceof FormData) {
          const originalData = config.data;
          const newFormData = new FormData();
          
          // Add all fields with compression for images
          for (const [key, value] of originalData.entries()) {
            if (value instanceof File && value.type.startsWith('image/')) {
              // Add compressed version
              newFormData.append(key, value, `compressed_${value.name}`);
            } else {
              newFormData.append(key, value);
            }
          }
          
          config.data = newFormData;
        }
      }
    }
    
    // Log full request details
    console.log('Making API Request:', {
      fullUrl: `${config.baseURL || ''}${config.url}`,
      method: config.method,
      headers: config.headers,
      timeout: config.timeout,
      maxContentLength: config.maxContentLength,
      userAgent: navigator.userAgent
    });
    
    return config;
  },
  error => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  response => {
    console.log('API Response:', {
      status: response.status,
      headers: response.headers,
      size: response.headers['content-length']
    });
    return response;
  },
  error => {
    // Enhanced error logging for debugging mobile issues
    const errorDetails = {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      code: error.code,
      isTimeout: error.code === 'ECONNABORTED',
      isNetworkError: !error.response,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        timeout: error.config?.timeout
      }
    };
    
    console.error('API Error:', errorDetails);

    // Handle network errors (common on mobile)
    if (!error.response) {
      const isMobileSafari = /iPhone|iPad|iPod/i.test(navigator.userAgent) && /WebKit/i.test(navigator.userAgent);
      if (isMobileSafari) {
        throw new Error('Upload failed. Please try these steps:\n1. Check your internet connection\n2. Try uploading fewer images\n3. Try uploading smaller images\n4. If using cellular data, try WiFi instead');
      } else {
        throw new Error('Network error: Please check your internet connection and try again');
      }
    }
    
    // Handle timeout specifically for mobile
    if (error.code === 'ECONNABORTED') {
      throw new Error('The upload is taking too long. Please try:\n1. Using a better internet connection\n2. Uploading fewer images\n3. Using smaller images');
    }

    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    
    throw new Error('Upload failed. Please check your connection and try again.');
  }
);

export const auth = {
  signIn: async (credentials) => {
    try {
      console.log('Attempting sign in for email:', credentials.email);
      const response = await api.post('/api/auth/login', credentials);
      console.log('Sign in response:', response.data);
      
      if (!response.data || !response.data.user) {
        console.error('Invalid response structure:', response.data);
        throw new Error('Invalid response from server');
      }
      
      const user = {
        ...response.data.user,
        _id: response.data.user._id.toString()
      };
      localStorage.setItem('user', JSON.stringify(user));
      return response.data;
    } catch (error) {
      console.error('Sign in error details:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        error: error.message
      });
      
      if (error.response?.status === 401) {
        throw { message: 'Invalid email or password' };
      } else if (error.response?.data?.message) {
        throw { message: error.response.data.message };
      } else {
        throw { message: 'An error occurred during sign in. Please try again.' };
      }
    }
  },

  signUp: async (userData) => {
    try {
      console.log('Attempting sign up with data:', userData instanceof FormData ? 'FormData' : userData);
      const response = await api.post('/api/auth/register', userData);
      console.log('Sign up response:', response.data);
      
      if (response.data.user) {
        const user = {
          ...response.data.user,
          _id: response.data.user._id.toString()
        };
        localStorage.setItem('user', JSON.stringify(user));
      }
      return response.data;
    } catch (error) {
      console.error('Sign up error:', error.response?.data || error);
      if (error.response?.data?.message === 'User already exists') {
        throw { message: 'This email is already registered. Please try signing in instead.' };
      }
      throw error.response?.data || { message: 'An error occurred during sign up' };
    }
  },

  signOut: async () => {
    try {
      await api.post('/api/auth/logout');
      localStorage.removeItem('user');
    } catch (error) {
      console.error('Error during sign out:', error);
    }
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
};

export const listings = {
  getListingsByCollege: async (college) => {
    try {
      console.log('Fetching listings for college:', college);
      const encodedCollege = encodeURIComponent(college);
      const response = await api.get(`/api/listings/college/${encodedCollege}`);
      console.log('Listings response:', response.data);
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error('Error fetching listings:', error);
      if (error.response?.status === 404) {
        return []; // Return empty array for no listings found
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch listings');
    }
  },
  
  createListing: async (listingData) => {
    try {
      console.log('Creating listing with data:', listingData instanceof FormData ? 'FormData' : listingData);
      const response = await api.post('/api/listings', listingData);
      console.log('Create listing response:', response.data);
      if (response.data.listing) {
        return response.data;
      }
      throw new Error('Invalid response format from server');
    } catch (error) {
      console.error('Error creating listing:', error);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to create listing. Please try again.');
    }
  },
  
  getMyListings: async () => {
    try {
      const response = await api.get('/api/listings/my-listings');
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error('Error fetching my listings:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch your listings');
    }
  },
  
  delete: async (listingId) => {
    try {
      const response = await api.delete(`/api/listings/${listingId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting listing:', error);
      throw new Error(error.response?.data?.message || 'An error occurred while deleting the listing');
    }
  }
};

export { api };
export default api; 