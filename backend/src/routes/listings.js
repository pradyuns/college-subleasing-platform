const express = require('express');
const router = express.Router();
const { upload, deleteFromS3 } = require('../config/s3');
const Listing = require('../models/Listing');
const jwt = require('jsonwebtoken');

// Middleware to verify authentication
const authenticate = async (req, res, next) => {
  try {
    let token = req.cookies.token;
    
    // Also check Authorization header if no cookie token
    if (!token && req.headers.authorization) {
      const authHeader = req.headers.authorization;
      if (authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      console.log('Authentication failed: No token found', {
        hasCookies: !!req.cookies,
        hasAuthHeader: !!req.headers.authorization,
        headers: req.headers
      });
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { _id: decoded.userId };
    
    console.log('Authentication successful:', {
      userId: decoded.userId,
      tokenSource: req.cookies.token ? 'cookie' : 'header'
    });
    
    next();
  } catch (error) {
    console.error('Authentication error:', {
      error: error.message,
      stack: error.stack,
      headers: req.headers
    });
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// Create a new listing with direct S3 upload
router.post('/', authenticate, upload.array('images', 4), async (req, res) => {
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

    // Get the S3 URLs from the middleware
    const imageUrls = req.fileLocations;

    // Parse amenities and other amenities from the request body
    let amenities = {};
    let otherAmenities = [];
    
    try {
      amenities = JSON.parse(req.body.amenities || '{}');
      otherAmenities = JSON.parse(req.body.otherAmenities || '[]');
    } catch (error) {
      console.error('Error parsing amenities:', error);
      amenities = {};
      otherAmenities = [];
    }

    // Ensure gender preference is set correctly
    const genderPreference = req.body.genderPreference || 'any';

    // Create the listing with all fields
    const listing = new Listing({
      owner: req.user._id,
      title: req.body.title,
      description: req.body.description,
      monthlyPrice: req.body.monthlyPrice,
      nightlyPrice: req.body.nightlyPrice,
      bedrooms: req.body.bedrooms,
      bathrooms: req.body.bathrooms,
      address: req.body.address,
      college: req.body.college,
      distanceFromCampus: req.body.distanceFromCampus,
      availableFrom: req.body.availableFrom,
      availableTo: req.body.availableTo,
      allowShortTerm: req.body.allowShortTerm === 'true',
      allowLongTerm: req.body.allowLongTerm === 'true',
      minimumStay: req.body.minimumStay,
      maximumStay: req.body.maximumStay,
      amenities: amenities,
      otherAmenities: otherAmenities,
      genderPreference: genderPreference,
      images: imageUrls,
      email: req.body.email,
      phoneNumber: req.body.phoneNumber
    });

    console.log('Creating listing with data:', {
      amenities,
      otherAmenities,
      genderPreference,
      images: imageUrls.length
    });

    await listing.save();

    // Send response with appropriate headers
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
      .select('title description monthlyPrice nightlyPrice bedrooms bathrooms address college distanceFromCampus images availableFrom availableTo allowShortTerm allowLongTerm minimumStay maximumStay amenities otherAmenities genderPreference owner email phoneNumber');
    
    console.log(`Found ${listings.length} listings for college:`, decodedCollege);
    
    // Convert owner ObjectId to string and ensure amenities is an object
    const listingsWithStringIds = listings.map(listing => {
      const listingObj = listing.toObject();
      return {
        ...listingObj,
        owner: listing.owner ? { _id: listing.owner._id.toString() } : null,
        amenities: Object.fromEntries(listing.amenities),
        genderPreference: listing.genderPreference || 'any'
      };
    });
    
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

    // Delete images from S3
    if (listing.images && listing.images.length > 0) {
      const imageKeys = listing.images.map(imageUrl => {
        // Extract key from URL (e.g., https://bucket.s3.region.amazonaws.com/key)
        try {
          const url = new URL(imageUrl);
          return url.pathname.substring(1); // Remove leading '/'
        } catch (e) {
          console.error('Invalid image URL:', imageUrl, e);
          return null; // Or handle error appropriately
        }
      }).filter(key => key); // Filter out any nulls from parsing errors

      if (imageKeys.length > 0) {
        console.log('Deleting images from S3:', imageKeys);
        await Promise.all(imageKeys.map(key => deleteFromS3(key)));
        console.log('Successfully deleted images from S3.');
      }
    }

    await listing.deleteOne();
    res.json({ message: 'Listing deleted successfully' });
  } catch (error) {
    console.error('Error deleting listing:', error);
    res.status(500).json({ message: 'Error deleting listing' });
  }
});

module.exports = router; 