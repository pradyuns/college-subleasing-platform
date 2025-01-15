import React from 'react';
import { Box, LinearProgress, Typography } from '@mui/material';

const PasswordStrengthIndicator = ({ password }) => {
  const calculateStrength = () => {
    let strength = 0;
    if (password.length >= 8) strength += 20;
    if (/[A-Z]/.test(password)) strength += 20;
    if (/[a-z]/.test(password)) strength += 20;
    if (/[0-9]/.test(password)) strength += 20;
    if (/[!@#$%^&*]/.test(password)) strength += 20;
    return strength;
  };

  const getColor = (strength) => {
    if (strength <= 20) return 'error';
    if (strength <= 40) return 'warning';
    if (strength <= 60) return 'primary';
    return 'success';
  };

  const getLabel = (strength) => {
    if (strength <= 20) return 'Very Weak';
    if (strength <= 40) return 'Weak';
    if (strength <= 60) return 'Medium';
    if (strength <= 80) return 'Strong';
    return 'Very Strong';
  };

  const strength = calculateStrength();

  return (
    <Box sx={{ width: '100%', mt: 1 }}>
      <LinearProgress 
        variant="determinate" 
        value={strength} 
        color={getColor(strength)}
        sx={{ height: 8, borderRadius: 4 }}
      />
      <Typography 
        variant="caption" 
        color="text.secondary"
        sx={{ mt: 0.5, display: 'block' }}
      >
        Password Strength: {getLabel(strength)}
      </Typography>
    </Box>
  );
};

export default PasswordStrengthIndicator; 