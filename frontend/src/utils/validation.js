// Email validation
export const validateEmail = (email) => {
  // Basic email format check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return 'Please enter a valid email address';
  }

  // Check for allowed email domains
  const allowedDomains = [
    'gmail.com',
    'yahoo.com',
    'outlook.com',
    'hotmail.com',
    'edu',
    'university.edu',
    'college.edu'
  ];

  const domain = email.split('@')[1];
  const isValidDomain = allowedDomains.some(allowedDomain => 
    domain.endsWith(allowedDomain)
  );

  if (!isValidDomain) {
    return 'Please use a valid email domain (gmail.com, yahoo.com, or .edu address)';
  }

  return '';
};

// Password validation
export const validatePassword = (password) => {
  if (password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one number';
  }
  if (!/[!@#$%^&*]/.test(password)) {
    return 'Password must contain at least one special character (!@#$%^&*)';
  }
  return '';
};

// Name validation
export const validateName = (name) => {
  if (name.length < 2) {
    return 'Name must be at least 2 characters long';
  }
  if (!/^[a-zA-Z\s-']+$/.test(name)) {
    return 'Name can only contain letters, spaces, hyphens, and apostrophes';
  }
  return '';
};

// Phone number validation
export const validatePhoneNumber = (phoneNumber) => {
  // Remove all non-numeric characters
  const cleaned = phoneNumber.replace(/\D/g, '');
  
  // Check if it's a valid US phone number (10 digits)
  if (cleaned.length !== 10) {
    return 'Please enter a valid 10-digit phone number';
  }
  
  return '';
};

// Price validation
export const validatePrice = (price) => {
  const numPrice = Number(price);
  
  if (isNaN(numPrice)) {
    return 'Please enter a valid number';
  }
  
  if (numPrice < 0) {
    return 'Price cannot be negative';
  }
  
  if (numPrice > 100000) {
    return 'Price seems unrealistic. Please verify';
  }
  
  return '';
};

// Format phone number for display
export const formatPhoneNumber = (phoneNumber) => {
  const cleaned = phoneNumber.replace(/\D/g, '');
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
  if (match) {
    return '(' + match[1] + ') ' + match[2] + '-' + match[3];
  }
  return phoneNumber;
};

// Title validation
export const validateTitle = (title) => {
  if (!title.trim()) {
    return 'Title is required';
  }
  
  const wordCount = title.trim().split(/\s+/).length;
  if (wordCount > 15) {
    return 'Title cannot exceed 15 words';
  }
  
  if (title.length > 100) {
    return 'Title cannot exceed 100 characters';
  }
  
  return '';
};

// Description validation
export const validateDescription = (description) => {
  if (!description.trim()) {
    return 'Description is required';
  }
  
  const wordCount = description.trim().split(/\s+/).length;
  if (wordCount > 100) {
    return 'Description cannot exceed 100 words';
  }
  
  if (description.length > 600) {
    return 'Description cannot exceed 600 characters';
  }
  
  return '';
}; 