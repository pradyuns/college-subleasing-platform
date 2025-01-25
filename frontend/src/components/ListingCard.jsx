import React from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Box,
  Stack,
  styled
} from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import BedIcon from '@mui/icons-material/Bed';
import BathtubIcon from '@mui/icons-material/Bathtub';

const ListingCard = styled(Card)(({ theme }) => ({
  cursor: 'pointer',
  transition: 'transform 0.2s ease-in-out',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: theme.shadows[4],
  },
}));

const ListingCardComponent = ({ listing, onClick }) => {
  return (
    <ListingCard onClick={() => onClick(listing)}>
      <CardMedia
        component="img"
        height="200"
        image={listing.images?.[0] || 'https://via.placeholder.com/400x300?text=No+Image+Available'}
        alt={listing.title}
        onError={(e) => {
          e.target.src = 'https://via.placeholder.com/400x300?text=No+Image+Available';
        }}
      />
      <CardContent>
        <Stack spacing={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 500 }}>
              ${listing.monthlyPrice}/mo
            </Typography>
          </Box>
          
          <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
            {listing.title}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
            <LocationOnIcon sx={{ mr: 0.5, fontSize: 20 }} />
            <Typography variant="body2">
              {listing.distanceFromCampus} miles to campus
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 2 }}>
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
  );
};

export default ListingCardComponent; 