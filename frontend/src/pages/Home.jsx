import React, { useState, useEffect } from 'react';
import { Container, Typography, Box } from '@mui/material';
import FiltersBar from '../components/FiltersBar';
import ListingGrid from '../components/ListingGrid';
import { listings } from '../services/api';

const Home = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [addressSearch, setAddressSearch] = useState('');
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [bedrooms, setBedrooms] = useState('any');
  const [sortBy, setSortBy] = useState('date_new');
  const [showShortTerm, setShowShortTerm] = useState(false);
  const [allListings, setAllListings] = useState([]);
  const [filteredListings, setFilteredListings] = useState([]);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await listings.getListings();
        setAllListings(response);
        setFilteredListings(response);
      } catch (error) {
        console.error('Error fetching listings:', error);
      }
    };
    fetchListings();
  }, []);

  useEffect(() => {
    // Filter and sort listings based on current filters
    let filtered = [...allListings];

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(listing => 
        listing.title.toLowerCase().includes(searchLower) ||
        listing.description.toLowerCase().includes(searchLower)
      );
    }

    // Apply address search filter
    if (addressSearch) {
      const addressLower = addressSearch.toLowerCase();
      filtered = filtered.filter(listing =>
        listing.address.toLowerCase().includes(addressLower)
      );
    }

    // Apply price range filter
    filtered = filtered.filter(listing => {
      const price = listing.monthlyPrice || listing.nightlyPrice || 0;
      return price >= priceRange[0] && price <= priceRange[1];
    });

    // Apply bedrooms filter
    if (bedrooms !== 'any') {
      if (bedrooms === '4+') {
        filtered = filtered.filter(listing => listing.bedrooms >= 4);
      } else {
        filtered = filtered.filter(listing => listing.bedrooms === parseInt(bedrooms));
      }
    }

    // Apply short term filter
    if (!showShortTerm) {
      filtered = filtered.filter(listing => listing.allowLongTerm);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price_low':
          return (a.monthlyPrice || a.nightlyPrice) - (b.monthlyPrice || b.nightlyPrice);
        case 'price_high':
          return (b.monthlyPrice || b.nightlyPrice) - (a.monthlyPrice || a.nightlyPrice);
        case 'date_new':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'date_old':
          return new Date(a.createdAt) - new Date(b.createdAt);
        default:
          return 0;
      }
    });

    setFilteredListings(filtered);
  }, [searchTerm, addressSearch, priceRange, bedrooms, sortBy, showShortTerm, allListings]);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom align="center">
        Find Your Perfect College Housing
      </Typography>

      <FiltersBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        addressSearch={addressSearch}
        onAddressSearchChange={setAddressSearch}
        priceRange={priceRange}
        onPriceRangeChange={(_, newValue) => setPriceRange(newValue)}
        bedrooms={bedrooms}
        onBedroomsChange={(e) => setBedrooms(e.target.value)}
        sortBy={sortBy}
        onSortChange={(e) => setSortBy(e.target.value)}
        showShortTerm={showShortTerm}
        onShowShortTermChange={(e) => setShowShortTerm(e.target.checked)}
      />

      <Box sx={{ mt: 4 }}>
        <ListingGrid listings={filteredListings} />
      </Box>
    </Container>
  );
};

export default Home; 