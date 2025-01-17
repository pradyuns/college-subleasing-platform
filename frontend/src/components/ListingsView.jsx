import React, { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Container,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  TextField,
  InputAdornment,
  CardActionArea,
  CircularProgress
} from '@mui/material';
import ListingDetail from './ListingDetail';

const ListingsView = ({ selectedCollege }) => {
  const [selectedListing, setSelectedListing] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    priceRange: [0, 5000],
    bedrooms: 'all',
    sortBy: 'price',
    radius: 20
  });

  useEffect(() => {
    const fetchListings = async () => {
      try {
        setLoading(true);
        const response = await fetch(`http://localhost:3000/api/listings/college/${encodeURIComponent(selectedCollege)}`);
        if (!response.ok) {
          throw new Error('Failed to fetch listings');
        }
        const data = await response.json();
        setListings(data);
        setError(null);
      } catch (err) {
        setError('Error fetching listings. Please try again later.');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    if (selectedCollege) {
      fetchListings();
    }
  }, [selectedCollege]);

  const handleDelete = async (listingId) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:3000/api/listings/${listingId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        setSelectedListing(null);
        setListings(prevListings => prevListings.filter(listing => listing._id !== listingId));
      } else {
        const error = await response.text();
        alert(`Error deleting listing: ${error}`);
      }
    } catch (error) {
      alert(`Error deleting listing: ${error.message}`);
    }
  };

  const handlePriceRangeChange = (event, newValue) => {
    setFilters(prev => ({
      ...prev,
      priceRange: newValue
    }));
  };

  const handleMinPriceChange = (event) => {
    const minPrice = event.target.value === '' ? 0 : Number(event.target.value);
    setFilters(prev => ({
      ...prev,
      priceRange: [minPrice, prev.priceRange[1]]
    }));
  };

  const handleMaxPriceChange = (event) => {
    const maxPrice = event.target.value === '' ? 5000 : Number(event.target.value);
    setFilters(prev => ({
      ...prev,
      priceRange: [prev.priceRange[0], maxPrice]
    }));
  };

  const handleRadiusChange = (event, newValue) => {
    setFilters(prev => ({
      ...prev,
      radius: newValue
    }));
  };

  // Filter and sort listings based on selected criteria
  const filteredListings = useMemo(() => {
    return listings
      .filter(listing => {
        const price = listing.monthlyPrice || 0;
        const withinPriceRange = price >= filters.priceRange[0] && price <= filters.priceRange[1];
        const matchesBedrooms = filters.bedrooms === 'all' || listing.bedrooms === parseInt(filters.bedrooms);
        const withinRadius = listing.distanceFromCampus <= filters.radius;
        
        return withinPriceRange && matchesBedrooms && withinRadius;
      })
      .sort((a, b) => {
        switch (filters.sortBy) {
          case 'price':
            return (a.monthlyPrice || 0) - (b.monthlyPrice || 0);
          case 'distance':
            return (a.distanceFromCampus || 0) - (b.distanceFromCampus || 0);
          case 'newest':
            return new Date(b.createdAt) - new Date(a.createdAt);
          default:
            return 0;
        }
      });
  }, [listings, filters]);

  const user = JSON.parse(localStorage.getItem('user'));

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="h6" color="error">
            {error}
          </Typography>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Apartments near {selectedCollege || 'Selected College'}
      </Typography>
      
      {/* Filters Section */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
          Filters
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={4}>
            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 500 }}>
              Price Range
            </Typography>
            <Box sx={{ width: '100%' }}>
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={6}>
                  <TextField
                    label="Min"
                    value={filters.priceRange[0]}
                    onChange={handleMinPriceChange}
                    type="number"
                    size="small"
                    fullWidth
                    InputProps={{
                      startAdornment: <InputAdornment position="start">$</InputAdornment>,
                    }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Max"
                    value={filters.priceRange[1]}
                    onChange={handleMaxPriceChange}
                    type="number"
                    size="small"
                    fullWidth
                    InputProps={{
                      startAdornment: <InputAdornment position="start">$</InputAdornment>,
                    }}
                  />
                </Grid>
              </Grid>
              <Box sx={{ px: 1 }}>
                <Slider
                  value={filters.priceRange}
                  onChange={handlePriceRangeChange}
                  valueLabelDisplay="auto"
                  min={0}
                  max={5000}
                  valueLabelFormat={(value) => `$${value}`}
                />
              </Box>
            </Box>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 500 }}>
              Bedrooms
            </Typography>
            <FormControl fullWidth>
              <Select
                value={filters.bedrooms}
                onChange={(e) => setFilters(prev => ({
                  ...prev,
                  bedrooms: e.target.value
                }))}
                displayEmpty
                size="small"
              >
                <MenuItem value="all">Any</MenuItem>
                <MenuItem value={1}>1</MenuItem>
                <MenuItem value={2}>2</MenuItem>
                <MenuItem value={3}>3+</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 500 }}>
              Sort By
            </Typography>
            <FormControl fullWidth>
              <Select
                value={filters.sortBy}
                onChange={(e) => setFilters(prev => ({
                  ...prev,
                  sortBy: e.target.value
                }))}
                displayEmpty
                size="small"
              >
                <MenuItem value="price">Price</MenuItem>
                <MenuItem value="distance">Distance</MenuItem>
                <MenuItem value="newest">Newest</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" gutterBottom>
              Search Radius
            </Typography>
            <Box sx={{ px: 2 }}>
              <Slider
                value={filters.radius}
                onChange={handleRadiusChange}
                min={1}
                max={50}
                valueLabelDisplay="auto"
                valueLabelFormat={(value) => `${value} miles`}
                marks={[
                  { value: 1, label: '1 mile' },
                  { value: 25, label: '25 miles' },
                  { value: 50, label: '50 miles' }
                ]}
              />
            </Box>
            <Typography variant="body2" color="text.secondary" align="center">
              Showing listings within {filters.radius} miles of {selectedCollege}
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Listings Grid with Results Count */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle1" color="text.secondary">
          {filteredListings.length} {filteredListings.length === 1 ? 'result' : 'results'} found
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {filteredListings.length > 0 ? (
          filteredListings.map((listing) => (
            <Grid item xs={12} sm={6} md={4} key={listing._id}>
              <Card>
                <CardActionArea onClick={() => setSelectedListing(listing)}>
                  <CardMedia
                    component="img"
                    height="200"
                    image={listing.images[0] ? `http://localhost:3000/${listing.images[0]}` : 'https://placehold.co/600x400'}
                    alt={listing.title}
                  />
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {listing.title}
                    </Typography>
                    <Typography variant="h5" color="primary" gutterBottom>
                      ${listing.monthlyPrice}/month
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {listing.bedrooms} bed • {listing.bathrooms} bath
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {listing.distanceFromCampus} miles from campus
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))
        ) : (
          <Grid item xs={12}>
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="h6" color="text.secondary">
                No apartments found matching your criteria
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Try adjusting your filters to see more results
              </Typography>
            </Paper>
          </Grid>
        )}
      </Grid>

      <ListingDetail
        open={Boolean(selectedListing)}
        onClose={() => setSelectedListing(null)}
        listing={selectedListing}
        onDelete={selectedListing && user && selectedListing.owner && user.id === selectedListing.owner._id ? 
          () => handleDelete(selectedListing._id) : undefined}
      />
    </Container>
  );
};

export default ListingsView; 