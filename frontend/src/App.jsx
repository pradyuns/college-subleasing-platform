import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Box, 
  Container,
  Stack,
  Avatar,
  Menu,
  MenuItem,
  IconButton
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import theme from './theme';
import CollegeSearch from './pages/CollegeSearch';
import SignIn from './pages/auth/SignIn';
import SignUp from './pages/auth/SignUp';
import CreateListing from './pages/CreateListing';
import ListingsView from './pages/ListingsView';
import ListingDetail from './pages/ListingDetail';
import CollegeTownChatbot from './components/CollegeTownChatbot';

const customTheme = createTheme({
  palette: {
    primary: {
      main: '#6B46C1', // Darker purple
      dark: '#553C9A',
      light: '#805AD5'
    }
  },
  components: {
    MuiButton: {
      styleOverrides: {
        contained: {
          backgroundColor: '#6B46C1',
          '&:hover': {
            backgroundColor: '#553C9A'
          }
        },
        text: {
          color: '#6B46C1',
          '&:hover': {
            backgroundColor: 'rgba(107, 70, 193, 0.1)'
          }
        }
      }
    }
  }
});

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is logged in on component mount
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
    setAnchorEl(null);
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  return (
    <ThemeProvider theme={customTheme}>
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
            <Container maxWidth="xl">
              <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>
                <Typography
                  variant="h6"
                  component={Link}
                  to="/"
                  sx={{
                    textDecoration: 'none',
                    color: 'primary.main',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                  }}
                >
                  <SchoolIcon />
                  College Housing
                </Typography>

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
                    onClick={() => {
                      window.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                      });
                    }}
                    sx={{ 
                      fontWeight: 600,
                      fontSize: '1rem',
                      '&:hover': {
                        backgroundColor: 'rgba(107, 70, 193, 0.1)'
                      }
                    }}
                  >
                    List Your Property
                  </Button>
                  {isAuthenticated ? (
                    <>
                      <IconButton onClick={handleProfileMenuOpen}>
                        <Avatar 
                          src={user?.profilePicture} 
                          alt={user?.name?.[0]?.toUpperCase() || 'U'}
                          sx={{ 
                            bgcolor: 'primary.main',
                            width: 40,
                            height: 40
                          }}
                        >
                          {user?.name?.[0]?.toUpperCase() || 'U'}
                        </Avatar>
                      </IconButton>
                      <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleProfileMenuClose}
                        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                      >
                        <MenuItem onClick={handleSignOut}>Sign Out</MenuItem>
                      </Menu>
                    </>
                  ) : (
                    <Stack direction="row" spacing={1}>
                      <Button
                        component={Link}
                        to="/signin"
                        variant="text"
                        color="primary"
                        sx={{ 
                          fontWeight: 600,
                          fontSize: '1rem'
                        }}
                      >
                        Sign In
                      </Button>
                      <Button
                        component={Link}
                        to="/signup"
                        variant="contained"
                        color="primary"
                        sx={{ 
                          fontWeight: 600,
                          fontSize: '1rem',
                          boxShadow: 'none',
                          '&:hover': {
                            boxShadow: 'none',
                            backgroundColor: '#553C9A'
                          }
                        }}
                      >
                        Sign Up
                      </Button>
                    </Stack>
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
              <Route path="/listings/:college" element={<ListingsView />} />
              <Route path="/create-listing" element={<CreateListing />} />
              <Route path="/listing/:id" element={<ListingDetail />} />
              <Route path="/signin" element={<SignIn setIsAuthenticated={setIsAuthenticated} setUser={setUser} />} />
              <Route path="/signup" element={<SignUp />} />
            </Routes>
          </Box>
          <CollegeTownChatbot />
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App; 