import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
  TextField,
  IconButton,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import BedIcon from '@mui/icons-material/Bed';
import BathtubIcon from '@mui/icons-material/Bathtub';
import TuneIcon from '@mui/icons-material/Tune';
import EditIcon from '@mui/icons-material/Edit';
import { colleges } from '../data/colleges';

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
  const { college } = useParams();
  const navigate = useNavigate();
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filteredListings, setFilteredListings] = useState([]);
  const [filters, setFilters] = useState({
    priceRange: [500, 3000],
    minPrice: '500',
    maxPrice: '3000',
    bedrooms: 'all',
    bathrooms: 'all',
    furnished: 'all',
    petsAllowed: 'all',
    distance: 2,
    dateRange: {
      start: null,
      end: null
    }
  });

  // Mock listings data with additional properties
  const listings = [
    {
      id: 1,
      title: 'Spacious Studio near Campus',
      price: 850,
      distance: 0.2,
      beds: 1,
      baths: 1,
      image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267',
      availability: 'Fall 2024',
      furnished: true,
      petsAllowed: true,
      description: 'Beautiful studio apartment with modern amenities...',
      amenities: ['Air Conditioning', 'In-unit Laundry', 'Dishwasher'],
      images: [
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267',
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688'
      ]
    },
    {
      id: 2,
      title: 'Modern 2BR Apartment',
      price: 1200,
      distance: 0.5,
      beds: 2,
      baths: 2,
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688',
      availability: 'Summer 2024',
      furnished: false,
      petsAllowed: false,
      description: 'Spacious 2-bedroom apartment with great views...',
      amenities: ['Parking', 'Gym', 'Pool'],
      images: [
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688',
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267'
      ]
    },
  ];

  // Filter logic
  useEffect(() => {
    const applyFilters = () => {
      return listings.filter(listing => {
        // Price filter
        if (listing.price < filters.priceRange[0] || listing.price > filters.priceRange[1]) {
          return false;
        }

        // Bedrooms filter
        if (filters.bedrooms !== 'all') {
          if (filters.bedrooms === 'studio' && listing.beds !== 0) return false;
          if (filters.bedrooms === '4' && listing.beds < 4) return false;
          if (filters.bedrooms !== 'studio' && filters.bedrooms !== '4' && 
              listing.beds !== parseInt(filters.bedrooms)) return false;
        }

        // Bathrooms filter
        if (filters.bathrooms !== 'all') {
          if (filters.bathrooms === '3' && listing.baths < 3) return false;
          if (filters.bathrooms !== '3' && listing.baths !== parseFloat(filters.bathrooms)) return false;
        }

        // Furnished filter
        if (filters.furnished !== 'all' && 
            listing.furnished !== (filters.furnished === 'yes')) {
          return false;
        }

        // Pets filter
        if (filters.petsAllowed !== 'all' && 
            listing.petsAllowed !== (filters.petsAllowed === 'yes')) {
          return false;
        }

        // Distance filter
        if (filters.distance < 10 && listing.distance > filters.distance) {
          return false;
        }

        // Date range filter
        if (filters.dateRange.start && filters.dateRange.end) {
          // Add your date filtering logic here based on your availability format
          // This is just a placeholder - implement based on your actual date format
          const availabilityDate = new Date(listing.availability);
          const startDate = new Date(filters.dateRange.start);
          const endDate = new Date(filters.dateRange.end);
          if (availabilityDate < startDate || availabilityDate > endDate) {
            return false;
          }
        }

        return true;
      });
    };

    setFilteredListings(applyFilters());
  }, [filters]);

  const handleListingClick = (listingId) => {
    navigate(`/listing/${listingId}`);
  };

  const handlePriceInputChange = (type, value) => {
    const numValue = value === '' ? 0 : Number(value);
    if (type === 'min') {
      setFilters(prev => ({
        ...prev,
        minPrice: value,
        priceRange: [numValue, prev.priceRange[1]]
      }));
    } else {
      setFilters(prev => ({
        ...prev,
        maxPrice: value,
        priceRange: [prev.priceRange[0], numValue]
      }));
    }
  };

  const handleSliderChange = (event, newValue) => {
    setFilters(prev => ({
      ...prev,
      priceRange: newValue,
      minPrice: newValue[0].toString(),
      maxPrice: newValue[1].toString()
    }));
  };

  const handleCollegeChange = (event) => {
    const newCollege = event.target.value;
    navigate(`/listings/${encodeURIComponent(newCollege)}`);
  };

  return (
    <Box sx={{ bgcolor: '#F8F8F8', minHeight: '100vh', pt: 8 }}>
      <Container maxWidth="lg">
        {/* College Info */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
              Listings near
            </Typography>
            <FormControl sx={{ minWidth: 200 }}>
              <Select
                value={decodeURIComponent(college)}
                onChange={handleCollegeChange}
                sx={{ 
                  fontWeight: 600,
                  fontSize: { xs: '1.5rem', md: '2rem' },
                  '& .MuiSelect-select': { py: 1 }
                }}
              >
                {colleges.map((c) => (
                  <MenuItem key={c} value={c}>{c}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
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
          {filteredListings.map((listing) => (
            <Grid item xs={12} sm={6} key={listing.id}>
              <ListingCard onClick={() => handleListingClick(listing.id)}>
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
                <Typography gutterBottom>Price Range (per month)</Typography>
                <Slider
                  value={filters.priceRange}
                  onChange={handleSliderChange}
                  valueLabelDisplay="auto"
                  min={0}
                  max={10000}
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
                <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                  <TextField
                    label="Min Price"
                    value={filters.minPrice}
                    onChange={(e) => handlePriceInputChange('min', e.target.value)}
                    type="number"
                    InputProps={{
                      startAdornment: '$',
                    }}
                    fullWidth
                  />
                  <TextField
                    label="Max Price"
                    value={filters.maxPrice}
                    onChange={(e) => handlePriceInputChange('max', e.target.value)}
                    type="number"
                    InputProps={{
                      startAdornment: '$',
                    }}
                    fullWidth
                  />
                </Stack>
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
                  <MenuItem value="3">3 Bedrooms</MenuItem>
                  <MenuItem value="4">4+ Bedrooms</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>Bathrooms</InputLabel>
                <Select
                  value={filters.bathrooms}
                  onChange={(e) => setFilters({ ...filters, bathrooms: e.target.value })}
                  label="Bathrooms"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="1">1 Bathroom</MenuItem>
                  <MenuItem value="1.5">1.5 Bathrooms</MenuItem>
                  <MenuItem value="2">2 Bathrooms</MenuItem>
                  <MenuItem value="2.5">2.5 Bathrooms</MenuItem>
                  <MenuItem value="3">3+ Bathrooms</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>Furnished</InputLabel>
                <Select
                  value={filters.furnished}
                  onChange={(e) => setFilters({ ...filters, furnished: e.target.value })}
                  label="Furnished"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="yes">Furnished</MenuItem>
                  <MenuItem value="no">Unfurnished</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>Pets Allowed</InputLabel>
                <Select
                  value={filters.petsAllowed}
                  onChange={(e) => setFilters({ ...filters, petsAllowed: e.target.value })}
                  label="Pets Allowed"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="yes">Yes</MenuItem>
                  <MenuItem value="no">No</MenuItem>
                </Select>
              </FormControl>

              <Box>
                <Typography gutterBottom>Distance from Campus (miles)</Typography>
                <Slider
                  value={filters.distance}
                  onChange={(e, newValue) => setFilters({ ...filters, distance: newValue })}
                  valueLabelDisplay="auto"
                  min={0}
                  max={15}
                  step={0.5}
                  marks={[
                    { value: 0, label: '0' },
                    { value: 5, label: '5' },
                    { value: 10, label: '10+' },
                  ]}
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

              <Box>
                <Typography gutterBottom>Lease Period</Typography>
                <Stack spacing={2}>
                  <TextField
                    label="Start Date"
                    type="date"
                    value={filters.dateRange.start || ''}
                    onChange={(e) => setFilters({
                      ...filters,
                      dateRange: { ...filters.dateRange, start: e.target.value }
                    })}
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                  />
                  <TextField
                    label="End Date"
                    type="date"
                    value={filters.dateRange.end || ''}
                    onChange={(e) => setFilters({
                      ...filters,
                      dateRange: { ...filters.dateRange, end: e.target.value }
                    })}
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                  />
                </Stack>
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