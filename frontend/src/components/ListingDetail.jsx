import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
  Box,
  Grid,
  Button,
  Stack,
  Divider,
  useTheme,
  useMediaQuery
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import BedIcon from '@mui/icons-material/Bed';
import BathtubIcon from '@mui/icons-material/Bathtub';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import DeleteIcon from '@mui/icons-material/Delete';
import { auth } from '../services/api';

const ListingDetail = ({ open, onClose, listing, onDelete }) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('md'));
  const currentUser = auth.getCurrentUser();
  const isOwner = currentUser?._id === listing?.owner?._id;

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      onDelete();
    }
  };

  if (!listing) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      maxWidth="md"
      fullWidth
      scroll="paper"
    >
      <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" component="div" sx={{ fontWeight: 500 }}>
          {listing.title}
        </Typography>
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <DialogContent dividers>
        <Grid container spacing={3}>
          {/* Images */}
          <Grid item xs={12}>
            <Box sx={{ 
              display: 'flex',
              gap: 1,
              overflowX: 'auto',
              pb: 2
            }}>
              {listing.images?.map((image, index) => (
                <Box
                  key={index}
                  component="img"
                  src={image}
                  alt={`Property image ${index + 1}`}
                  sx={{
                    height: 300,
                    width: 'auto',
                    objectFit: 'cover',
                    borderRadius: 1
                  }}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x300?text=No+Image+Available';
                  }}
                />
              ))}
              {(!listing.images || listing.images.length === 0) && (
                <Box
                  component="img"
                  src="https://via.placeholder.com/400x300?text=No+Image+Available"
                  alt="No image available"
                  sx={{
                    height: 300,
                    width: '100%',
                    objectFit: 'cover',
                    borderRadius: 1
                  }}
                />
              )}
            </Box>
          </Grid>

          {/* Price and Basic Info */}
          <Grid item xs={12}>
            <Stack spacing={2}>
              <Typography variant="h4" component="div" color="primary">
                ${listing.monthlyPrice}/month
              </Typography>

              <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <BedIcon sx={{ mr: 1 }} />
                  <Typography>
                    {listing.bedrooms} {listing.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <BathtubIcon sx={{ mr: 1 }} />
                  <Typography>
                    {listing.bathrooms} {listing.bathrooms === 1 ? 'Bathroom' : 'Bathrooms'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <LocationOnIcon sx={{ mr: 1 }} />
                  <Typography>
                    {listing.distanceFromCampus} miles to campus
                  </Typography>
                </Box>
              </Box>

              <Divider />

              {/* Availability */}
              <Box>
                <Typography variant="h6" gutterBottom>
                  Availability
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CalendarTodayIcon />
                  <Typography>
                    {new Date(listing.availableFrom).toLocaleDateString()} - {new Date(listing.availableTo).toLocaleDateString()}
                  </Typography>
                </Box>
              </Box>

              <Divider />

              {/* Description */}
              <Box>
                <Typography variant="h6" gutterBottom>
                  Description
                </Typography>
                <Typography variant="body1" sx={{ whiteSpace: 'pre-line' }}>
                  {listing.description}
                </Typography>
              </Box>

              <Divider />

              {/* Additional Details */}
              <Box>
                <Typography variant="h6" gutterBottom>
                  Additional Details
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Furnished
                    </Typography>
                    <Typography>
                      {listing.amenities?.furnished ? 'Yes' : 'No'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Pets Allowed
                    </Typography>
                    <Typography>
                      {listing.amenities?.petsAllowed ? 'Yes' : 'No'}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>

              {/* Contact Information */}
              <Box>
                <Typography variant="h6" gutterBottom>
                  Contact Information
                </Typography>
                <Typography>
                  {listing.owner?.name || 'Owner'}
                </Typography>
                <Typography color="text.secondary">
                  {listing.owner?.email}
                </Typography>
              </Box>

              {/* Delete Button for Owner */}
              {isOwner && onDelete && (
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<DeleteIcon />}
                  onClick={handleDelete}
                  sx={{ mt: 2 }}
                >
                  Delete Listing
                </Button>
              )}
            </Stack>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  );
};

export default ListingDetail; 