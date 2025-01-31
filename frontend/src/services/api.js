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
    // Get the token from localStorage
    const user = localStorage.getItem('user');
    const token = user ? JSON.parse(user).token : null;
    
    console.log('Request Authentication:', {
      hasUser: !!user,
      hasToken: !!token,
      path: config.url
    });

    // Add token to headers if it exists
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    // For multipart/form-data, don't set Content-Type header
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
      
      // Add mobile-specific headers and configuration
      if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        config.headers['Accept'] = '*/*';
        // Remove unsafe headers
        // config.headers['Connection'] = 'keep-alive';
        // config.headers['Accept-Encoding'] = 'gzip, deflate, br';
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
      userAgent: navigator.userAgent,
      hasAuthHeader: !!config.headers['Authorization']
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
        timeout: error.config?.timeout,
        hasAuthHeader: !!error.config?.headers?.['Authorization']
      }
    };
    
    console.error('API Error:', errorDetails);

    // Handle authentication errors
    if (error.response?.status === 401) {
      console.error('Authentication error:', error.response.data);
      // Clear user data if token is invalid
      localStorage.removeItem('user');
      throw new Error('Please sign in again to continue');
    }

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
      
      // Save both user data and token
      const userData = {
        ...response.data.user,
        _id: response.data.user._id.toString(),
        token: response.data.token // Save the token with user data
      };
      
      console.log('Saving user data:', {
        ...userData,
        token: userData.token ? 'Token exists' : 'No token'
      });
      
      localStorage.setItem('user', JSON.stringify(userData));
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
        // Save both user data and token after registration
        const userData = {
          ...response.data.user,
          _id: response.data.user._id.toString(),
          token: response.data.token // Save the token with user data
        };
        
        console.log('Saving user data after registration:', {
          ...userData,
          token: userData.token ? 'Token exists' : 'No token'
        });
        
        localStorage.setItem('user', JSON.stringify(userData));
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
      console.log('User signed out successfully');
    } catch (error) {
      console.error('Error during sign out:', error);
      // Still remove user data even if logout request fails
      localStorage.removeItem('user');
    }
  },

  getCurrentUser: () => {
    try {
      const userData = localStorage.getItem('user');
      if (!userData) return null;
      
      const user = JSON.parse(userData);
      console.log('Current user data:', {
        ...user,
        token: user.token ? 'Token exists' : 'No token'
      });
      
      return user;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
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
      // Detailed logging of the request data
      console.log('=== Starting Listing Creation ===');
      console.log('Device Info:', {
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        vendor: navigator.vendor,
        connection: navigator.connection ? {
          type: navigator.connection.effectiveType,
          downlink: navigator.connection.downlink,
          rtt: navigator.connection.rtt
        } : 'Not available'
      });

      // Log FormData contents
      if (listingData instanceof FormData) {
        console.log('FormData Contents:');
        for (const [key, value] of listingData.entries()) {
          if (value instanceof File) {
            console.log(`File - ${key}:`, {
              name: value.name,
              type: value.type,
              size: `${(value.size / (1024 * 1024)).toFixed(2)}MB`,
              lastModified: new Date(value.lastModified).toISOString()
            });
          } else {
            console.log(`Field - ${key}:`, value);
          }
        }
      }

      // Pre-request validation
      if (listingData instanceof FormData) {
        const images = Array.from(listingData.getAll('images'));
        console.log('Image Validation:', {
          count: images.length,
          totalSize: images.reduce((sum, img) => sum + img.size, 0) / (1024 * 1024),
          types: images.map(img => img.type),
          names: images.map(img => img.name)
        });
      }

      console.log('Making API request to:', `${baseURL}/api/listings`);
      
      // Make the request with detailed tracking
      const response = await api.post('/api/listings', listingData, {
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log('Upload Progress:', {
            loaded: `${(progressEvent.loaded / (1024 * 1024)).toFixed(2)}MB`,
            total: `${(progressEvent.total / (1024 * 1024)).toFixed(2)}MB`,
            percent: `${percentCompleted}%`
          });
        }
      });

      console.log('Response received:', {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        data: response.data
      });

      if (response.data.listing) {
        console.log('Listing created successfully:', response.data.listing);
        return response.data;
      }

      console.error('Invalid response format:', response.data);
      throw new Error('Server response missing listing data');

    } catch (error) {
      console.error('=== Listing Creation Error ===');
      console.error('Error Type:', error.constructor.name);
      console.error('Error Message:', error.message);
      console.error('Stack Trace:', error.stack);

      // Network error details
      if (error.isAxiosError) {
        console.error('Axios Error Details:', {
          config: {
            url: error.config?.url,
            method: error.config?.method,
            headers: error.config?.headers,
            timeout: error.config?.timeout,
            baseURL: error.config?.baseURL
          },
          response: error.response ? {
            status: error.response.status,
            statusText: error.response.statusText,
            headers: error.response.headers,
            data: error.response.data
          } : 'No response received',
          request: error.request ? {
            responseURL: error.request.responseURL,
            status: error.request.status,
            statusText: error.request.statusText,
            responseType: error.request.responseType
          } : 'No request made'
        });
      }

      // Throw a more descriptive error
      if (!error.response) {
        throw new Error(`Network error: ${error.message}\nPlease check your connection and try again. If on cellular, try WiFi.`);
      }

      if (error.response?.status === 413) {
        throw new Error('The images are too large. Please try uploading smaller or fewer images.');
      }

      if (error.response?.status === 415) {
        throw new Error('Invalid file type. Please make sure all files are valid images.');
      }

      if (error.response?.status === 400) {
        throw new Error(`Bad request: ${error.response.data.message || 'Please check all fields and try again'}`);
      }

      if (error.response?.status === 500) {
        throw new Error(`Server error (${error.response.status}): ${error.response.data.message || 'Please try again in a few minutes'}`);
      }

      if (error.response?.data?.message) {
        throw new Error(`Server error: ${error.response.data.message}`);
      }

      throw new Error(`Upload failed (${error.message}). Please try again or contact support if the problem persists.`);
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