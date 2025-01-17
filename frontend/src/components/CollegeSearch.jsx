import React, { useState, useEffect } from 'react';
import { 
  Paper, 
  Autocomplete, 
  TextField, 
  Box, 
  Typography, 
  Container, 
  Grid, 
  Card, 
  CardContent,
  Button,
  useTheme,
  Tabs,
  Tab,
  Divider,
  Fade
} from '@mui/material';
import { colleges } from '../data/colleges';
import ListingsView from './ListingsView';
import SearchIcon from '@mui/icons-material/Search';
import SchoolIcon from '@mui/icons-material/School';
import SecurityIcon from '@mui/icons-material/Security';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import BeachAccessIcon from '@mui/icons-material/BeachAccess';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import HomeIcon from '@mui/icons-material/Home';
import { Link } from 'react-router-dom';
import CollegeTownChatbot from './CollegeTownChatbot';
import { getRandomCampusImage } from '../data/collegeImages';

const CollegeSearch = () => {
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [collegeImage, setCollegeImage] = useState(null);
  const theme = useTheme();

  // Read college from URL on mount
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const collegeParam = searchParams.get('college');
    if (collegeParam) {
      const decodedCollege = decodeURIComponent(collegeParam);
      // Only set if it's a valid college
      if (colleges.includes(decodedCollege)) {
        setSelectedCollege(decodedCollege);
      }
    }
  }, []);

  useEffect(() => {
    if (selectedCollege) {
      // Simply set a random campus image when a college is selected
      setCollegeImage(getRandomCampusImage());
    } else {
      setCollegeImage(null);
    }
  }, [selectedCollege]);

  const handleCollegeSelect = (event, newValue) => {
    setSelectedCollege(newValue);
    // Add college to URL and refresh page
    if (newValue) {
      const searchParams = new URLSearchParams(window.location.search);
      searchParams.set('college', encodeURIComponent(newValue));
      window.location.href = `${window.location.pathname}?${searchParams.toString()}`;
    } else {
      window.location.href = window.location.pathname;
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Updated filter function using includes()
  const filterColleges = (options, { inputValue }) => {
    const inputLower = inputValue.toLowerCase().trim();
    
    // If no input, return all options
    if (!inputLower) return options;

    // Filter colleges that include the input text
    return options.filter(option => {
      const collegeName = option.toLowerCase();
      
      // Special handling for "UC" colleges
      if (inputLower.startsWith('uc ')) {
        return collegeName.includes('university of california') && 
               collegeName.includes(inputLower.substring(3));
      }
      
      // Return all colleges that include the input text
      return collegeName.includes(inputLower);
    });
  };

  const features = [
    {
      icon: <SchoolIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      title: "Student Housing & Vacation Rentals",
      description: "Find perfect stays for both long-term student housing and short vacation trips"
    },
    {
      icon: <EventAvailableIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      title: "Flexible Duration",
      description: "Book for a week, a summer session, or an entire semester"
    },
    {
      icon: <SecurityIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      title: "Verified Listings",
      description: "All properties are verified to ensure safe and reliable housing options"
    }
  ];

  const handleHomeClick = () => {
    window.location.href = window.location.pathname;
  };

  return (
    <Box>
      {/* Hero Section */}
      <Box 
        sx={{ 
          position: 'relative',
          background: collegeImage 
            ? `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url(${collegeImage})`
            : theme.palette.primary.main,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          minHeight: '500px',
          width: '100%',
          color: 'white',
          py: 12,
          mb: 6,
          transition: 'all 0.3s ease-in-out'
        }}
      >
        <Container maxWidth="md">
          <Fade in={!selectedCollege}>
            <Typography 
              variant="h1" 
              component="h1" 
              gutterBottom 
              align="center" 
              sx={{ 
                fontWeight: 'bold',
                fontSize: { xs: '2.5rem', md: '4rem' },
                mb: 4
              }}
            >
              College Apartment Finder
            </Typography>
          </Fade>
          
          <Fade in={!selectedCollege}>
            <Typography 
              variant="h4" 
              align="center" 
              paragraph 
              sx={{ mb: 6 }}
            >
              Whether you're looking for semester-long housing or a weekend getaway near campus
            </Typography>
          </Fade>

          <Fade in={selectedCollege}>
            <Typography 
              variant="h2" 
              component="h1" 
              gutterBottom 
              align="center" 
              sx={{ 
                fontWeight: 'bold',
                fontSize: { xs: '2rem', md: '3.5rem' }
              }}
            >
              {selectedCollege}
            </Typography>
          </Fade>
          
          <Paper 
            sx={{ 
              p: 3,
              maxWidth: 800,
              mx: 'auto', 
              borderRadius: 3,
              backgroundColor: 'rgba(255, 255, 255, 0.95)'
            }}
          >
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              centered
              sx={{ mb: 3 }}
            >
              <Tab 
                icon={<HomeIcon />} 
                label="Student Housing" 
                iconPosition="start"
                sx={{ fontSize: '1.1rem', py: 2 }}
              />
              <Tab 
                icon={<BeachAccessIcon />} 
                label="Vacation Stays" 
                iconPosition="start"
                sx={{ fontSize: '1.1rem', py: 2 }}
              />
            </Tabs>
            <Divider sx={{ mb: 3 }} />
            <Autocomplete
              options={colleges}
              onChange={handleCollegeSelect}
              filterOptions={filterColleges}
              openOnFocus
              autoHighlight
              autoComplete
              disablePortal
              clearOnBlur={false}
              blurOnSelect={false}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={
                    tabValue === 0 
                      ? "Search for your college" 
                      : "Find a college town to visit"
                  }
                  variant="outlined"
                  placeholder="Start typing a college name..."
                  InputProps={{
                    ...params.InputProps,
                    sx: { 
                      fontSize: '1.2rem', 
                      py: 1,
                      '& .MuiAutocomplete-input': {
                        padding: '0.5rem 0 !important'
                      }
                    },
                    startAdornment: (
                      <>
                        <SearchIcon 
                          color="action" 
                          sx={{ mr: 1, fontSize: '1.5rem' }} 
                        />
                        {params.InputProps.startAdornment}
                      </>
                    ),
                  }}
                  InputLabelProps={{
                    sx: { fontSize: '1.1rem' }
                  }}
                  sx={{
                    '& .MuiAutocomplete-popper': {
                      marginTop: '0.5rem'
                    }
                  }}
                />
              )}
              PopperProps={{
                style: { width: 'fit-content', minWidth: '100%' },
                placement: 'bottom-start'
              }}
              ListboxProps={{
                sx: { 
                  maxHeight: '300px',
                  '& .MuiAutocomplete-option': {
                    fontSize: '1.1rem',
                    py: 1
                  }
                }
              }}
            />
          </Paper>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ mb: 8 }}>
        <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4 }}>
          Why Choose Us?
        </Typography>
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card sx={{ height: '100%', textAlign: 'center', boxShadow: 2 }}>
                <CardContent>
                  <Box sx={{ mb: 2 }}>
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Popular Destinations */}
      {!selectedCollege && (
        <Box sx={{ bgcolor: 'grey.100', py: 8, mb: 6 }}>
          <Container maxWidth="lg">
            <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4 }}>
              Popular College Towns
            </Typography>
            <Grid container spacing={4}>
              <Grid item xs={12} md={4}>
                <Card sx={{ height: '100%' }}>
                  <Box
                    sx={{
                      height: 200,
                      backgroundImage: 'url(https://source.unsplash.com/random/400x200/?santa-barbara)',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  />
                  <CardContent>
                    <Typography variant="h6">
                      Santa Barbara, CA
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Perfect for beach lovers and summer sessions at UCSB
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card sx={{ height: '100%' }}>
                  <Box
                    sx={{
                      height: 200,
                      backgroundImage: 'url(https://source.unsplash.com/random/400x200/?berkeley)',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  />
                  <CardContent>
                    <Typography variant="h6">
                      Berkeley, CA
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Experience the vibrant Bay Area college culture
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card sx={{ height: '100%' }}>
                  <Box
                    sx={{
                      height: 200,
                      backgroundImage: 'url(https://source.unsplash.com/random/400x200/?los-angeles)',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  />
                  <CardContent>
                    <Typography variant="h6">
                      Los Angeles, CA
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Stay near UCLA or USC in the heart of LA
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Container>
        </Box>
      )}

      {/* How It Works Section */}
      <Box sx={{ py: 8, mb: 6 }}>
        <Container maxWidth="lg">
          <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4 }}>
            How It Works
          </Typography>
          <Grid container spacing={4}>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" gutterBottom>
                  1. Search Location
                </Typography>
                <Typography>
                  Find your ideal college town destination
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" gutterBottom>
                  2. Choose Duration
                </Typography>
                <Typography>
                  Select dates for short stays or entire semesters
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" gutterBottom>
                  3. Browse Listings
                </Typography>
                <Typography>
                  Compare prices, amenities, and locations
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" gutterBottom>
                  4. Book & Enjoy
                </Typography>
                <Typography>
                  Secure your stay and enjoy your college town experience
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      {!selectedCollege && (
        <Container maxWidth="md" sx={{ textAlign: 'center', mb: 8 }}>
          <Typography variant="h5" gutterBottom>
            Have a Property Near Campus?
          </Typography>
          <Typography variant="body1" paragraph>
            List your property for student housing or short-term stays and reach thousands of visitors
          </Typography>
          <Button
            component={Link}
            to="/create-listing"
            variant="contained"
            size="large"
            sx={{ mt: 2 }}
          >
            List Your Property
          </Button>
        </Container>
      )}

      {/* Listings View */}
      {selectedCollege && <ListingsView selectedCollege={selectedCollege} />}

      {/* Add the chatbot */}
      <CollegeTownChatbot selectedCollege={selectedCollege} />
    </Box>
  );
};

export default CollegeSearch;
