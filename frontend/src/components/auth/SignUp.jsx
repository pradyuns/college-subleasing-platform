import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Link,
  Container,
  Alert,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { validateEmail, validatePassword, validateName } from '../../utils/validation';
import { auth } from '../../services/api';
import PasswordStrengthIndicator from './PasswordStrengthIndicator';
import SocialAuth from './SocialAuth';

function SignUp() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    isStudent: false,
  });
  
  const [errors, setErrors] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    general: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {
      firstName: validateName(formData.firstName),
      lastName: validateName(formData.lastName),
      email: validateEmail(formData.email),
      password: validatePassword(formData.password),
      confirmPassword: '',
      general: ''
    };

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error !== '');
  };

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'isStudent' ? checked : value
    }));

    // Clear error when user starts typing
    setErrors(prev => ({
      ...prev,
      [name]: '',
      general: ''
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      setIsLoading(true);
      try {
        await auth.signUp(formData);
        navigate('/'); // Redirect to home page after successful signup
      } catch (error) {
        setErrors(prev => ({
          ...prev,
          general: error.message || 'An error occurred during sign up'
        }));
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 8, mb: 4 }}>
        <Paper elevation={3} sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Typography component="h1" variant="h5" gutterBottom>
            Create Account
          </Typography>
          
          {errors.general && (
            <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
              {errors.general}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%', mt: 1 }}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                margin="normal"
                required
                fullWidth
                name="firstName"
                label="First Name"
                autoFocus
                value={formData.firstName}
                onChange={handleChange}
                error={!!errors.firstName}
                helperText={errors.firstName}
                onBlur={() => {
                  const nameError = validateName(formData.firstName);
                  setErrors(prev => ({ ...prev, firstName: nameError }));
                }}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                name="lastName"
                label="Last Name"
                value={formData.lastName}
                onChange={handleChange}
                error={!!errors.lastName}
                helperText={errors.lastName}
                onBlur={() => {
                  const nameError = validateName(formData.lastName);
                  setErrors(prev => ({ ...prev, lastName: nameError }));
                }}
              />
            </Box>
            
            <TextField
              margin="normal"
              required
              fullWidth
              name="email"
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={!!errors.email}
              helperText={errors.email}
              onBlur={() => {
                const emailError = validateEmail(formData.email);
                setErrors(prev => ({ ...prev, email: emailError }));
              }}
            />
            
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              error={!!errors.password}
              helperText={errors.password}
              onBlur={() => {
                const passwordError = validatePassword(formData.password);
                setErrors(prev => ({ ...prev, password: passwordError }));
              }}
            />
            
            <PasswordStrengthIndicator password={formData.password} />
            
            <TextField
              margin="normal"
              required
              fullWidth
              name="confirmPassword"
              label="Confirm Password"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword}
              onBlur={() => {
                if (formData.password !== formData.confirmPassword) {
                  setErrors(prev => ({ ...prev, confirmPassword: 'Passwords do not match' }));
                }
              }}
            />

            <FormControlLabel
              control={
                <Checkbox
                  name="isStudent"
                  checked={formData.isStudent}
                  onChange={handleChange}
                  color="primary"
                />
              }
              label="I am a student"
            />
            
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={isLoading}
            >
              {isLoading ? 'Creating Account...' : 'Sign Up'}
            </Button>
            
            <SocialAuth />
            
            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Link 
                component="button"
                variant="body2" 
                onClick={() => navigate('/signin')}
              >
                Already have an account? Sign In
              </Link>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}

export default SignUp; 