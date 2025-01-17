import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { ThemeProvider, CssBaseline, AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import AddHomeIcon from '@mui/icons-material/AddHome';
import theme from './theme';
import SignIn from './components/SignIn';
import SignUp from './components/SignUp';
import CreateListing from './components/CreateListing';
import CollegeSearch from './components/CollegeSearch';
import { auth } from './services/api';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
  }, []);

  const handleSignOut = async () => {
    try {
      await auth.signOut();
      localStorage.removeItem('user');
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const handleHomeClick = () => {
    window.location.reload();
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AppBar position="static">
          <Toolbar>
            <Typography 
              variant="h6" 
              component="a"
              href="/"
              onClick={handleHomeClick}
              sx={{ 
                flexGrow: 1, 
                textDecoration: 'none', 
                color: 'inherit',
                cursor: 'pointer'
              }}
            >
              College Housing
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              {isAuthenticated ? (
                <>
                  <Button
                    component={Link}
                    to="/create-listing"
                    color="inherit"
                    startIcon={<AddHomeIcon />}
                  >
                    List Your Property
                  </Button>
                  <Button
                    color="inherit"
                    onClick={handleSignOut}
                  >
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Button component={Link} to="/signin" color="inherit">
                    Sign In
                  </Button>
                  <Button component={Link} to="/signup" color="inherit">
                    Sign Up
                  </Button>
                </>
              )}
            </Box>
          </Toolbar>
        </AppBar>

        <Routes>
          <Route path="/" element={<CollegeSearch />} />
          <Route path="/signin" element={<SignIn setIsAuthenticated={setIsAuthenticated} />} />
          <Route path="/signup" element={<SignUp setIsAuthenticated={setIsAuthenticated} />} />
          <Route path="/create-listing" element={<CreateListing />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App; 