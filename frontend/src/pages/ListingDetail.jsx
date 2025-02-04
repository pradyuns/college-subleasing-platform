import React, { useState } from 'react';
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
  Divider,
  DialogActions
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import BedIcon from '@mui/icons-material/Bed';
import BathtubIcon from '@mui/icons-material/Bathtub';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';

const amenitiesMapping = {
  wifi: 'WiFi',
  parking: 'Parking',
  laundry: 'In-unit Laundry',
  ac: 'Air Conditioning',
  heating: 'Heating',
  gym: 'Gym Access',
  pool: 'Pool Access',
  furnished: 'Furnished',
  dishwasher: 'Dishwasher',
  security: 'Security System',
  pets_allowed: 'Pets Allowed',
  balcony: 'Balcony/Patio',
  study_room: 'Study Room'
};

const ListingDetail = ({ open, onClose, listing, onDelete }) => {
  const [selectedImage, setSelectedImage] = useState(null);

  if (!listing) return null;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getAmenitiesDisplay = () => {
    const standardAmenities = [];
    const customAmenities = listing.otherAmenities || [];

    // Process standard amenities
    if (listing.amenities) {
      Object.entries(listing.amenities).forEach(([key, value]) => {
        if (value === true) {
          const displayName = amenitiesMapping[key] || key
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
          if (displayName) {
            standardAmenities.push(displayName);
          }
        }
      });
    }

    return {
      standardAmenities: standardAmenities.filter(Boolean), // Remove any undefined values
      customAmenities
    };
  };

  const handleImageClick = (image) => {
    setSelectedImage(image);
  };

  const handleCloseEnlargedImage = () => {
    setSelectedImage(null);
  };

  const { standardAmenities, customAmenities } = getAmenitiesDisplay();

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        scroll="paper"
        PaperProps={{
          sx: {
            borderRadius: 2,
            position: 'relative'
          }
        }}
      >
        <DialogTitle sx={{ pr: 6 }}>
          <Typography variant="h5" component="div" gutterBottom>
            {listing.title}
          </Typography>
          <IconButton
            aria-label="close"
            onClick={onClose}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
          {onDelete && (
            <IconButton
              aria-label="delete"
              onClick={onDelete}
              sx={{
                position: 'absolute',
                right: 48,
                top: 8,
                color: (theme) => theme.palette.error.main,
              }}
            >
              <DeleteIcon />
            </IconButton>
          )}
        </DialogTitle>

        <DialogContent dividers>
          <Grid container spacing={3}>
            {/* Images */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 2 }}>
                {listing.images.map((image, index) => (
                  <Box
                    key={index}
                    component="img"
                    src={image}
                    alt={`Property image ${index + 1}`}
                    onClick={() => handleImageClick(image)}
                    sx={{
                      width: 300,
                      height: 200,
                      objectFit: 'cover',
                      borderRadius: 1,
                      flexShrink: 0,
                      cursor: 'pointer',
                      transition: 'transform 0.2s',
                      '&:hover': {
                        transform: 'scale(1.02)',
                      }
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
                {listing.allowShortTerm && listing.nightlyPrice && listing.nightlyPrice > 0 && (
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

            {/* Amenities Section */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Amenities
              </Typography>
              {standardAmenities.length > 0 && (
                <>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Standard Amenities
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                    {standardAmenities.map((amenity, index) => (
                      <Chip
                        key={`standard-${index}`}
                        label={amenity}
                        variant="outlined"
                        color="primary"
                        size="small"
                      />
                    ))}
                  </Box>
                </>
              )}
              {customAmenities.length > 0 && (
                <>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Additional Amenities
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {customAmenities.map((amenity, index) => (
                      <Chip
                        key={`custom-${index}`}
                        label={amenity}
                        variant="outlined"
                        color="secondary"
                        size="small"
                      />
                    ))}
                  </Box>
                </>
              )}
              {standardAmenities.length === 0 && customAmenities.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  No amenities listed
                </Typography>
              )}
            </Grid>

            {/* Gender Preference Section */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Gender Preference
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip
                  label={
                    !listing.genderPreference || listing.genderPreference === 'any'
                      ? 'Open to All Genders'
                      : listing.genderPreference === 'male'
                      ? 'Male Tenants Only'
                      : 'Female Tenants Only'
                  }
                  color={!listing.genderPreference || listing.genderPreference === 'any' ? 'default' : 'primary'}
                  variant="outlined"
                  sx={{ 
                    borderWidth: 2,
                    fontWeight: 'medium'
                  }}
                />
              </Box>
            </Grid>

            {/* Contact Information */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Contact Information
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Chip
                  icon={<EmailIcon />}
                  label={listing.email}
                  variant="outlined"
                />
                <Chip
                  icon={<PhoneIcon />}
                  label={listing.phoneNumber}
                  variant="outlined"
                />
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
      </Dialog>

      {/* Enlarged Image Dialog */}
      <Dialog
        open={!!selectedImage}
        onClose={handleCloseEnlargedImage}
        maxWidth="lg"
        PaperProps={{
          sx: {
            borderRadius: 2,
            bgcolor: 'background.paper',
            position: 'relative'
          }
        }}
      >
        <IconButton
          aria-label="close"
          onClick={handleCloseEnlargedImage}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: 'white',
            bgcolor: 'rgba(0, 0, 0, 0.5)',
            '&:hover': {
              bgcolor: 'rgba(0, 0, 0, 0.7)',
            }
          }}
        >
          <CloseIcon />
        </IconButton>
        <Box
          component="img"
          src={selectedImage}
          alt="Enlarged property image"
          sx={{
            maxWidth: '100%',
            maxHeight: '90vh',
            objectFit: 'contain'
          }}
        />
      </Dialog>
    </>
  );
};

export default ListingDetail; 