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
    'Accept': 'application/json',
  },
  withCredentials: true,
  timeout: 300000, // 5 minute timeout for all uploads
  maxContentLength: 100 * 1024 * 1024, // 100MB max content length
  maxBodyLength: 100 * 1024 * 1024, // 100MB max body length
  decompress: true, // Enable compression
  validateStatus: status => status >= 200 && status < 500, // Don't reject on 4xx errors
});

// Add request interceptor for debugging
api.interceptors.request.use(
  config => {
    try {
      // Get the user data and validate token
      const userDataStr = localStorage.getItem('user');
      let token = null;
      
      if (userDataStr) {
        const userData = JSON.parse(userDataStr);
        token = userData.token || (userData.user && userData.user.token);
        
        // Log token details for debugging
        console.log('Token Validation:', {
          exists: !!token,
          type: typeof token,
          length: token ? token.length : 0,
          prefix: token ? token.substring(0, 10) + '...' : 'none'
        });
      }

      // Add token to headers if it exists
      if (token) {
        // Ensure token is properly formatted
        const formattedToken = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
        config.headers['Authorization'] = formattedToken;
        
        // Also add token to cookies if not already present
        if (!document.cookie.includes('token=')) {
          document.cookie = `token=${token}; path=/; secure; samesite=strict`;
        }
      }

      // For multipart/form-data, don't set Content-Type
      if (config.data instanceof FormData) {
        delete config.headers['Content-Type'];
        
        // For mobile uploads, add additional headers
        if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
          config.headers['Accept'] = '*/*';
          config.timeout = 600000; // 10 minutes
          config.maxContentLength = 150 * 1024 * 1024;
          config.maxBodyLength = 150 * 1024 * 1024;
        }
      }
      
      // Log request configuration
      console.log('Request Configuration:', {
        url: config.url,
        method: config.method,
        hasAuthHeader: !!config.headers['Authorization'],
        contentType: config.headers['Content-Type'],
        isFormData: config.data instanceof FormData,
        withCredentials: config.withCredentials,
        isMobile: /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
      });
      
      return config;
    } catch (error) {
      console.error('Request interceptor error:', error);
      return config;
    }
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
      
      if (!response.data || !response.data.token) {
        console.error('Invalid response structure - missing token:', response.data);
        throw new Error('Invalid response from server');
      }
      
      // Save user data with token
      const userData = {
        ...response.data.user,
        _id: response.data.user._id.toString(),
        token: response.data.token
      };
      
      // Validate token before saving
      if (!userData.token || typeof userData.token !== 'string') {
        throw new Error('Invalid token received from server');
      }
      
      console.log('Token received:', {
        exists: true,
        length: userData.token.length,
        prefix: userData.token.substring(0, 10) + '...'
      });
      
      // Set token in cookie
      document.cookie = `token=${userData.token}; path=/; secure; samesite=strict`;
      
      localStorage.setItem('user', JSON.stringify(userData));
      return response.data;
    } catch (error) {
      console.error('Sign in error:', error);
      localStorage.removeItem('user'); // Clear any partial data
      document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
      if (error.response?.status === 401) {
        throw new Error('Invalid email or password');
      }
      throw error;
    }
  },

  signUp: async (userData) => {
    try {
      console.log('Attempting sign up');
      const registerResponse = await api.post('/api/auth/register', userData);
      console.log('Sign up response:', registerResponse.data);
      
      if (!registerResponse.data || !registerResponse.data.user) {
        console.error('Invalid registration response:', registerResponse.data);
        throw new Error('Invalid response from server during registration');
      }
      
      // After successful registration, automatically sign in
      console.log('Registration successful, attempting automatic sign in');
      const signInResponse = await auth.signIn({
        email: userData.email,
        password: userData.password
      });
      
      console.log('Automatic sign in successful after registration');
      return signInResponse;
    } catch (error) {
      console.error('Sign up error:', error);
      localStorage.removeItem('user'); // Clear any partial data
      
      // Handle specific registration errors
      if (error.response?.status === 409) {
        throw new Error('This email is already registered. Please try signing in instead.');
      } else if (error.response?.status === 400) {
        throw new Error(error.response.data.message || 'Invalid registration data. Please check your information.');
      }
      
      throw error;
    }
  },

  signOut: async () => {
    try {
      // Get token before removing it
      const userData = localStorage.getItem('user');
      const token = userData ? JSON.parse(userData).token : null;
      
      if (token) {
        // Make the logout request with the token
        await api.post('/api/auth/logout', null, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
      }
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      // Always clear local storage
      localStorage.removeItem('user');
    }
  },

  getCurrentUser: () => {
    try {
      const userData = localStorage.getItem('user');
      if (!userData) return null;
      
      const user = JSON.parse(userData);
      
      // Validate token
      if (!user.token || typeof user.token !== 'string') {
        console.error('Invalid token in stored user data');
        localStorage.removeItem('user');
        return null;
      }
      
      console.log('Current user token:', {
        exists: true,
        length: user.token.length,
        prefix: user.token.substring(0, 10) + '...'
      });
      
      return user;
    } catch (error) {
      console.error('Error getting current user:', error);
      localStorage.removeItem('user');
      return null;
    }
  }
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