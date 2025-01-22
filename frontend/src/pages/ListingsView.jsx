import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  Drawer,
  Stack,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import BedIcon from '@mui/icons-material/Bed';
import BathtubIcon from '@mui/icons-material/Bathtub';
import TuneIcon from '@mui/icons-material/Tune';

// Styled components
const FiltersButton = styled(Button)({
  borderRadius: '20px',
  textTransform: 'none',
  border: '1px solid rgba(0, 0, 0, 0.12)',
  padding: '8px 20px',
  color: 'black',
  backgroundColor: 'white',
  '&:hover': {
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
  },
});

const ListingCard = styled(Card)({
  borderRadius: '12px',
  overflow: 'hidden',
  boxShadow: 'none',
  border: '1px solid rgba(0, 0, 0, 0.12)',
  height: '100%',
  cursor: 'pointer',
  '&:hover': {
    boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)',
  },
});

const ListingsView = () => {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    priceRange: [500, 3000],
    bedrooms: 'all',
    distance: 2,
  });

  // Mock listings data
  const listings = [
    {
      id: 1,
      title: 'Spacious Studio near Campus',
      price: 850,
      distance: 0.2,
      beds: 1,
      baths: 1,
      image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267',
      availability: 'Fall 2024'
    },
    {
      id: 2,
      title: 'Modern 2BR Apartment',
      price: 1200,
      distance: 0.5,
      beds: 2,
      baths: 2,
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688',
      availability: 'Summer 2024'
    },
  ];

  return (
    <Box sx={{ bgcolor: '#F8F8F8', minHeight: '100vh', pt: 8 }}>
      <Container maxWidth="lg">
        {/* College Info */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600, mb: 1 }}>
            Listings near [College Name]
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Find your perfect student housing near campus
          </Typography>
        </Box>

        {/* Filters Button */}
        <Box sx={{ mb: 3 }}>
          <FiltersButton
            onClick={() => setIsFiltersOpen(true)}
            startIcon={<TuneIcon />}
          >
            Filters
          </FiltersButton>
        </Box>

        {/* Listings Grid */}
        <Grid container spacing={3}>
          {listings.map((listing) => (
            <Grid item xs={12} sm={6} key={listing.id}>
              <ListingCard>
                <CardMedia
                  component="img"
                  height="240"
                  image={listing.image}
                  alt={listing.title}
                />
                <CardContent>
                  <Stack spacing={2}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="h6" sx={{ fontWeight: 500 }}>
                        {listing.title}
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#9747FF', fontWeight: 500 }}>
                        ${listing.price}/mo
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
                      <LocationOnIcon sx={{ mr: 0.5, fontSize: 20 }} />
                      <Typography variant="body2">
                        {listing.distance} miles to campus
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <BedIcon sx={{ mr: 0.5, fontSize: 20 }} />
                        <Typography variant="body2">
                          {listing.beds} {listing.beds === 1 ? 'Bed' : 'Beds'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <BathtubIcon sx={{ mr: 0.5, fontSize: 20 }} />
                        <Typography variant="body2">
                          {listing.baths} {listing.baths === 1 ? 'Bath' : 'Baths'}
                        </Typography>
                      </Box>
                    </Box>

                    <Typography variant="body2" color="text.secondary">
                      Available {listing.availability}
                    </Typography>
                  </Stack>
                </CardContent>
              </ListingCard>
            </Grid>
          ))}
        </Grid>

        {/* Filters Drawer */}
        <Drawer
          anchor="right"
          open={isFiltersOpen}
          onClose={() => setIsFiltersOpen(false)}
        >
          <Box sx={{ width: 320, p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 500 }}>
              Filters
            </Typography>
            
            <Stack spacing={3}>
              <Box>
                <Typography gutterBottom>Price Range</Typography>
                <Slider
                  value={filters.priceRange}
                  onChange={(e, newValue) => setFilters({ ...filters, priceRange: newValue })}
                  valueLabelDisplay="auto"
                  min={0}
                  max={5000}
                  step={100}
                  sx={{ 
                    color: '#9747FF',
                    '& .MuiSlider-thumb': {
                      '&:hover, &.Mui-focusVisible': {
                        boxShadow: '0 0 0 8px rgba(151, 71, 255, 0.16)',
                      },
                    },
                  }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    ${filters.priceRange[0]}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ${filters.priceRange[1]}
                  </Typography>
                </Box>
              </Box>

              <FormControl fullWidth>
                <InputLabel>Bedrooms</InputLabel>
                <Select
                  value={filters.bedrooms}
                  onChange={(e) => setFilters({ ...filters, bedrooms: e.target.value })}
                  label="Bedrooms"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="studio">Studio</MenuItem>
                  <MenuItem value="1">1 Bedroom</MenuItem>
                  <MenuItem value="2">2 Bedrooms</MenuItem>
                  <MenuItem value="3">3+ Bedrooms</MenuItem>
                </Select>
              </FormControl>

              <Box>
                <Typography gutterBottom>Distance from Campus (miles)</Typography>
                <Slider
                  value={filters.distance}
                  onChange={(e, newValue) => setFilters({ ...filters, distance: newValue })}
                  valueLabelDisplay="auto"
                  min={0}
                  max={10}
                  step={0.5}
                  sx={{
                    color: '#9747FF',
                    '& .MuiSlider-thumb': {
                      '&:hover, &.Mui-focusVisible': {
                        boxShadow: '0 0 0 8px rgba(151, 71, 255, 0.16)',
                      },
                    },
                  }}
                />
              </Box>

              <Button
                variant="contained"
                fullWidth
                onClick={() => setIsFiltersOpen(false)}
                sx={{
                  mt: 2,
                  bgcolor: '#9747FF',
                  '&:hover': {
                    bgcolor: '#8034FF',
                  },
                }}
              >
                Apply Filters
              </Button>
            </Stack>
          </Box>
        </Drawer>
      </Container>
    </Box>
  );
};

export default ListingsView; 