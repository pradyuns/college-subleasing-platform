import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Typography,
  IconButton,
  Box,
  Grid,
  Chip,
  Button,
  Divider
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import BedIcon from '@mui/icons-material/Bed';
import BathtubIcon from '@mui/icons-material/Bathtub';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import DeleteIcon from '@mui/icons-material/Delete';

const ListingDetail = ({ open, onClose, listing }) => {
  if (!listing) return null;

  const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;
  const isOwner = user && listing.owner && user._id === listing.owner;
  
  console.log('User ID:', user?._id);
  console.log('Listing Owner:', listing.owner);
  console.log('Is Owner:', isOwner);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      try {
        const response = await fetch(`http://localhost:3000/api/listings/${listing._id}`, {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          alert('Listing deleted successfully');
          onClose();
          window.location.reload();
        } else {
          const data = await response.json();
          alert(data.message || 'Failed to delete listing');
        }
      } catch (error) {
        console.error('Error deleting listing:', error);
        alert('Error deleting listing. Please try again.');
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getActiveAmenities = () => {
    const activeAmenities = Object.entries(listing.amenities || {})
      .filter(([_, value]) => value)
      .map(([key]) => key.replace(/_/g, ' '));
    
    return [...activeAmenities, ...(listing.otherAmenities || [])];
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      scroll="paper"
      PaperProps={{
        sx: { minHeight: '80vh' }
      }}
    >
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h5" component="div">
            {listing.title}
          </Typography>
          <Box>
            {isOwner && (
              <IconButton 
                onClick={handleDelete} 
                sx={{ mr: 1, color: 'error.main' }}
                title="Delete Listing"
              >
                <DeleteIcon />
              </IconButton>
            )}
            <IconButton onClick={onClose} size="large">
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={3}>
          {/* Images */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 2 }}>
              {listing.images && listing.images.map((image, index) => (
                <Box
                  key={index}
                  component="img"
                  src={`http://localhost:3000/${image}`}
                  alt={`Property image ${index + 1}`}
                  sx={{
                    width: 300,
                    height: 200,
                    objectFit: 'cover',
                    borderRadius: 1
                  }}
                />
              ))}
            </Box>
          </Grid>

          {/* Price and Basic Info */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {listing.monthlyPrice && (
                <Chip
                  icon={<AttachMoneyIcon />}
                  label={`$${listing.monthlyPrice}/month`}
                  color="primary"
                />
              )}
              {listing.nightlyPrice && (
                <Chip
                  icon={<AttachMoneyIcon />}
                  label={`$${listing.nightlyPrice}/night`}
                  color="secondary"
                />
              )}
              <Chip
                icon={<BedIcon />}
                label={`${listing.bedrooms} Bedrooms`}
              />
              <Chip
                icon={<BathtubIcon />}
                label={`${listing.bathrooms} Bathrooms`}
              />
              <Chip
                icon={<LocationOnIcon />}
                label={`${listing.distanceFromCampus} miles from ${listing.college}`}
              />
            </Box>
          </Grid>

          {/* Description */}
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Description
            </Typography>
            <Typography variant="body1" paragraph>
              {listing.description}
            </Typography>
          </Grid>

          {/* Address */}
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Location
            </Typography>
            <Typography variant="body1" paragraph>
              {listing.address}
            </Typography>
          </Grid>

          {/* Availability */}
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Availability
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
              <Chip
                icon={<CalendarTodayIcon />}
                label={`From: ${formatDate(listing.availableFrom)}`}
              />
              <Chip
                icon={<CalendarTodayIcon />}
                label={`To: ${formatDate(listing.availableTo)}`}
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {listing.allowShortTerm && (
                <Chip label="Short-term stays available" color="primary" variant="outlined" />
              )}
              {listing.allowLongTerm && (
                <Chip label="Long-term stays available" color="primary" variant="outlined" />
              )}
              {listing.minimumStay && (
                <Chip label={`Minimum stay: ${listing.minimumStay} days`} variant="outlined" />
              )}
              {listing.maximumStay && (
                <Chip label={`Maximum stay: ${listing.maximumStay} days`} variant="outlined" />
              )}
            </Box>
          </Grid>

          {/* Amenities */}
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Amenities
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {getActiveAmenities().map((amenity, index) => (
                <Chip 
                  key={index} 
                  label={amenity.charAt(0).toUpperCase() + amenity.slice(1)} 
                  variant="outlined" 
                />
              ))}
            </Box>
          </Grid>

          {/* Contact Information */}
          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" gutterBottom>
              Contact Information
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexDirection: 'column' }}>
              {listing.email && (
                <Button
                  startIcon={<EmailIcon />}
                  variant="outlined"
                  href={`mailto:${listing.email}`}
                  fullWidth
                >
                  {listing.email}
                </Button>
              )}
              {listing.phoneNumber && (
                <Button
                  startIcon={<PhoneIcon />}
                  variant="outlined"
                  href={`tel:${listing.phoneNumber}`}
                  fullWidth
                >
                  {listing.phoneNumber}
                </Button>
              )}
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  );
};

export default ListingDetail; 