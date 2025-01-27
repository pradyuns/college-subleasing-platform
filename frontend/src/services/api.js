import axios from 'axios';

// In production, use the full URL from environment variable
// In development, use the proxy setup
const baseURL = process.env.NODE_ENV === 'production'
  ? import.meta.env.VITE_API_URL
  : '';

console.log('API Base URL:', baseURL);
console.log('Environment:', process.env.NODE_ENV);

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN'
});

// Add request interceptor for debugging
api.interceptors.request.use(
  config => {
    console.log('Making request:', {
      url: config.url,
      method: config.method,
      headers: config.headers,
      data: config.data
    });
    return config;
  },
  error => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        headers: error.config?.headers
      }
    });
    return Promise.reject(error);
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
      // Set the correct content type header based on the data type
      const config = {
        headers: userData instanceof FormData ? 
          { 'Content-Type': 'multipart/form-data' } : 
          { 'Content-Type': 'application/json' }
      };

      const response = await api.post('/api/auth/register', userData, config);
      console.log('Sign up response:', response.data);
      
      if (response.data.user) {
        const user = {
          ...response.data.user,
          _id: response.data.user.id || response.data.user._id // Handle both id and _id
        };
        localStorage.setItem('user', JSON.stringify(user));
      }
      return response.data;
    } catch (error) {
      console.error('Sign up error:', error.response?.data || error);
      
      // If we have a user in the response, the signup was successful despite any other errors
      if (error.response?.data?.user) {
        const user = {
          ...error.response.data.user,
          _id: error.response.data.user.id || error.response.data.user._id
        };
        localStorage.setItem('user', JSON.stringify(user));
        return error.response.data;
      }
      
      // Handle specific error cases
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
      console.log('Creating listing with data:', listingData);
      const config = {
        headers: listingData instanceof FormData ? 
          { 'Content-Type': 'multipart/form-data' } : 
          { 'Content-Type': 'application/json' }
      };
      const response = await api.post('/api/listings', listingData, config);
      console.log('Create listing response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error creating listing:', error);
      throw new Error(error.response?.data?.message || 'Failed to create listing');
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