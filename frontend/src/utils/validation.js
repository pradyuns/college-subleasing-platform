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