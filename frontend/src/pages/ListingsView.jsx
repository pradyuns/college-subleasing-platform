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
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar
} from '@mui/material';
import { styled } from '@mui/material/styles';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import BedIcon from '@mui/icons-material/Bed';
import BathtubIcon from '@mui/icons-material/Bathtub';
import TuneIcon from '@mui/icons-material/Tune';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import ListingDetail from './ListingDetail';
import { colleges } from '../data/colleges';
import { api, auth, listings as listingsApi } from '../services/api';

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

const initialFiltersState = {
  priceRange: [0, 10000],
  minPrice: '0',
  maxPrice: '10000',
  bedrooms: 'all',
  bathrooms: 'all',
  furnished: 'all',
  petsAllowed: 'all',
  genderPreference: 'all',
  leaseTermType: 'all',
  distance: 15,
  dateRange: {
    start: null,
    end: null
  },
  addressSearch: ''
};

const ListingsView = () => {
  const { college } = useParams();
  const navigate = useNavigate();
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filteredListings, setFilteredListings] = useState([]);
  const [listings, setListings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedListing, setSelectedListing] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [activeFilters, setActiveFilters] = useState(initialFiltersState);

  // Fetch listings from backend
  useEffect(() => {
    const fetchListings = async () => {
      try {
        setIsLoading(true);
        setError('');
        console.log('Fetching listings for college:', decodeURIComponent(college));
        const data = await listingsApi.getListingsByCollege(decodeURIComponent(college));
        console.log('Received listings:', data);
        setListings(data);
        setFilteredListings(data);
      } catch (err) {
        console.error('Error in ListingsView:', err);
        setError(err.message || 'Failed to fetch listings');
        setListings([]);
        setFilteredListings([]);
      } finally {
        setIsLoading(false);
      }
    };

    if (college) {
      fetchListings();
    }
  }, [college]);

  useEffect(() => {
    const user = auth.getCurrentUser();
    console.log('Setting current user:', user);
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  // Filter logic
  useEffect(() => {
    const applyFilters = () => {
      return listings.filter(listing => {
        // Apply address search filter
        if (activeFilters.addressSearch) {
          const searchLower = activeFilters.addressSearch.toLowerCase();
          if (!listing.address.toLowerCase().includes(searchLower)) {
            return false;
          }
        }

        // Price filter
        const price = listing.monthlyPrice || listing.nightlyPrice || 0;
        if (price < activeFilters.priceRange[0] || price > activeFilters.priceRange[1]) {
          return false;
        }

        // Bedrooms filter
        if (activeFilters.bedrooms !== 'all') {
          const bedroomCount = listing.bedrooms; // Assuming listing.bedrooms is already a number
          const filterSelection = activeFilters.bedrooms;

          if (filterSelection === 'studio') {
            if (bedroomCount !== 0) { return false; }
          } else {
            const minBedrooms = parseInt(filterSelection); // Converts "1", "2", "3", "4" to numbers
            // If filterSelection was something else that parseInts to NaN, 
            // or if bedroomCount is less than the minimum required.
            if (isNaN(minBedrooms) || bedroomCount < minBedrooms) {
              return false;
            }
          }
        }

        // Bathrooms filter
        if (activeFilters.bathrooms !== 'all') {
          const bathroomCount = listing.bathrooms; // Assuming listing.bathrooms is already a number
          const filterSelection = activeFilters.bathrooms;
          const minBathrooms = parseFloat(filterSelection); // Converts "1", "1.5", etc. to numbers

          // If filterSelection was something that parseFloat to NaN (e.g. an unexpected string)
          // or if bathroomCount is less than the minimum required.
          if (isNaN(minBathrooms) || bathroomCount < minBathrooms) {
            return false;
          }
        }

        // Distance filter
        const distance = parseFloat(listing.distanceFromCampus);
        if (distance > activeFilters.distance) {
          return false;
        }

        // Date range filter
        if (activeFilters.dateRange.start && activeFilters.dateRange.end) {
          const availableFrom = new Date(listing.availableFrom);
          const availableTo = new Date(listing.availableTo);
          const filterStart = new Date(activeFilters.dateRange.start);
          const filterEnd = new Date(activeFilters.dateRange.end);
          
          if (availableFrom > filterEnd || availableTo < filterStart) {
            return false;
          }
        }

        // Furnished filter
        if (activeFilters.furnished !== 'all') {
          const isFurnished = listing.amenities && listing.amenities.furnished;
          if (activeFilters.furnished === 'yes' && !isFurnished) {
            return false;
          }
          if (activeFilters.furnished === 'no' && isFurnished) {
            return false;
          }
        }

        // Pets Allowed filter
        if (activeFilters.petsAllowed !== 'all') {
          const arePetsAllowed = listing.amenities && listing.amenities.pets_allowed;
          if (activeFilters.petsAllowed === 'yes' && !arePetsAllowed) {
            return false;
          }
          if (activeFilters.petsAllowed === 'no' && arePetsAllowed) {
            return false;
          }
        }

        // Gender Preference filter
        if (activeFilters.genderPreference !== 'all') {
          if (listing.genderPreference !== activeFilters.genderPreference) {
            return false;
          }
        }

        // Lease Term Type filter
        if (activeFilters.leaseTermType !== 'all') {
          if (activeFilters.leaseTermType === 'monthly') {
            if (!listing.monthlyPrice) { // If monthly is selected, listing must have a monthly price
              return false;
            }
          } else if (activeFilters.leaseTermType === 'nightly') {
            if (!listing.nightlyPrice) { // If nightly is selected, listing must have a nightly price
              return false;
            }
          }
        }

        return true;
      });
    };

    const filteredResults = applyFilters();
    setFilteredListings(filteredResults);
  }, [activeFilters, listings]);

  const handleListingClick = (listing) => {
    console.log('Current User ID:', currentUser?._id);
    console.log('Selected Listing Owner ID:', listing.owner?._id);
    console.log('Owner ID Match:', currentUser?._id === listing.owner?._id);
    setSelectedListing(listing);
    setIsDetailOpen(true);
  };

  const handleDetailClose = () => {
    setIsDetailOpen(false);
    setSelectedListing(null);
  };

  const handlePriceInputChange = (type, value) => {
    const numValue = value === '' ? 0 : Number(value);
    if (type === 'min') {
      setActiveFilters(prev => ({
        ...prev,
        minPrice: value,
        priceRange: [numValue, prev.priceRange[1]]
      }));
    } else {
      setActiveFilters(prev => ({
        ...prev,
        maxPrice: value,
        priceRange: [prev.priceRange[0], numValue]
      }));
    }
  };

  const handleSliderChange = (event, newValue) => {
    setActiveFilters(prev => ({
      ...prev,
      priceRange: newValue,
      minPrice: newValue[0].toString(),
      maxPrice: newValue[1].toString()
    }));
  };

  const handleCollegeChange = (event) => {
    const newCollege = event.target.value;
    setError(''); // Clear any existing errors
    navigate(`/listings/${encodeURIComponent(newCollege)}`);
  };

  const handleDeleteListing = async (listingId) => {
    try {
      await listingsApi.delete(listingId);
      setSnackbarMessage('Listing deleted successfully');
      setSnackbarOpen(true);
      setIsDetailOpen(false);
      // Refresh the listings
      const data = await listingsApi.getListingsByCollege(college);
      setListings(data);
      setFilteredListings(data);
    } catch (error) {
      console.error('Error deleting listing:', error);
      setSnackbarMessage(error.message || 'Error deleting listing');
      setSnackbarOpen(true);
    }
  };

  const handleApplyFilters = () => {
    setActiveFilters(activeFilters);
    setIsFiltersOpen(false);
  };

  const handleResetFilters = () => {
    setActiveFilters(initialFiltersState);
    // Optionally, you might want to close the drawer after resetting
    // setIsFiltersOpen(false); 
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

        {/* Filters Button and Address Search */}
        <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center' }}>
          <FiltersButton
            onClick={() => setIsFiltersOpen(true)}
            startIcon={<TuneIcon />}
          >
            Filters
          </FiltersButton>
          
          <TextField
            placeholder="Search by address..."
            value={activeFilters.addressSearch}
            onChange={(e) => setActiveFilters({ ...activeFilters, addressSearch: e.target.value })}
            sx={{
              flexGrow: 1,
              maxWidth: 400,
              '& .MuiOutlinedInput-root': {
                borderRadius: '20px',
                backgroundColor: 'white',
              }
            }}
            InputProps={{
              startAdornment: (
                <LocationOnIcon sx={{ color: 'text.secondary', mr: 1 }} />
              ),
            }}
          />
        </Box>

        {/* Loading and Error States */}
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress />
          </Box>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Listings Grid */}
        {!isLoading && !error && (
          <Grid container spacing={3}>
            {filteredListings.length === 0 ? (
              <Grid item xs={12}>
                <Typography variant="h6" align="center" color="text.secondary">
                  No listings found matching your criteria
                </Typography>
              </Grid>
            ) : (
              filteredListings.map((listing) => (
                <Grid item xs={12} sm={6} key={listing._id}>
                  <ListingCard onClick={() => handleListingClick(listing)}>
                    <CardMedia
                      component="img"
                      height="240"
                      image={listing.images[0]}
                      alt={listing.title}
                    />
                    <CardContent>
                      <Stack spacing={2}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="h6" sx={{ fontWeight: 500 }}>
                            {listing.title}
                          </Typography>
                          <Typography variant="h6" sx={{ color: '#9747FF', fontWeight: 500 }}>
                            ${listing.monthlyPrice}/mo
                          </Typography>
                        </Box>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
                          <LocationOnIcon sx={{ mr: 0.5, fontSize: 20 }} />
                          <Typography variant="body2">
                            {listing.distanceFromCampus} miles to campus
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', gap: 3 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <BedIcon sx={{ mr: 0.5, fontSize: 20 }} />
                            <Typography variant="body2">
                              {listing.bedrooms} {listing.bedrooms === 1 ? 'Bed' : 'Beds'}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <BathtubIcon sx={{ mr: 0.5, fontSize: 20 }} />
                            <Typography variant="body2">
                              {listing.bathrooms} {listing.bathrooms === 1 ? 'Bath' : 'Baths'}
                            </Typography>
                          </Box>
                        </Box>

                        <Typography variant="body2" color="text.secondary">
                          Available {new Date(listing.availableFrom).toLocaleDateString()}
                        </Typography>
                      </Stack>
                    </CardContent>
                  </ListingCard>
                </Grid>
              ))
            )}
          </Grid>
        )}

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
              <TextField
                fullWidth
                label="Search by Address"
                value={activeFilters.addressSearch}
                onChange={(e) => setActiveFilters({ ...activeFilters, addressSearch: e.target.value })}
                placeholder="Enter address..."
                InputProps={{
                  startAdornment: (
                    <LocationOnIcon sx={{ color: 'text.secondary', mr: 1 }} />
                  ),
                }}
              />

              <Box>
                <Typography gutterBottom>Price Range (per month)</Typography>
                <Slider
                  value={activeFilters.priceRange}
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
                    value={activeFilters.minPrice}
                    onChange={(e) => handlePriceInputChange('min', e.target.value)}
                    type="number"
                    InputProps={{
                      startAdornment: '$',
                    }}
                    fullWidth
                  />
                  <TextField
                    label="Max Price"
                    value={activeFilters.maxPrice}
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
                  value={activeFilters.bedrooms}
                  onChange={(e) => setActiveFilters({ ...activeFilters, bedrooms: e.target.value })}
                  label="Bedrooms"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="studio">Studio</MenuItem>
                  <MenuItem value="1">1+ Bedroom</MenuItem>
                  <MenuItem value="2">2+ Bedrooms</MenuItem>
                  <MenuItem value="3">3+ Bedrooms</MenuItem>
                  <MenuItem value="4">4+ Bedrooms</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>Bathrooms</InputLabel>
                <Select
                  value={activeFilters.bathrooms}
                  onChange={(e) => setActiveFilters({ ...activeFilters, bathrooms: e.target.value })}
                  label="Bathrooms"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="1">1+ Bathroom</MenuItem>
                  <MenuItem value="1.5">1.5+ Bathrooms</MenuItem>
                  <MenuItem value="2">2+ Bathrooms</MenuItem>
                  <MenuItem value="2.5">2.5+ Bathrooms</MenuItem>
                  <MenuItem value="3">3+ Bathrooms</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>Furnished</InputLabel>
                <Select
                  value={activeFilters.furnished}
                  onChange={(e) => setActiveFilters({ ...activeFilters, furnished: e.target.value })}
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
                  value={activeFilters.petsAllowed}
                  onChange={(e) => setActiveFilters({ ...activeFilters, petsAllowed: e.target.value })}
                  label="Pets Allowed"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="yes">Yes</MenuItem>
                  <MenuItem value="no">No</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>Gender Preference</InputLabel>
                <Select
                  value={activeFilters.genderPreference}
                  onChange={(e) => setActiveFilters({ ...activeFilters, genderPreference: e.target.value })}
                  label="Gender Preference"
                >
                  <MenuItem value="all">All Genders</MenuItem>
                  <MenuItem value="male">Male</MenuItem>
                  <MenuItem value="female">Female</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>Lease Term Type</InputLabel>
                <Select
                  value={activeFilters.leaseTermType}
                  onChange={(e) => setActiveFilters({ ...activeFilters, leaseTermType: e.target.value })}
                  label="Lease Term Type"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="monthly">Monthly</MenuItem>
                  <MenuItem value="nightly">Nightly</MenuItem>
                </Select>
              </FormControl>

              <Box>
                <Typography gutterBottom>Distance from Campus (miles)</Typography>
                <Slider
                  value={activeFilters.distance}
                  onChange={(e, newValue) => setActiveFilters({ ...activeFilters, distance: newValue })}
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
                    value={activeFilters.dateRange.start || ''}
                    onChange={(e) => setActiveFilters({
                      ...activeFilters,
                      dateRange: { ...activeFilters.dateRange, start: e.target.value }
                    })}
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                  />
                  <TextField
                    label="End Date"
                    type="date"
                    value={activeFilters.dateRange.end || ''}
                    onChange={(e) => setActiveFilters({
                      ...activeFilters,
                      dateRange: { ...activeFilters.dateRange, end: e.target.value }
                    })}
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                  />
                </Stack>
              </Box>

              <Button
                variant="contained"
                fullWidth
                onClick={handleApplyFilters}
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
              <Button
                variant="outlined"
                fullWidth
                onClick={handleResetFilters}
                sx={{
                  mt: 1,
                  // Add any specific styling for the reset button if needed
                }}
              >
                Reset Filters
              </Button>
            </Stack>
          </Box>
        </Drawer>

        {/* Listing Detail */}
        {selectedListing && (
          <ListingDetail
            open={isDetailOpen}
            onClose={handleDetailClose}
            listing={selectedListing}
            onDelete={currentUser?._id === selectedListing.owner?._id ? 
              () => handleDeleteListing(selectedListing._id) : 
              undefined}
          />
        )}

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={6000}
          onClose={() => setSnackbarOpen(false)}
          message={snackbarMessage}
          action={
            <IconButton
              size="small"
              aria-label="close"
              color="inherit"
              onClick={() => setSnackbarOpen(false)}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          }
        />
      </Container>
    </Box>
  );
};

export default ListingsView; 