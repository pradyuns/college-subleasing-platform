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
  timeout: 120000, // 2 minute timeout for mobile uploads
  maxContentLength: 50 * 1024 * 1024, // 50MB max content length
  maxBodyLength: 50 * 1024 * 1024, // 50MB max body length
});

// Add request interceptor for debugging
api.interceptors.request.use(
  config => {
    // For multipart/form-data, don't set Content-Type header
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
      
      // Add mobile-specific headers
      if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        config.headers['Accept'] = '*/*';
        config.headers['Cache-Control'] = 'no-cache';
        // Increase timeout for mobile uploads
        config.timeout = 180000; // 3 minutes
      }
    }
    
    // Log full request details
    console.log('Making API Request:', {
      fullUrl: `${config.baseURL || ''}${config.url}`,
      method: config.method,
      headers: config.headers,
      data: config.data instanceof FormData 
        ? 'FormData: ' + Array.from(config.data.entries()).map(([key]) => key).join(', ')
        : config.data,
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
      data: response.data,
      headers: response.headers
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
      config: {
        url: error.config?.url,
        method: error.config?.method,
        baseURL: error.config?.baseURL,
        timeout: error.config?.timeout,
        headers: error.config?.headers
      }
    };
    
    console.error('API Error:', errorDetails);

    // Handle network errors (common on mobile)
    if (!error.response) {
      const isMobileSafari = /iPhone|iPad|iPod/i.test(navigator.userAgent) && /WebKit/i.test(navigator.userAgent);
      if (isMobileSafari) {
        throw new Error('The request could not be completed. Please check your connection and try again. If the problem persists, try using a smaller image or fewer images.');
      } else {
        throw new Error('Network error: Please check your internet connection and try again');
      }
    }
    
    // Handle timeout specifically for mobile
    if (error.code === 'ECONNABORTED') {
      throw new Error('The upload is taking too long. Please try with smaller images or fewer images.');
    }

    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    
    throw new Error('Failed to complete the request. Please try again.');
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