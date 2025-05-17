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
import ucDavisImage from '../assets/images/uc-davis-campus.jpg'; // Import the local image
import heroBackgroundImage from '../assets/images/background-sublease.jpg'; // Import hero background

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
    name: 'Davis, CA',
    college: 'University of California, Davis',
    image: ucDavisImage, // Use the imported image
    description: 'The ultimate college town: green, laid back, and friendly.'
  },
  {
    name: 'Berkeley, CA',
    college: 'University of California, Berkeley',
    image: 'https://images.unsplash.com/photo-1504283242485-c68c10b5dbb1?q=80&w=3174&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description: 'Experience the vibrant UC Berkeley campus life in the heart of the Bay Area'
  },
  {
    name: 'Los Angeles, CA',
    college: 'University of California, Los Angeles',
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
          position: 'relative', // For overlay positioning
          backgroundImage: `url(${heroBackgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          minHeight: '500px',
          display: 'flex',
          alignItems: 'center',
          py: 8,
          color: 'white' // Change default text color to white for better contrast on dark overlay
        }}
      >
        {/* Overlay */}
        <Box 
          sx={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent dark overlay
            zIndex: 1 // Ensure overlay is above background but below content
          }}
        />
        <Container maxWidth="md" sx={{ position: 'relative', zIndex: 2 }}> {/* Ensure content is above overlay */}
          <Typography 
            variant="h1" 
            align="center"
            sx={{ 
              fontSize: { xs: '2.5rem', md: '4rem' },
              fontWeight: 700,
              color: '#D1C4E9', // Lighter purple for better contrast on dark overlay
              mb: 3
            }}
          >
            College Sublease 
          </Typography>
          <Typography 
            variant="h5" 
            align="center"
            color="text.secondary"
            sx={{ mb: 6, color: 'grey.200' }} // Lighter grey for tagline
          >
            Discover student sublets for any need: summer, semester, or short stays for campus events.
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

          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <Button 
              variant="contained" 
              color="primary" 
              component={Link} 
              to="/create-listing"
              size="large"
            >
              List Your Property
            </Button>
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
              step: "1. Find Your Campus",
              description: "Search available rentals near your college - from semester subleases to weekend stays"
            },
            {
              step: "2. Choose Your Stay",
              description: "Filter by dates and duration - perfect for both long-term students and event visitors"
            },
            {
              step: "3. Connect Directly",
              description: "Message property owners directly to discuss details and arrange your stay"
            }
          ].map((step, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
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

      {/* Popular College Towns Section */}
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
          Why Choose Our Platform?
        </Typography>
        <Grid container spacing={4}>
          {[
            {
              title: "Flexible Stay Options",
              description: "From semester-long subleases to weekend stays for special events and game days"
            },
            {
              title: "Student-to-Student Network",
              description: "Connect directly with student hosts who understand campus life and local events"
            },
            {
              title: "Verified Listings & Safety",
              description: "All rentals are verified and posted by current students for peace of mind"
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

      {/* FAQ Section */}
      <Box sx={{ bgcolor: 'grey.50', py: 8, mt: { xs: 0, md: -4 } }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography 
              variant="h4" 
              component="h2"
              sx={{ 
                mb: 2,
                fontWeight: 600
              }}
            >
              Frequently Asked Questions
            </Typography>
            <Typography 
              variant="body1" 
              color="text.secondary"
              sx={{ mb: 4 }}
            >
              Quick answers to your top questions about finding and booking student stays.
            </Typography>
          </Box>
          <Grid container spacing={3}>
            {[
              {
                question: "What kind of stays can I find?",
                answer: "Find everything from semester-long student subleases to short-term rentals for game days, graduation, or any campus event."
              },
              {
                question: "How do I book a short-term stay?",
                answer: "Easily browse rentals for your event dates, connect directly with student hosts, and arrange your stay. Ideal for visiting family, attending games, or campus happenings."
              },
              {
                question: "What details are in a listing?",
                answer: "Each listing provides key details: stay duration options, daily/monthly pricing, amenities, campus proximity, event access info, and plenty of photos."
              },
              {
                question: "How do I contact a student host?",
                answer: "Once you find a listing you\'re interested in, the host\'s contact details (usually email or phone number) will be available for you to reach out, ask questions, and coordinate your stay directly."
              }
            ].map((faq, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Paper 
                  elevation={0}
                  sx={{ 
                    p: 3,
                    height: '100%',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2
                  }}
                >
                  <Typography 
                    variant="h6"
                    gutterBottom
                    sx={{ fontWeight: 600, color: 'primary.main' }}
                  >
                    {faq.question}
                  </Typography>
                  <Typography color="text.secondary">
                    {faq.answer}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default CollegeSearch;
