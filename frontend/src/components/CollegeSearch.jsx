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

const CollegeSearch = () => {
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [collegeImage, setCollegeImage] = useState(null);
  const theme = useTheme();

  useEffect(() => {
    const fetchCollegeImage = async () => {
      if (selectedCollege) {
        try {
          const response = await fetch(
            `https://api.unsplash.com/search/photos?query=${selectedCollege} university campus&orientation=landscape`,
            {
              headers: {
                Authorization: `Client-ID ${import.meta.env.VITE_UNSPLASH_API_KEY}`
              }
            }
          );
          const data = await response.json();
          if (data.results && data.results.length > 0) {
            setCollegeImage(data.results[0].urls.regular);
          }
        } catch (error) {
          console.error('Error fetching college image:', error);
        }
      } else {
        setCollegeImage(null);
      }
    };

    fetchCollegeImage();
  }, [selectedCollege]);

  const handleCollegeSelect = (event, newValue) => {
    setSelectedCollege(newValue);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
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

  return (
    <Box>
      {/* Hero Section */}
      <Box 
        sx={{ 
          position: 'relative',
          background: collegeImage 
            ? `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url(${collegeImage})`
            : `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: 'white',
          py: 8,
          mb: 6,
          transition: 'background-image 0.3s ease-in-out'
        }}
      >
        <Container maxWidth="md">
          <Fade in={!selectedCollege}>
            <Typography variant="h2" component="h1" gutterBottom align="center" sx={{ fontWeight: 'bold' }}>
              Your College Town Awaits
            </Typography>
          </Fade>
          
          <Fade in={!selectedCollege}>
            <Typography variant="h5" align="center" paragraph sx={{ mb: 4 }}>
              Whether you're looking for semester-long housing or a weekend getaway near campus
            </Typography>
          </Fade>

          <Fade in={selectedCollege}>
            <Typography variant="h3" component="h1" gutterBottom align="center" sx={{ fontWeight: 'bold' }}>
              {selectedCollege}
            </Typography>
          </Fade>
          
          <Paper 
            sx={{ 
              p: 2, 
              maxWidth: 600, 
              mx: 'auto', 
              borderRadius: 2,
              backgroundColor: 'rgba(255, 255, 255, 0.95)'
            }}
          >
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              centered
              sx={{ mb: 2 }}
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
            <Divider sx={{ mb: 2 }} />
            <Autocomplete
              options={colleges}
              onChange={handleCollegeSelect}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={tabValue === 0 ? "Search for your college" : "Find a college town to visit"}
                  variant="outlined"
                  placeholder="Start typing a college name..."
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <>
                        <SearchIcon color="action" sx={{ mr: 1 }} />
                        {params.InputProps.startAdornment}
                      </>
                    ),
                  }}
                />
              )}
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
                    <Typography variant="h6">Santa Barbara, CA</Typography>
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
                    <Typography variant="h6">Berkeley, CA</Typography>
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
                    <Typography variant="h6">Los Angeles, CA</Typography>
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
                <Typography variant="h6" gutterBottom>1. Search Location</Typography>
                <Typography>Find your ideal college town destination</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" gutterBottom>2. Choose Duration</Typography>
                <Typography>Select dates for short stays or entire semesters</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" gutterBottom>3. Browse Listings</Typography>
                <Typography>Compare prices, amenities, and locations</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" gutterBottom>4. Book & Enjoy</Typography>
                <Typography>Secure your stay and enjoy your college town experience</Typography>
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