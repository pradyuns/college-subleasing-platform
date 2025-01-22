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
  Fade,
  IconButton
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
import RefreshIcon from '@mui/icons-material/Refresh';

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
    if (newValue) {
      const searchParams = new URLSearchParams(window.location.search);
      searchParams.set('college', encodeURIComponent(newValue));
      window.history.pushState({}, '', `${window.location.pathname}?${searchParams.toString()}`);
      setSelectedCollege(newValue);
    } else {
      window.history.pushState({}, '', window.location.pathname);
      setSelectedCollege(null);
    }
  };

  const handleTabChange = (event, newValue) => {
    if (newValue === 0) {
      // Check if we are already on the home page
      if (window.location.pathname === '/') {
        // Force a reload if already at home
        window.location.reload();
      } else {
        // Otherwise, navigate to home, causing a new page load
        window.location.href = window.location.origin;
      }
    } else {
      setTabValue(newValue);
    }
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
    window.location.href = window.location.origin;
  };
  

  const popularTowns = [
    {
      name: "Santa Barbara, CA",
      description: "Perfect for beach lovers and summer sessions at UCSB",
      image: "https://images.unsplash.com/photo-1597116615225-b8ff9c6e93ed?q=80&w=2970&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      college: "University of California, Santa Barbara"
    },
    {
      name: "Berkeley, CA",
      description: "Experience the vibrant Bay Area college culture",
      image: "https://images.unsplash.com/photo-1504283242485-c68c10b5dbb1?q=80&w=3174&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      college: "University of California, Berkeley"
    },
    {
      name: "Los Angeles, CA",
      description: "Stay near UCLA or USC in the heart of LA",
      image: "https://images.unsplash.com/photo-1515896769750-31548aa180ed?auto=format&fit=crop&q=80",
      college: "University of California, Los Angeles"
    }
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Box 
        sx={{ 
          position: 'relative',
          background: selectedCollege 
            ? `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url(${collegeImage})`
            : '#EDE7F6', // Light purple background
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          minHeight: selectedCollege ? '400px' : '600px',
          width: '100%',
          color: selectedCollege ? 'white' : 'text.primary',
          py: selectedCollege ? 8 : 12,
          mb: 6,
          display: 'flex',
          alignItems: 'center',
          transition: 'all 0.3s ease-in-out'
        }}
      >
        <Container maxWidth="md">
          {!selectedCollege ? (
            <>
              <Fade in={true}>
                <Typography 
                  variant="h1" 
                  component="h1" 
                  gutterBottom 
                  align="center" 
                  sx={{ 
                    fontWeight: 700,
                    fontSize: { xs: '2.5rem', md: '4rem' },
                    mb: 4,
                    color: '#7C3AED', // Darker vibrant purple
                    textShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}
                >
                  College Apartment Finder
                </Typography>
              </Fade>
              
              <Fade in={true}>
                <Typography 
                  variant="h4" 
                  align="center" 
                  paragraph 
                  sx={{ 
                    mb: 6,
                    fontWeight: 500,
                    color: '#6B7280', // Darker gray for better contrast
                    fontSize: { xs: '1.2rem', md: '1.5rem' },
                    lineHeight: 1.6
                  }}
                >
                  Whether you're looking for semester-long housing or a weekend getaway near campus
                </Typography>
              </Fade>
            </>
          ) : (
            <Fade in={true}>
              <Typography 
                variant="h2" 
                component="h1" 
                gutterBottom 
                align="center" 
                sx={{ 
                  fontWeight: 'bold',
                  fontSize: { xs: '2rem', md: '3.5rem' },
                  color: 'white',
                  mb: 4
                }}
              >
                {selectedCollege}
              </Typography>
            </Fade>
          )}

          <Paper 
            sx={{ 
              p: 4,
              maxWidth: 800,
              mx: 'auto', 
              borderRadius: 3,
              backgroundColor: 'rgba(255, 255, 255, 0.98)',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)'
            }}
          >
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              centered
              sx={{ 
                mb: 4,
                '& .MuiTab-root': {
                  fontSize: '1.1rem',
                  fontWeight: 500,
                  py: 2,
                  color: 'text.secondary',
                  '&.Mui-selected': {
                    color: 'primary.main'
                  }
                }
              }}
            >
              <Tab 
                icon={<HomeIcon />}
                label="Student Housing" 
                iconPosition="start"
              />
              <Tab 
                icon={<BeachAccessIcon />} 
                label="Vacation Stays" 
                iconPosition="start"
              />
            </Tabs>
            <Divider sx={{ mb: 4 }} />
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
                          sx={{ 
                            mr: 1, 
                            fontSize: '1.5rem',
                            color: 'primary.main'
                          }} 
                        />
                        {params.InputProps.startAdornment}
                      </>
                    ),
                  }}
                  InputLabelProps={{
                    sx: { fontSize: '1.1rem' }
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
                    py: 1.5
                  }
                }
              }}
            />
          </Paper>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ mb: 8 }}>
        <Typography 
          variant="h4" 
          align="center" 
          gutterBottom 
          sx={{ 
            mb: 6,
            fontWeight: 600,
            color: 'text.primary'
          }}
        >
          Why Choose Us?
        </Typography>
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card 
                sx={{ 
                  height: '100%', 
                  textAlign: 'center', 
                  p: 3,
                  transition: 'transform 0.2s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-8px)'
                  }
                }}
              >
                <CardContent>
                  <Box 
                    sx={{ 
                      mb: 3,
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      backgroundColor: 'primary.light',
                      mx: 'auto'
                    }}
                  >
                    {React.cloneElement(feature.icon, {
                      sx: { 
                        fontSize: 40,
                        color: 'primary.main'
                      }
                    })}
                  </Box>
                  <Typography 
                    variant="h6" 
                    gutterBottom
                    sx={{ 
                      fontWeight: 600,
                      mb: 2
                    }}
                  >
                    {feature.title}
                  </Typography>
                  <Typography 
                    variant="body1" 
                    color="text.secondary"
                    sx={{ lineHeight: 1.6 }}
                  >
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
            <Typography 
              variant="h4" 
              align="center" 
              gutterBottom 
              sx={{ 
                mb: 6,
                fontWeight: 600,
                color: 'text.primary'
              }}
            >
              Popular College Towns
            </Typography>
            <Grid container spacing={4}>
              {popularTowns.map((town, index) => (
                <Grid item xs={12} md={4} key={index}>
                  <Card 
                    sx={{ 
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'transform 0.2s ease-in-out',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        cursor: 'pointer'
                      }
                    }}
                    onClick={() => handleCollegeSelect(null, town.college)}
                  >
                    <Box
                      sx={{
                        position: 'relative',
                        height: 240,
                        overflow: 'hidden'
                      }}
                    >
                      <Box
                        component="img"
                        src={town.image}
                        alt={town.name}
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transition: 'transform 0.3s ease-in-out',
                          '&:hover': {
                            transform: 'scale(1.05)'
                          }
                        }}
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)',
                          padding: 2,
                          color: 'white'
                        }}
                      >
                        <Typography 
                          variant="h6"
                          sx={{ 
                            fontWeight: 600,
                            textShadow: '0 2px 4px rgba(0,0,0,0.2)'
                          }}
                        >
                          {town.name}
                        </Typography>
                      </Box>
                    </Box>
                    <CardContent sx={{ flexGrow: 1, bgcolor: 'white' }}>
                      <Typography 
                        variant="body1" 
                        color="text.secondary"
                        sx={{ 
                          lineHeight: 1.6,
                          mt: 1
                        }}
                      >
                        {town.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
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
