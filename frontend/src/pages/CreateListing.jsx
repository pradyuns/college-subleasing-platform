import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  FormControl,
  FormControlLabel,
  Checkbox,
  Alert,
  Paper,
  InputAdornment,
  FormHelperText,
  FormGroup,
  Divider,
  Autocomplete,
  Snackbar,
  IconButton,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  Chip,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { listings } from '../services/api';
import { colleges } from '../data/colleges';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import heic2any from 'heic2any';

const amenitiesList = {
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
  study_room: 'Study Room',
};

function CreateListing() {
  const navigate = useNavigate();
  const [isMobile] = useState(() => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent));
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
    availableFrom: null,
    availableTo: null,
    allowShortTerm: false,
    allowLongTerm: true,
    minimumStay: '',
    maximumStay: '',
    amenities: Object.keys(amenitiesList).reduce((acc, key) => ({ ...acc, [key]: false }), {}),
    otherAmenities: [],
    genderPreference: 'any',
    email: '',
    phoneNumber: '',
    images: []
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [customAmenity, setCustomAmenity] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when field is edited
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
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

  const handleImageChange = async (e) => {
    const files = Array.from(e.target.files);
    const processedFiles = [];
    
    // Show loading message
    setSnackbarMessage('Processing images...');
    setSnackbarOpen(true);
    
    try {
      // On mobile, just store the files without any processing
      if (isMobile) {
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, ...files]
        }));
        setSnackbarMessage(`Added ${files.length} image${files.length === 1 ? '' : 's'}`);
        setSnackbarOpen(true);
        return;
      }

      // Desktop processing logic
      for (const file of files) {
        console.log('Processing file:', {
          name: file.name,
          type: file.type,
          size: file.size
        });

        // More comprehensive HEIC/HEIF detection
        const isHeic = (
          file.type.toLowerCase().includes('heic') || 
          file.type.toLowerCase().includes('heif') ||
          file.name.toLowerCase().endsWith('.heic') ||
          file.name.toLowerCase().endsWith('.heif') ||
          file.type === 'image/heic' ||
          file.type === 'image/heif'
        );

        // Check if it's a valid image type (including HEIC)
        const isValidImage = file.type.startsWith('image/') || isHeic;
        
        if (!isValidImage) {
          console.warn('Invalid file type:', {
            name: file.name,
            type: file.type
          });
          setSnackbarMessage(`File "${file.name}" is not a valid image. Please upload only images (including HEIC).`);
          setSnackbarOpen(true);
          continue;
        }

        // Process HEIC images only on desktop
        if (isHeic && !isMobile) {
          console.log('HEIC/HEIF image detected, attempting conversion:', file.name);
          try {
            // First attempt: Try with the file as is
            let jpegBlob;
            try {
              jpegBlob = await heic2any({
                blob: file,
                toType: 'image/jpeg',
                quality: 0.8
              });
            } catch (firstError) {
              console.log('First conversion attempt failed, trying with ArrayBuffer:', firstError);
              
              // Second attempt: Try with ArrayBuffer
              const arrayBuffer = await file.arrayBuffer();
              jpegBlob = await heic2any({
                blob: new Blob([arrayBuffer], { type: 'image/heic' }),
                toType: 'image/jpeg',
                quality: 0.8
              });
            }
            
            if (!jpegBlob) {
              throw new Error('Conversion resulted in null or undefined blob');
            }
            
            console.log('HEIC conversion successful:', {
              originalName: file.name,
              originalSize: file.size,
              convertedSize: jpegBlob.size
            });
            
            // Create a new File object from the JPEG blob
            const jpegFile = new File(
              [jpegBlob], 
              file.name.replace(/\.(heic|heif)$/i, '.jpg'),
              { type: 'image/jpeg' }
            );
            
            processedFiles.push(jpegFile);
          } catch (conversionError) {
            console.error('HEIC conversion error:', {
              error: conversionError,
              fileName: file.name,
              fileType: file.type,
              fileSize: file.size
            });
            setSnackbarMessage(`Error converting ${file.name}. Please try saving it as JPEG first.`);
            setSnackbarOpen(true);
            continue;
          }
        } else {
          processedFiles.push(file);
        }
      }
      
      if (processedFiles.length === 0) {
        setSnackbarMessage('No valid images were processed. Please try again with supported formats.');
        setSnackbarOpen(true);
        return;
      }
      
      const newImages = [...formData.images, ...processedFiles];
      console.log('Final processed images:', newImages.map(img => ({
        name: img.name,
        type: img.type,
        size: img.size
      })));
      
      setFormData(prev => ({
        ...prev,
        images: newImages
      }));

      if (newImages.length >= 1) {
        setErrors(prev => ({ ...prev, images: '' }));
      }

      setSnackbarMessage(`Successfully added ${processedFiles.length} image${processedFiles.length === 1 ? '' : 's'}`);
      setSnackbarOpen(true);
    } catch (error) {
      console.error('Error processing images:', error);
      setSnackbarMessage('Error processing images. Please try again.');
      setSnackbarOpen(true);
    }
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleCustomAmenityAdd = () => {
    if (customAmenity.trim()) {
      setFormData(prev => ({
        ...prev,
        otherAmenities: [...prev.otherAmenities, customAmenity.trim()]
      }));
      setCustomAmenity('');
    }
  };

  const removeCustomAmenity = (index) => {
    setFormData(prev => ({
      ...prev,
      otherAmenities: prev.otherAmenities.filter((_, i) => i !== index)
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.monthlyPrice) newErrors.monthlyPrice = 'Monthly price is required';
    if (formData.allowShortTerm && !formData.nightlyPrice) {
      newErrors.nightlyPrice = 'Nightly price is required for short-term rentals';
    }
    if (!formData.bedrooms) newErrors.bedrooms = 'Number of bedrooms is required';
    if (!formData.bathrooms) newErrors.bathrooms = 'Number of bathrooms is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.college.trim()) newErrors.college = 'College name is required';
    if (!formData.distanceFromCampus) newErrors.distanceFromCampus = 'Distance from campus is required';
    if (!formData.availableFrom) newErrors.availableFrom = 'Available from date is required';
    if (!formData.availableTo) newErrors.availableTo = 'Available to date is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.phoneNumber.trim()) newErrors.phoneNumber = 'Phone number is required';
    if (!formData.images.length) {
      newErrors.images = 'Please upload at least 1 image';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSnackbarMessage('');

    try {
      // Validate form before submission
      if (!validateForm()) {
        setSubmitError('Please fill in all required fields correctly');
        // Find first error and scroll to it
        const firstErrorField = Object.keys(errors)[0];
        const errorElement = document.querySelector(`[name="${firstErrorField}"]`);
        if (errorElement) {
          errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      // Show loading state
      setSnackbarMessage('Creating listing...');
      setSnackbarOpen(true);

      const data = new FormData();

      // Log form data for debugging
      console.log('Form Data before submission:', {
        ...formData,
        images: `${formData.images.length} images selected`
      });
      
      // Required fields validation with detailed error messages
      const requiredFields = [
        { name: 'title', label: 'Title' },
        { name: 'description', label: 'Description' },
        { name: 'monthlyPrice', label: 'Monthly Price' },
        { name: 'bedrooms', label: 'Bedrooms' },
        { name: 'bathrooms', label: 'Bathrooms' },
        { name: 'address', label: 'Address' },
        { name: 'college', label: 'College' },
        { name: 'distanceFromCampus', label: 'Distance from Campus' },
        { name: 'email', label: 'Email' },
        { name: 'phoneNumber', label: 'Phone Number' }
      ];

      for (const field of requiredFields) {
        const value = formData[field.name];
        if (!value || (typeof value === 'string' && !value.trim())) {
          throw new Error(`${field.label} is required`);
        }
        // Convert numbers to strings and trim strings
        data.append(field.name, typeof value === 'string' ? value.trim() : String(value));
      }

      // Handle dates with timezone consideration
      if (formData.availableFrom) {
        const fromDate = new Date(formData.availableFrom).toISOString();
        data.append('availableFrom', fromDate);
        console.log('Available From:', fromDate);
      }
      if (formData.availableTo) {
        const toDate = new Date(formData.availableTo).toISOString();
        data.append('availableTo', toDate);
        console.log('Available To:', toDate);
      }

      // Handle boolean fields
      data.append('allowShortTerm', String(Boolean(formData.allowShortTerm)));
      data.append('allowLongTerm', String(Boolean(formData.allowLongTerm)));

      // Handle optional fields with type conversion
      if (formData.nightlyPrice) {
        data.append('nightlyPrice', String(formData.nightlyPrice));
      }
      if (formData.minimumStay) {
        data.append('minimumStay', String(formData.minimumStay));
      }
      if (formData.maximumStay) {
        data.append('maximumStay', String(formData.maximumStay));
      }

      // Handle amenities and preferences
      data.append('amenities', JSON.stringify(formData.amenities || {}));
      data.append('otherAmenities', JSON.stringify(formData.otherAmenities || []));
      data.append('genderPreference', formData.genderPreference || 'any');

      // Handle images with validation
      if (!formData.images || formData.images.length === 0) {
        throw new Error('Please upload at least one image');
      }

      // Log image data before upload
      console.log('Images to upload:', formData.images.map(img => ({
        name: img.name,
        type: img.type,
        size: img.size
      })));
      
      // Process and validate each image before appending
      for (let i = 0; i < formData.images.length; i++) {
        const image = formData.images[i];
        if (!(image instanceof File)) {
          console.error(`Invalid image at index ${i}:`, image);
          throw new Error('One or more selected images are invalid. Please try uploading them again.');
        }
        
        // Validate image type
        if (!image.type.startsWith('image/')) {
          throw new Error(`File "${image.name}" is not a valid image`);
        }
        
        // Append valid image
        data.append('images', image);
        console.log(`Appending image ${i + 1}:`, {
          name: image.name,
          type: image.type,
          size: image.size
        });
      }

      // Log final FormData for debugging
      console.log('Final FormData entries:', Array.from(data.entries()).map(([key, value]) => {
        if (value instanceof File) {
          return [key, `File: ${value.name} (${value.type}, ${value.size} bytes)`];
        }
        return [key, value];
      }));

      const response = await listings.createListing(data);
      console.log('Listing created successfully:', response);
      
      // Show success message
      setSnackbarMessage('Listing created successfully!');
      setSnackbarOpen(true);
      
      // Navigate to the listings page after a short delay
      setTimeout(() => {
        navigate('/my-properties');
      }, 1500);
    } catch (error) {
      console.error('Error creating listing:', error);
      setSubmitError(error.message || 'Failed to create listing. Please try again.');
      setSnackbarMessage(error.message || 'Failed to create listing');
      setSnackbarOpen(true);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: { xs: 2, sm: 4 }, mb: { xs: 2, sm: 4 }, px: { xs: 2, sm: 3 } }}>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        message={snackbarMessage}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{
          top: { xs: '20px !important', sm: '24px !important' },
          '& .MuiSnackbarContent-root': {
            width: '100%',
            maxWidth: '90vw',
            fontSize: { xs: '0.875rem', sm: '1rem' }
          }
        }}
      />
      <Paper elevation={3} sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
        <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}>
          List Your Property
        </Typography>

        {submitError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {submitError}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Basic Information
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                error={!!errors.title}
                helperText={errors.title}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                multiline
                rows={4}
                error={!!errors.description}
                helperText={errors.description || "Include all details about the property, including bedrooms, bathrooms, and special features"}
                required
              />
            </Grid>

            {/* Location Information */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Location Information
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                error={!!errors.address}
                helperText={errors.address}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Autocomplete
                options={colleges}
                value={formData.college}
                onChange={(event, newValue) => {
                  setFormData(prev => ({
                    ...prev,
                    college: newValue || ''
                  }));
                  if (errors.college) {
                    setErrors(prev => ({ ...prev, college: '' }));
                  }
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="College"
                    required
                    error={!!errors.college}
                    helperText={errors.college}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Distance from Campus (miles)"
                name="distanceFromCampus"
                type="number"
                value={formData.distanceFromCampus}
                onChange={handleChange}
                error={!!errors.distanceFromCampus}
                helperText={errors.distanceFromCampus}
                required
                InputProps={{
                  endAdornment: <InputAdornment position="end">miles</InputAdornment>,
                }}
              />
            </Grid>

            {/* Property Details */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Property Details
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Number of Bedrooms"
                name="bedrooms"
                type="number"
                value={formData.bedrooms}
                onChange={handleChange}
                error={!!errors.bedrooms}
                helperText={errors.bedrooms}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Number of Bathrooms"
                name="bathrooms"
                type="number"
                value={formData.bathrooms}
                onChange={handleChange}
                error={!!errors.bathrooms}
                helperText={errors.bathrooms}
                required
              />
            </Grid>

            {/* Pricing and Availability */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Pricing and Availability
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Monthly Price"
                name="monthlyPrice"
                type="number"
                value={formData.monthlyPrice}
                onChange={handleChange}
                error={!!errors.monthlyPrice}
                helperText={errors.monthlyPrice}
                required
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.allowShortTerm}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      allowShortTerm: e.target.checked
                    }))}
                    name="allowShortTerm"
                  />
                }
                label="Allow Short-term Rentals"
              />
              {formData.allowShortTerm && (
                <TextField
                  fullWidth
                  label="Nightly Price"
                  name="nightlyPrice"
                  type="number"
                  value={formData.nightlyPrice}
                  onChange={handleChange}
                  error={!!errors.nightlyPrice}
                  helperText={errors.nightlyPrice}
                  required
                  InputProps={{
                    startAdornment: <InputAdornment position="start">$</InputAdornment>,
                  }}
                  sx={{ mt: 2 }}
                />
              )}
            </Grid>

            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Available From"
                  value={formData.availableFrom}
                  onChange={(newValue) => {
                    setFormData(prev => ({
                      ...prev,
                      availableFrom: newValue
                    }));
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      required: true,
                      error: !!errors.availableFrom,
                      helperText: errors.availableFrom
                    }
                  }}
                />
              </LocalizationProvider>
            </Grid>

            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Available To"
                  value={formData.availableTo}
                  onChange={(newValue) => {
                    setFormData(prev => ({
                      ...prev,
                      availableTo: newValue
                    }));
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      required: true,
                      error: !!errors.availableTo,
                      helperText: errors.availableTo
                    }
                  }}
                />
              </LocalizationProvider>
            </Grid>

            {/* Amenities */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Amenities
              </Typography>
              <FormGroup>
                <Grid container spacing={2}>
                  {Object.entries(amenitiesList).map(([key, label]) => (
                    <Grid item xs={12} sm={6} md={4} key={key}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={formData.amenities[key]}
                            onChange={() => handleAmenityChange(key)}
                            name={key}
                          />
                        }
                        label={label}
                      />
                    </Grid>
                  ))}
                </Grid>
              </FormGroup>
              
              {/* Custom Amenity Input */}
              <Box sx={{ mt: 2, display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                <TextField
                  label="Add Other Amenity"
                  value={customAmenity}
                  onChange={(e) => setCustomAmenity(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCustomAmenityAdd();
                    }
                  }}
                  sx={{ flexGrow: 1 }}
                />
                <Button
                  variant="contained"
                  onClick={handleCustomAmenityAdd}
                  disabled={!customAmenity.trim()}
                >
                  Add
                </Button>
              </Box>
              
              {/* Custom Amenities List */}
              {formData.otherAmenities.length > 0 && (
                <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {formData.otherAmenities.map((amenity, index) => (
                    <Chip
                      key={index}
                      label={amenity}
                      onDelete={() => removeCustomAmenity(index)}
                      color="primary"
                      variant="outlined"
                    />
                  ))}
                </Box>
              )}
            </Grid>

            {/* Gender Preference */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Preferred Gender
              </Typography>
              <FormControl fullWidth>
                <InputLabel>Gender Preference</InputLabel>
                <Select
                  value={formData.genderPreference}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    genderPreference: e.target.value
                  }))}
                  label="Gender Preference"
                >
                  <MenuItem value="any">Any Gender</MenuItem>
                  <MenuItem value="male">Male Only</MenuItem>
                  <MenuItem value="female">Female Only</MenuItem>
                </Select>
                <FormHelperText>Select the preferred gender for your property</FormHelperText>
              </FormControl>
            </Grid>

            {/* Contact Information */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Contact Information
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                error={!!errors.email}
                helperText={errors.email}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone Number"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                error={!!errors.phoneNumber}
                helperText={errors.phoneNumber}
                required
              />
            </Grid>

            {/* Image Upload */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Property Images
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <input
                  accept="image/*,.heic,.heif"
                  id="image-upload-input"
                  type="file"
                  multiple
                  onChange={handleImageChange}
                  required
                  style={{ display: 'none' }}
                />
                <label htmlFor="image-upload-input">
                  <Button
                    variant="contained"
                    component="span"
                    fullWidth
                    sx={{
                      height: { xs: '48px', sm: '56px' },
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }}
                    startIcon={<CloudUploadIcon />}
                  >
                    Choose Images (JPG, PNG, HEIC/HEIF)
                  </Button>
                </label>
                {errors.images && (
                  <FormHelperText error sx={{ mx: 1 }}>{errors.images}</FormHelperText>
                )}
                {formData.images.length > 0 && (
                  <Typography variant="body2" sx={{ mx: 1, color: 'success.main' }}>
                    Selected {formData.images.length} images
                  </Typography>
                )}
              </Box>
            </Grid>

            {/* Image Preview - Only show on desktop */}
            <Grid item xs={12}>
              {!isMobile && formData.images.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Preview Images
                  </Typography>
                  <ImageList 
                    sx={{ 
                      width: '100%',
                      height: { xs: 'auto', sm: 450 },
                      maxHeight: 600,
                      overflowY: 'auto',
                      '& .MuiImageListItem-root': {
                        height: { xs: 200, sm: 250 }
                      }
                    }}
                    cols={{ xs: 1, sm: 2, md: 3 }}
                    gap={16}
                  >
                    {formData.images.map((image, index) => (
                      <ImageListItem 
                        key={index}
                        sx={{
                          '& img': {
                            height: '100% !important',
                            objectFit: 'cover',
                            borderRadius: 1
                          }
                        }}
                      >
                        <img
                          src={URL.createObjectURL(image)}
                          alt={`Preview ${index + 1}`}
                          loading="lazy"
                        />
                        <ImageListItemBar
                          title={`Image ${index + 1}`}
                          sx={{
                            background: 'rgba(0, 0, 0, 0.7)',
                            borderBottomLeftRadius: 1,
                            borderBottomRightRadius: 1
                          }}
                          actionIcon={
                            <IconButton
                              onClick={() => removeImage(index)}
                              sx={{ color: 'rgba(255, 255, 255, 0.9)', mr: 1 }}
                              aria-label={`delete image ${index + 1}`}
                            >
                              <DeleteIcon />
                            </IconButton>
                          }
                        />
                      </ImageListItem>
                    ))}
                  </ImageList>
                </Box>
              )}
              
              {/* Show simple image count on mobile */}
              {isMobile && formData.images.length > 0 && (
                <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Typography variant="body1" color="primary" sx={{ fontWeight: 'medium' }}>
                    {formData.images.length} image{formData.images.length !== 1 ? 's' : ''} selected
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Preview disabled on mobile for better performance
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {formData.images.map((_, index) => (
                      <Chip
                        key={index}
                        label={`Image ${index + 1}`}
                        onDelete={() => removeImage(index)}
                        color="primary"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </Grid>

            {/* Submit Button */}
            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                fullWidth
                sx={{ mt: 2 }}
              >
                Create Listing
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Paper>
    </Container>
  );
}

export default CreateListing; 