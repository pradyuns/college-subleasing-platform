import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  TextField,
  Autocomplete,
  Grid,
  Paper,
  Button,
  Card,
  CardMedia,
  CardContent,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import SchoolIcon from '@mui/icons-material/School';
import SearchIcon from '@mui/icons-material/Search';
import { colleges } from '../data/colleges';
import { Link } from 'react-router-dom';

// Styled components
const SearchTextField = styled(TextField)({
  '& .MuiOutlinedInput-root': {
    borderRadius: '30px',
    height: '56px',
    backgroundColor: 'white',
    '& fieldset': {
      borderColor: 'rgba(0, 0, 0, 0.12)',
    },
  },
});

const popularTowns = [
  {
    name: 'Santa Barbara, CA',
    college: 'University of California-Santa Barbara',
    image: 'https://images.unsplash.com/photo-1597116615225-b8ff9c6e93ed?q=80&w=2970&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description: 'Perfect for beach lovers and summer sessions at UCSB'
  },
  {
    name: 'Berkeley, CA',
    college: 'University of California-Berkeley',
    image: 'https://images.unsplash.com/photo-1504283242485-c68c10b5dbb1?q=80&w=3174&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description: 'Experience the vibrant Bay Area college culture'
  },
  {
    name: 'Los Angeles, CA',
    college: 'University of California-Los Angeles',
    image: 'https://plus.unsplash.com/premium_photo-1725408106567-a77bd9beff7c?q=80&w=2970&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description: 'Stay near UCLA in the heart of LA'
  }
];

const CollegeSearch = () => {
  const [selectedCollege, setSelectedCollege] = useState(null);
  const navigate = useNavigate();

  const handleCollegeSelect = (event, newValue) => {
    if (newValue) {
      navigate(`/listings/${encodeURIComponent(newValue)}`);
    }
  };

  return (
    <Box>
      {/* Hero Section */}
      <Box 
        sx={{ 
          bgcolor: '#EDE7F6',
          minHeight: '500px',
          display: 'flex',
          alignItems: 'center',
          py: 8
        }}
      >
        <Container maxWidth="md">
          <Typography 
            variant="h1" 
            align="center"
            sx={{ 
              fontSize: { xs: '2.5rem', md: '4rem' },
              fontWeight: 700,
              color: '#7C3AED',
              mb: 3
            }}
          >
            College Apartment Finder
          </Typography>
          <Typography 
            variant="h5" 
            align="center"
            color="text.secondary"
            sx={{ mb: 6 }}
          >
            Whether you're looking for semester-long housing or a weekend getaway near campus
          </Typography>

          <Paper 
            elevation={0}
            sx={{ 
              p: 3,
              maxWidth: 600,
              mx: 'auto',
              borderRadius: 3,
              bgcolor: 'rgba(255, 255, 255, 0.9)'
            }}
          >
            <Autocomplete
              options={colleges}
              onChange={handleCollegeSelect}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Search for your college..."
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <>
                        <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />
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

      {/* Why Choose Us Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography 
          variant="h4" 
          align="center"
          sx={{ 
            fontWeight: 600,
            mb: 6
          }}
        >
          Why Choose Us?
        </Typography>
        <Grid container spacing={4}>
          {[
            {
              title: "Student Housing & Vacation Rentals",
              description: "Find perfect stays for both long-term student housing and short vacation trips"
            },
            {
              title: "Flexible Duration",
              description: "Book for a week, a summer session, or an entire semester"
            },
            {
              title: "Verified Listings",
              description: "All properties are verified to ensure safe and reliable housing options"
            }
          ].map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Paper 
                elevation={0}
                sx={{ 
                  p: 3,
                  height: '100%',
                  textAlign: 'center',
                  border: '1px solid',
                  borderColor: 'divider',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)'
                  }
                }}
              >
                <Typography 
                  variant="h6"
                  gutterBottom
                  sx={{ fontWeight: 600 }}
                >
                  {feature.title}
                </Typography>
                <Typography color="text.secondary">
                  {feature.description}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Box sx={{ py: 8, backgroundColor: 'grey.50' }}>
        <Container maxWidth="lg">
          <Typography 
            variant="h4" 
            component="h2" 
            align="center" 
            sx={{ 
              mb: 4,
              fontWeight: 600,
              color: 'text.primary'
            }}
          >
            Popular College Towns
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                md: 'repeat(3, 1fr)'
              },
              gap: 4
            }}
          >
            {popularTowns.map((town) => (
              <Card
                key={town.name}
                onClick={() => navigate(`/listings/${encodeURIComponent(town.college)}`)}
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    cursor: 'pointer'
                  }
                }}
              >
                <CardMedia
                  component="img"
                  height="200"
                  image={town.image}
                  alt={town.name}
                  sx={{
                    position: 'relative',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: '50%',
                      background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%)'
                    }
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 16,
                    left: 16,
                    color: 'white',
                    zIndex: 1
                  }}
                >
                  <Typography variant="h6" component="h3" sx={{ fontWeight: 600 }}>
                    {town.name}
                  </Typography>
                </Box>
                <CardContent>
                  <Typography variant="body2" color="text.secondary">
                    {town.description}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Container>
      </Box>

      {/* How It Works Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography 
          variant="h4" 
          component="h2" 
          align="center"
          sx={{ 
            mb: 6,
            fontWeight: 600
          }}
        >
          How It Works
        </Typography>
        <Grid container spacing={4}>
          {[
            {
              step: "1. Search Location",
              description: "Find your ideal college town destination"
            },
            {
              step: "2. Choose Duration",
              description: "Select dates for short stays or entire semesters"
            },
            {
              step: "3. Browse Listings",
              description: "Compare prices, amenities, and locations"
            },
            {
              step: "4. Book & Enjoy",
              description: "Secure your stay and enjoy your college town experience"
            }
          ].map((step, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography 
                  variant="h6" 
                  gutterBottom
                  sx={{ 
                    fontWeight: 600,
                    color: 'primary.main'
                  }}
                >
                  {step.step}
                </Typography>
                <Typography 
                  variant="body1"
                  color="text.secondary"
                  sx={{ maxWidth: '200px', mx: 'auto' }}
                >
                  {step.description}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Property Listing CTA */}
      <Box sx={{ bgcolor: 'grey.50', py: 8 }}>
        <Container maxWidth="md">
          <Box sx={{ textAlign: 'center' }}>
            <Typography 
              variant="h4" 
              component="h2"
              sx={{ 
                mb: 2,
                fontWeight: 600
              }}
            >
              Have a Property Near Campus?
            </Typography>
            <Typography 
              variant="body1" 
              color="text.secondary"
              sx={{ mb: 4 }}
            >
              List your property for student housing or short-term stays and reach thousands of visitors
            </Typography>
            <Button
              component={Link}
              to="/create-listing"
              variant="contained"
              color="primary"
              size="large"
              onClick={() => {
                window.scrollTo({
                  top: 0,
                  behavior: 'smooth'
                });
              }}
              sx={{ 
                borderRadius: '28px',
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                fontWeight: 600,
                textTransform: 'none'
              }}
            >
              List Your Property
            </Button>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default CollegeSearch;
