import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppBar, Toolbar, Typography, Button, Container, Box } from '@mui/material';
import SignIn from './components/auth/SignIn';
import SignUp from './components/auth/SignUp';

const theme = createTheme({
  palette: {
    primary: {
      main: '#9575cd', // Light purple
      light: '#c7a4ff',
      dark: '#65499c',
    },
    secondary: {
      main: '#7986cb',
      light: '#aab6fe',
      dark: '#49599a',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ flexGrow: 1 }}>
          <AppBar position="static">
            <Toolbar>
              <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                College Apartment Finder
              </Typography>
              <Button color="inherit" href="/signin">Sign In</Button>
              <Button color="inherit" href="/signup">Sign Up</Button>
            </Toolbar>
          </AppBar>
          <Container>
            <Routes>
              <Route path="/signin" element={<SignIn />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/" element={
                <Box sx={{ mt: 4, textAlign: 'center' }}>
                  <Typography variant="h4" gutterBottom>
                    Welcome to College Apartment Finder
                  </Typography>
                  <Typography variant="subtitle1">
                    Find your perfect college apartment today!
                  </Typography>
                </Box>
              } />
            </Routes>
          </Container>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App; 