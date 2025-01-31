const express = require('express');
const router = express.Router();
const { upload } = require('../config/s3');
const Listing = require('../models/Listing');
const jwt = require('jsonwebtoken');

// Middleware to verify authentication
const authenticate = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { _id: decoded.userId };
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// Create a new listing with direct S3 upload
router.post('/', authenticate, upload.array('images', 8), async (req, res) => {
  try {
    // Log authentication info
    console.log('Authentication info:', {
      userId: req.user._id,
      headers: {
        origin: req.headers.origin,
        'user-agent': req.headers['user-agent']
      }
    });

    // Log the entire request for debugging
    console.log('Received listing creation request:', {
      body: req.body,
      filesCount: req.files ? req.files.length : 0,
      hasFiles: !!req.files,
      fileLocations: req.fileLocations,
      cookies: req.cookies,
      method: req.method,
      path: req.path
    });

    // Validate required fields
    if (!req.files || req.files.length === 0) {
      throw new Error('At least one image is required');
    }
    
    const {
      title,
      description,
      monthlyPrice,
      nightlyPrice,
      bedrooms,
      bathrooms,
      address,
      college,
      distanceFromCampus,
      availableFrom,
      availableTo,
      allowShortTerm,
      allowLongTerm,
      minimumStay,
      maximumStay,
      amenities,
      otherAmenities,
      email,
      phoneNumber
    } = req.body;

    // Get the S3 URLs from the middleware
    const imageUrls = req.fileLocations;

    console.log('Creating listing with images:', {
      title,
      imageUrls,
      imageCount: imageUrls.length,
      college
    });

    // Create the listing in the database
    const listing = new Listing({
      title,
      description,
      monthlyPrice: parseFloat(monthlyPrice) || 0,
      nightlyPrice: parseFloat(nightlyPrice) || 0,
      bedrooms: parseInt(bedrooms) || 0,
      bathrooms: parseInt(bathrooms) || 0,
      address,
      college,
      distanceFromCampus: parseFloat(distanceFromCampus) || 0,
      images: imageUrls,
      availableFrom: new Date(availableFrom),
      availableTo: new Date(availableTo),
      allowShortTerm: allowShortTerm === 'true',
      allowLongTerm: allowLongTerm === 'true',
      minimumStay: parseInt(minimumStay) || 1,
      maximumStay: maximumStay ? parseInt(maximumStay) : null,
      amenities: typeof amenities === 'string' ? JSON.parse(amenities) : amenities,
      otherAmenities: typeof otherAmenities === 'string' ? JSON.parse(otherAmenities) : otherAmenities,
      owner: req.user._id,
      email,
      phoneNumber
    });

    console.log('Attempting to save listing with images:', {
      imageUrls,
      listingData: listing.toObject()
    });

    await listing.save();
    
    console.log('Listing created successfully:', {
      listingId: listing._id,
      imageCount: listing.images.length,
      images: listing.images
    });
    
    res.status(201).json({ 
      message: 'Listing created successfully', 
      listing: listing.toObject() 
    });
  } catch (error) {
    console.error('Error creating listing:', {
      error: error.message,
      stack: error.stack,
      validationErrors: error.errors,
      files: req.files?.length,
      body: req.body
    });

    // Handle specific error cases
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Invalid listing data',
        errors: Object.keys(error.errors).map(key => ({
          field: key,
          message: error.errors[key].message
        }))
      });
    }

    if (error.message.includes('image')) {
      return res.status(400).json({
        message: error.message,
        field: 'images'
      });
    }

    res.status(500).json({ 
      message: 'Error creating listing', 
      error: error.message
    });
  }
});

// Get listings by college
router.get('/college/:college', async (req, res) => {
  try {
    const { college } = req.params;
    const decodedCollege = decodeURIComponent(college);
    console.log('Fetching listings for college:', decodedCollege);
    
    const listings = await Listing.find({ college: decodedCollege })
      .populate('owner', '_id')
      .select('title description monthlyPrice nightlyPrice bedrooms bathrooms address college distanceFromCampus images availableFrom availableTo allowShortTerm allowLongTerm minimumStay maximumStay amenities otherAmenities owner email phoneNumber');
    
    console.log(`Found ${listings.length} listings for college:`, decodedCollege);
    
    // Convert owner ObjectId to string for easier comparison in frontend
    const listingsWithStringIds = listings.map(listing => ({
      ...listing.toObject(),
      owner: listing.owner ? { _id: listing.owner._id.toString() } : null
    }));
    
    // Return empty array if no listings found
    res.json(listingsWithStringIds);
  } catch (error) {
    console.error('Error fetching listings:', error);
    res.status(500).json({ 
      message: 'Error fetching listings',
      error: error.message 
    });
  }
});

// Get listings for authenticated user
router.get('/my-listings', authenticate, async (req, res) => {
  try {
    const listings = await Listing.find({ owner: req.user._id })
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    // Convert owner ObjectId to string for easier comparison in frontend
    const listingsWithStringIds = listings.map(listing => ({
      ...listing.toObject(),
      owner: listing.owner ? {
        _id: listing.owner._id.toString(),
        name: listing.owner.name,
        email: listing.owner.email
      } : null
    }));

    res.json(listingsWithStringIds);
  } catch (error) {
    console.error('Error fetching user listings:', error);
    res.status(500).json({ 
      message: 'Error fetching your listings',
      error: error.message 
    });
  }
});

// Delete a listing
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    // Check if the authenticated user is the owner of the listing
    if (listing.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this listing' });
    }

    await listing.deleteOne();
    res.json({ message: 'Listing deleted successfully' });
  } catch (error) {
    console.error('Error deleting listing:', error);
    res.status(500).json({ message: 'Error deleting listing' });
  }
});

module.exports = router; 