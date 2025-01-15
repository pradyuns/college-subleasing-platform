import React from 'react';
import { Box, Button, Divider, Typography } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import FacebookIcon from '@mui/icons-material/Facebook';
import SchoolIcon from '@mui/icons-material/School';

const SocialAuth = () => {
  const handleGoogleSignIn = () => {
    // TODO: Implement Google Sign In
    console.log('Google Sign In');
  };

  const handleFacebookSignIn = () => {
    // TODO: Implement Facebook Sign In
    console.log('Facebook Sign In');
  };

  const handleSchoolSignIn = () => {
    // TODO: Implement School Email Sign In
    console.log('School Sign In');
  };

  return (
    <Box sx={{ width: '100%', mt: 2 }}>
      <Divider sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          OR
        </Typography>
      </Divider>
      
      <Button
        fullWidth
        variant="outlined"
        startIcon={<GoogleIcon />}
        onClick={handleGoogleSignIn}
        sx={{ mb: 1 }}
      >
        Continue with Google
      </Button>
      
      <Button
        fullWidth
        variant="outlined"
        startIcon={<FacebookIcon />}
        onClick={handleFacebookSignIn}
        sx={{ mb: 1 }}
      >
        Continue with Facebook
      </Button>
      
      <Button
        fullWidth
        variant="outlined"
        startIcon={<SchoolIcon />}
        onClick={handleSchoolSignIn}
      >
        Sign in with School Email
      </Button>
    </Box>
  );
};

export default SocialAuth; 