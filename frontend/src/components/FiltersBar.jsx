import React from 'react';
import {
  Box,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Typography,
  Grid,
  FormControlLabel,
  Switch,
  TextField,
  InputAdornment,
} from '@mui/material';
import SearchBar from './SearchBar';
import LocationOnIcon from '@mui/icons-material/LocationOn';

const FiltersBar = ({
  searchTerm,
  onSearchChange,
  addressSearch,
  onAddressSearchChange,
  priceRange,
  onPriceRangeChange,
  bedrooms,
  onBedroomsChange,
  sortBy,
  onSortChange,
  showShortTerm,
  onShowShortTermChange,
}) => {
  return (
    <Paper
      elevation={2}
      sx={{
        p: 3,
        mb: 3,
        borderRadius: 2,
        backgroundColor: '#f5f5f5',
      }}
    >
      <Grid container spacing={3}>
        {/* Search Bar */}
        <Grid item xs={12} md={6}>
          <SearchBar searchTerm={searchTerm} onSearchChange={onSearchChange} />
        </Grid>

        {/* Address Search */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search by address..."
            value={addressSearch}
            onChange={(e) => onAddressSearchChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LocationOnIcon />
                </InputAdornment>
              ),
              sx: {
                borderRadius: '8px',
                backgroundColor: 'white',
                '&:hover': {
                  backgroundColor: '#f8f8f8',
                },
              },
            }}
            sx={{
              mb: 2,
              '& .MuiOutlinedInput-root': {
                '& fieldset': {
                  borderColor: '#e0e0e0',
                },
                '&:hover fieldset': {
                  borderColor: '#bdbdbd',
                },
                '&.Mui-focused fieldset': {
                  borderColor: 'primary.main',
                },
              },
            }}
          />
        </Grid>

        {/* Price Range */}
        <Grid item xs={12} sm={6} md={3}>
          <Typography gutterBottom>Price Range</Typography>
          <Slider
            value={priceRange}
            onChange={onPriceRangeChange}
            valueLabelDisplay="auto"
            min={0}
            max={10000}
            step={100}
            marks={[
              { value: 0, label: '$0' },
              { value: 10000, label: '$10k' },
            ]}
          />
        </Grid>

        {/* Bedrooms */}
        <Grid item xs={12} sm={6} md={3}>
          <FormControl fullWidth>
            <InputLabel>Bedrooms</InputLabel>
            <Select
              value={bedrooms}
              onChange={onBedroomsChange}
              label="Bedrooms"
            >
              <MenuItem value="any">Any</MenuItem>
              <MenuItem value="1">1</MenuItem>
              <MenuItem value="2">2</MenuItem>
              <MenuItem value="3">3</MenuItem>
              <MenuItem value="4+">4+</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        {/* Sort By */}
        <Grid item xs={12} sm={6} md={3}>
          <FormControl fullWidth>
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortBy}
              onChange={onSortChange}
              label="Sort By"
            >
              <MenuItem value="price_low">Price: Low to High</MenuItem>
              <MenuItem value="price_high">Price: High to Low</MenuItem>
              <MenuItem value="date_new">Newest First</MenuItem>
              <MenuItem value="date_old">Oldest First</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        {/* Short Term Toggle */}
        <Grid item xs={12} sm={6} md={3}>
          <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
            <FormControlLabel
              control={
                <Switch
                  checked={showShortTerm}
                  onChange={onShowShortTermChange}
                />
              }
              label="Show Short Term"
            />
          </Box>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default FiltersBar; 