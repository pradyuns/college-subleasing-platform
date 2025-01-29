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
    college: 'University of California, Santa Barbara',
    image: 'https://images.unsplash.com/photo-1597116615225-b8ff9c6e93ed?q=80&w=2970&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description: 'Perfect for beach lovers and summer sessions at UCSB'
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
            College Subleases 
          </Typography>
          <Typography 
            variant="h5" 
            align="center"
            color="text.secondary"
            sx={{ mb: 6 }}
          >
            Find student subleases for summer stays, semester stays, or short-term stays for campus events, game days, and graduation weekends.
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
              step: "3. Connect & Verify",
              description: "Chat with student hosts and verify all rental details before booking"
            },
            {
              step: "4. Book with Confidence",
              description: "Secure your stay with our verified student-to-student rental platform"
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

      {/* Chatbot Marketing Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography 
            variant="h4" 
            component="h2"
            sx={{ 
              mb: 2,
              fontWeight: 600
            }}
          >
            Meet Your College Town Guide
          </Typography>
          <Typography 
            variant="body1" 
            color="text.secondary"
            sx={{ mb: 4, maxWidth: '800px', mx: 'auto' }}
          >
            Our AI-powered chatbot knows everything about college towns. Get personalized recommendations for activities, restaurants, study spots, and more!
          </Typography>
        </Box>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Paper 
              elevation={0}
              sx={{ 
                p: 4,
                height: '100%',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                bgcolor: 'primary.main',
                color: 'white'
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Try Asking:
              </Typography>
              <Box component="ul" sx={{ pl: 2 }}>
                {[
                  "What are the best study spots at UC Davis?",
                  "Where do students hang out in Berkeley?",
                  "What are the most popular restaurants near UCLA?",
                  "Tell me about UCSB",
                  "What are fun weekend activities in Davis?"
                ].map((question, index) => (
                  <Typography 
                    component="li" 
                    key={index}
                    sx={{ 
                      mb: 1,
                      '&:last-child': { mb: 0 }
                    }}
                  >
                    {question}
                  </Typography>
                ))}
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper 
              elevation={0}
              sx={{ 
                p: 4,
                height: '100%',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'primary.main' }}>
                Why Use Our Chatbot?
              </Typography>
              <Grid container spacing={2}>
                {[
                  {
                    title: "Campus-Specific Knowledge",
                    description: "Get insights tailored to your college town"
                  },
                  {
                    title: "Local Recommendations",
                    description: "Discover hidden gems and popular spots"
                  },
                  {
                    title: "24/7 Availability",
                    description: "Get instant answers whenever you need them"
                  },
                  {
                    title: "Student-Focused",
                    description: "Information curated for college life"
                  }
                ].map((feature, index) => (
                  <Grid item xs={12} key={index}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {feature.title}
                    </Typography>
                    <Typography color="text.secondary">
                      {feature.description}
                    </Typography>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* FAQ Section */}
      <Box sx={{ bgcolor: 'grey.50', py: 8 }}>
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
              Get answers about student subleases and event stays
            </Typography>
          </Box>
          <Grid container spacing={3}>
            {[
              {
                question: "What types of stays are available?",
                answer: "We offer both long-term subleases for students and short-term rentals for campus events, game days, graduation weekends, and more."
              },
              {
                question: "How do short-term stays work?",
                answer: "Browse available rentals during your event dates, connect with student hosts, and book your stay. Perfect for parents visiting, game days, or campus events."
              },
              {
                question: "Are the listings verified?",
                answer: "Yes, all listings are posted by verified students and undergo our safety checks. We ensure transparent communication between hosts and guests."
              },
              {
                question: "What's included in a listing?",
                answer: "Listings include rental duration options, pricing (daily/monthly), amenities, distance to campus/stadium, event accessibility, and detailed photos."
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
