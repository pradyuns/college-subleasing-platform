import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Box, 
  Container,
  Stack
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import theme from './theme';
import CollegeSearch from './pages/CollegeSearch';
import SignIn from './pages/auth/SignIn';
import SignUp from './pages/auth/SignUp';
import CreateListing from './pages/CreateListing';
import ListingsView from './pages/ListingsView';
import ListingDetail from './pages/ListingDetail';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is logged in on component mount
    const user = localStorage.getItem('user');
    if (user) {
      setIsAuthenticated(true);
    }
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('user');
    setIsAuthenticated(false);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box 
          sx={{ 
            display: 'flex', 
            flexDirection: 'column',
            minHeight: '100vh'
          }}
        >
          <AppBar 
            position="fixed" 
            elevation={0}
            sx={{
              backdropFilter: 'blur(20px)',
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              borderBottom: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Container maxWidth="lg">
              <Toolbar 
                sx={{ 
                  py: 1,
                  gap: 2
                }}
              >
                <a 
                  href="/"
                  style={{ 
                    textDecoration: 'none', 
                    display: 'flex', 
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <SchoolIcon sx={{ color: 'primary.main', fontSize: '2rem' }} />
                  <Typography 
                    variant="h6" 
                    component="div" 
                    sx={{ 
                      fontWeight: 600,
                      color: 'primary.main',
                      fontSize: '1.5rem'
                    }}
                  >
                    College Housing
                  </Typography>
                </a>

                <Box sx={{ flexGrow: 1 }} />

                <Stack 
                  direction="row" 
                  spacing={2} 
                  alignItems="center"
                >
                  <Button
                    component={Link}
                    to="/create-listing"
                    variant="text"
                    color="primary"
                    sx={{ 
                      fontWeight: 500,
                      fontSize: '1rem'
                    }}
                  >
                    List Your Property
                  </Button>
                  {isAuthenticated ? (
                    <Button
                      onClick={handleSignOut}
                      variant="contained"
                      color="primary"
                      sx={{ 
                        fontWeight: 500,
                        fontSize: '1rem'
                      }}
                    >
                      Sign Out
                    </Button>
                  ) : (
                    <Button
                      component={Link}
                      to="/signin"
                      variant="contained"
                      color="primary"
                      sx={{ 
                        fontWeight: 500,
                        fontSize: '1rem'
                      }}
                    >
                      Sign In
                    </Button>
                  )}
                </Stack>
              </Toolbar>
            </Container>
          </AppBar>

          <Box 
            component="main" 
            sx={{ 
              flexGrow: 1,
              width: '100%',
              mt: '64px' // Add margin-top to account for fixed AppBar
            }}
          >
            <Routes>
              <Route path="/" element={<CollegeSearch />} />
              <Route path="/college/:collegeName" element={<ListingsView />} />
              <Route path="/create-listing" element={<CreateListing />} />
              <Route path="/listing/:id" element={<ListingDetail />} />
              <Route path="/sign-in" element={<SignIn />} />
              <Route path="/sign-up" element={<SignUp />} />
            </Routes>
          </Box>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App; 