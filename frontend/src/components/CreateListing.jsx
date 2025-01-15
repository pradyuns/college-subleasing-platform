import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Paper,
  Alert,
  Grid,
  FormControlLabel,
  Checkbox,
  InputAdornment,
  Chip,
  Stack,
  IconButton,
  ImageList,
  ImageListItem,
  Autocomplete,
  Divider,
  Switch
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import CloseIcon from '@mui/icons-material/Close';
import { colleges } from '../data/colleges';

const CreateListing = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    monthlyPrice: '',
    nightlyPrice: '',
    bedrooms: '',
    bathrooms: '',
    address: '',
    college: '',
    distanceFromCampus: '',
    images: [],
    imagePreviews: [],
    availableFrom: '',
    availableTo: '',
    allowShortTerm: true,
    allowLongTerm: true,
    minimumStay: '1',
    maximumStay: '',
    email: '',
    phoneNumber: '',
    amenities: {
      wifi: false,
      laundry: false,
      parking: false,
      ac: false,
      furnished: false,
      gym: false,
      pool: false,
      security: false,
      study_room: false,
      bike_storage: false,
      dishwasher: false,
      balcony: false
    },
    otherAmenities: []
  });

  const [newAmenity, setNewAmenity] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAmenityChange = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: {
        ...prev.amenities,
        [amenity]: !prev.amenities[amenity]
      }
    }));
  };

  const handleAddOtherAmenity = (e) => {
    e.preventDefault();
    if (newAmenity.trim()) {
      setFormData(prev => ({
        ...prev,
        otherAmenities: [...prev.otherAmenities, newAmenity.trim()]
      }));
      setNewAmenity('');
    }
  };

  const handleRemoveOtherAmenity = (amenityToRemove) => {
    setFormData(prev => ({
      ...prev,
      otherAmenities: prev.otherAmenities.filter(amenity => amenity !== amenityToRemove)
    }));
  };

  const handleCollegeChange = (event, newValue) => {
    setFormData(prev => ({
      ...prev,
      college: newValue
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.college) {
      setError('Please select a college');
      return;
    }

    if (formData.images.length < 4) {
      setError('Please upload at least 4 pictures of your property');
      return;
    }

    if (!formData.availableFrom || !formData.availableTo) {
      setError('Please specify the availability dates');
      return;
    }

    if (new Date(formData.availableFrom) > new Date(formData.availableTo)) {
      setError('Available from date must be before available to date');
      return;
    }

    try {
      const formDataToSend = new FormData();
      
      // Append all form fields
      Object.keys(formData).forEach(key => {
        if (key === 'images' || key === 'imagePreviews') return;
        if (key === 'amenities') {
          formDataToSend.append(key, JSON.stringify(formData[key]));
        } else {
          formDataToSend.append(key, formData[key]);
        }
      });
      
      // Append each image file
      formData.images.forEach((image, index) => {
        formDataToSend.append('images', image);
      });

      const response = await fetch('http://localhost:3000/api/listings', {
        method: 'POST',
        body: formDataToSend,
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create listing');
      }

      const data = await response.json();
      setSuccess('Listing created successfully! Redirecting...');
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err) {
      setError(err.message || 'An error occurred while creating the listing');
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const totalImages = formData.images.length + files.length;
    
    if (totalImages > 8) {
      setError('Maximum 8 images allowed');
      return;
    }
    
    const newPreviews = files.map(file => URL.createObjectURL(file));
    
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...files],
      imagePreviews: [...prev.imagePreviews, ...newPreviews]
    }));
  };

  const handleRemoveImage = (index) => {
    URL.revokeObjectURL(formData.imagePreviews[index]);
    
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
      imagePreviews: prev.imagePreviews.filter((_, i) => i !== index)
    }));
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 8, mb: 4 }}>
        <Paper sx={{ p: 4 }}>
          <Typography variant="h4" align="center" gutterBottom>
            List Your Property
          </Typography>
          
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  name="title"
                  label="Listing Title"
                  value={formData.title}
                  onChange={handleChange}
                  fullWidth
                  required
                  helperText="E.g., Cozy 2BR Apartment Near Campus"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  name="description"
                  label="Description"
                  value={formData.description}
                  onChange={handleChange}
                  fullWidth
                  required
                  multiline
                  rows={4}
                  helperText="Describe your property in detail"
                />
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  Rental Options
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.allowLongTerm}
                        onChange={(e) => handleChange({
                          target: { name: 'allowLongTerm', value: e.target.checked }
                        })}
                      />
                    }
                    label="Allow Long-term Rentals (Monthly)"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.allowShortTerm}
                        onChange={(e) => handleChange({
                          target: { name: 'allowShortTerm', value: e.target.checked }
                        })}
                      />
                    }
                    label="Allow Short-term Rentals (Nightly)"
                  />
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                {formData.allowLongTerm && (
                  <TextField
                    name="monthlyPrice"
                    label="Monthly Rent"
                    value={formData.monthlyPrice}
                    onChange={handleChange}
                    fullWidth
                    required={formData.allowLongTerm}
                    type="number"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">$</InputAdornment>,
                    }}
                    helperText="Price for long-term rentals (per month)"
                  />
                )}
              </Grid>

              <Grid item xs={12} sm={6}>
                {formData.allowShortTerm && (
                  <TextField
                    name="nightlyPrice"
                    label="Nightly Rate"
                    value={formData.nightlyPrice}
                    onChange={handleChange}
                    fullWidth
                    required={formData.allowShortTerm}
                    type="number"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">$</InputAdornment>,
                    }}
                    helperText="Price for short-term rentals (per night)"
                  />
                )}
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  name="minimumStay"
                  label="Minimum Stay (nights)"
                  value={formData.minimumStay}
                  onChange={handleChange}
                  fullWidth
                  required
                  type="number"
                  helperText="Minimum number of nights for short-term stays"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  name="maximumStay"
                  label="Maximum Stay (nights)"
                  value={formData.maximumStay}
                  onChange={handleChange}
                  fullWidth
                  type="number"
                  helperText="Leave empty for no maximum stay limit"
                />
              </Grid>

              <Grid item xs={12}>
                <Autocomplete
                  options={colleges}
                  value={formData.college}
                  onChange={handleCollegeChange}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select College"
                      required
                      helperText="Select the college this apartment is near"
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  name="distanceFromCampus"
                  label="Distance from Campus"
                  value={formData.distanceFromCampus}
                  onChange={handleChange}
                  fullWidth
                  required
                  type="number"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">miles</InputAdornment>,
                  }}
                  helperText="Distance to the selected college"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  name="bedrooms"
                  label="Bedrooms"
                  value={formData.bedrooms}
                  onChange={handleChange}
                  fullWidth
                  required
                  type="number"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  name="bathrooms"
                  label="Bathrooms"
                  value={formData.bathrooms}
                  onChange={handleChange}
                  fullWidth
                  required
                  type="number"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  name="address"
                  label="Address"
                  value={formData.address}
                  onChange={handleChange}
                  fullWidth
                  required
                  helperText="Full address of the property"
                />
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Availability Period
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  name="availableFrom"
                  label="Available From"
                  type="date"
                  value={formData.availableFrom}
                  onChange={handleChange}
                  fullWidth
                  required
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  name="availableTo"
                  label="Available To"
                  type="date"
                  value={formData.availableTo}
                  onChange={handleChange}
                  fullWidth
                  required
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Amenities
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6} sm={4}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.amenities.wifi}
                          onChange={() => handleAmenityChange('wifi')}
                        />
                      }
                      label="WiFi Included"
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.amenities.laundry}
                          onChange={() => handleAmenityChange('laundry')}
                        />
                      }
                      label="Laundry"
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.amenities.parking}
                          onChange={() => handleAmenityChange('parking')}
                        />
                      }
                      label="Parking"
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.amenities.ac}
                          onChange={() => handleAmenityChange('ac')}
                        />
                      }
                      label="Air Conditioning"
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.amenities.furnished}
                          onChange={() => handleAmenityChange('furnished')}
                        />
                      }
                      label="Furnished"
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.amenities.gym}
                          onChange={() => handleAmenityChange('gym')}
                        />
                      }
                      label="Gym Access"
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.amenities.pool}
                          onChange={() => handleAmenityChange('pool')}
                        />
                      }
                      label="Swimming Pool"
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.amenities.security}
                          onChange={() => handleAmenityChange('security')}
                        />
                      }
                      label="24/7 Security"
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.amenities.study_room}
                          onChange={() => handleAmenityChange('study_room')}
                        />
                      }
                      label="Study Room"
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.amenities.bike_storage}
                          onChange={() => handleAmenityChange('bike_storage')}
                        />
                      }
                      label="Bike Storage"
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.amenities.dishwasher}
                          onChange={() => handleAmenityChange('dishwasher')}
                        />
                      }
                      label="Dishwasher/Dryer"
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.amenities.balcony}
                          onChange={() => handleAmenityChange('balcony')}
                        />
                      }
                      label="Balcony/Patio"
                    />
                  </Grid>
                </Grid>

                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Additional Amenities
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <form onSubmit={handleAddOtherAmenity}>
                        <TextField
                          value={newAmenity}
                          onChange={(e) => setNewAmenity(e.target.value)}
                          placeholder="Add other amenity"
                          fullWidth
                          size="small"
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <Button 
                                  onClick={handleAddOtherAmenity}
                                  variant="contained" 
                                  size="small"
                                  sx={{ ml: 1 }}
                                >
                                  Add
                                </Button>
                              </InputAdornment>
                            ),
                          }}
                        />
                      </form>
                    </Grid>
                    {formData.otherAmenities.length > 0 && (
                      <Grid item xs={12}>
                        <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                          {formData.otherAmenities.map((amenity, index) => (
                            <Chip
                              key={index}
                              label={amenity}
                              onDelete={() => handleRemoveOtherAmenity(amenity)}
                              color="primary"
                              variant="outlined"
                            />
                          ))}
                        </Stack>
                      </Grid>
                    )}
                  </Grid>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="subtitle1" gutterBottom>
                  Property Images (Minimum 4, Maximum 8)
                </Typography>
                <Box sx={{ mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Selected: {formData.images.length} images
                  </Typography>
                </Box>
                <input
                  accept="image/*"
                  type="file"
                  multiple
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                  id="images-input"
                />
                <label htmlFor="images-input">
                  <Button
                    variant="outlined"
                    component="span"
                    fullWidth
                  >
                    Upload Images
                  </Button>
                </label>

                {formData.imagePreviews.length > 0 && (
                  <Box sx={{ mt: 2 }}>
                    <ImageList cols={4} rowHeight={120} gap={8}>
                      {formData.imagePreviews.map((preview, index) => (
                        <ImageListItem key={index} sx={{ position: 'relative' }}>
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            loading="lazy"
                            style={{ 
                              height: '120px',
                              width: '100%',
                              objectFit: 'cover',
                              borderRadius: '4px'
                            }}
                          />
                          <IconButton
                            size="small"
                            sx={{
                              position: 'absolute',
                              top: 4,
                              right: 4,
                              backgroundColor: 'rgba(0, 0, 0, 0.5)',
                              '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.7)'
                              },
                              padding: '4px'
                            }}
                            onClick={() => handleRemoveImage(index)}
                          >
                            <CloseIcon sx={{ color: 'white', fontSize: '1rem' }} />
                          </IconButton>
                        </ImageListItem>
                      ))}
                    </ImageList>
                  </Box>
                )}
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  Contact Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      name="email"
                      label="Email Address"
                      value={formData.email}
                      onChange={handleChange}
                      fullWidth
                      required
                      type="email"
                      helperText="Your email address for inquiries"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      name="phoneNumber"
                      label="Phone Number"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      fullWidth
                      required
                      helperText="Your phone number for inquiries"
                    />
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  sx={{ mt: 2 }}
                >
                  Create Listing
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Box>
    </Container>
  );
};

export default CreateListing; 