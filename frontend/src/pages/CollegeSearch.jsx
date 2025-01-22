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
} from '@mui/material';
import { styled } from '@mui/material/styles';
import SchoolIcon from '@mui/icons-material/School';
import SearchIcon from '@mui/icons-material/Search';
import { colleges } from '../data/colleges';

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

const CollegeSearch = () => {
  const [selectedCollege, setSelectedCollege] = useState(null);
  const navigate = useNavigate();

  const handleCollegeSelect = (event, newValue) => {
    if (newValue) {
      navigate(`/college/${encodeURIComponent(newValue)}`);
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
    </Box>
  );
};

export default CollegeSearch;
