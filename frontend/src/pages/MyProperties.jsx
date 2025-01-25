import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  CircularProgress,
  Alert,
  Button
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { listings as listingsApi, auth } from '../services/api';
import ListingCard from '../components/ListingCard';
import ListingDetail from '../components/ListingDetail';
import AddIcon from '@mui/icons-material/Add';

const MyProperties = () => {
  const [listings, setListings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedListing, setSelectedListing] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const navigate = useNavigate();
  const currentUser = auth.getCurrentUser();

  useEffect(() => {
    const fetchMyListings = async () => {
      try {
        setIsLoading(true);
        const data = await listingsApi.getMyListings();
        setListings(data);
      } catch (err) {
        setError(err.message || 'Failed to fetch your listings');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMyListings();
  }, []);

  const handleListingClick = (listing) => {
    setSelectedListing(listing);
    setIsDetailOpen(true);
  };

  const handleDetailClose = () => {
    setIsDetailOpen(false);
    setSelectedListing(null);
  };

  const handleDeleteListing = async (listingId) => {
    try {
      await listingsApi.delete(listingId);
      setListings(listings.filter(listing => listing._id !== listingId));
      setIsDetailOpen(false);
    } catch (error) {
      setError(error.message || 'Error deleting listing');
    }
  };

  if (!currentUser) {
    return (
      <Container maxWidth="lg" sx={{ mt: 8, mb: 4 }}>
        <Alert severity="warning">
          Please sign in to view your properties
        </Alert>
      </Container>
    );
  }

  return (
    <Box sx={{ bgcolor: '#F8F8F8', minHeight: '100vh', pt: 8 }}>
      <Container maxWidth="lg">
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 500 }}>
            My Properties
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/create-listing')}
            sx={{
              bgcolor: '#9747FF',
              '&:hover': {
                bgcolor: '#8034FF',
              },
            }}
          >
            Add New Property
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 4 }}>
            {error}
          </Alert>
        )}

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <CircularProgress />
          </Box>
        ) : listings.length === 0 ? (
          <Alert severity="info" sx={{ mb: 4 }}>
            You haven't created any listings yet. Click "Add New Property" to get started!
          </Alert>
        ) : (
          <Grid container spacing={3}>
            {listings.map((listing) => (
              <Grid item xs={12} sm={6} md={4} key={listing._id}>
                <ListingCard
                  listing={listing}
                  onClick={() => handleListingClick(listing)}
                />
              </Grid>
            ))}
          </Grid>
        )}

        {selectedListing && (
          <ListingDetail
            open={isDetailOpen}
            onClose={handleDetailClose}
            listing={selectedListing}
            onDelete={() => handleDeleteListing(selectedListing._id)}
          />
        )}
      </Container>
    </Box>
  );
};

export default MyProperties; 