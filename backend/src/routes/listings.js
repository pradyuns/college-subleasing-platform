const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const Listing = require('../models/Listing');
const jwt = require('jsonwebtoken');

// Middleware to verify authentication
const authenticate = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, 'your_jwt_secret');
    req.user = { _id: decoded.userId };
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// Configure multer for handling file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, uuidv4() + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Not an image! Please upload an image.'), false);
    }
  }
});

// Create a new listing - now with authentication
router.post('/', authenticate, upload.array('images', 8), async (req, res) => {
  try {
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

    // Get the uploaded image paths
    const imagePaths = req.files.map(file => file.path);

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
      images: imagePaths,
      availableFrom: new Date(availableFrom),
      availableTo: new Date(availableTo),
      allowShortTerm: allowShortTerm === 'true',
      allowLongTerm: allowLongTerm === 'true',
      minimumStay: parseInt(minimumStay) || 1,
      maximumStay: maximumStay ? (parseInt(maximumStay) || null) : null,
      amenities: JSON.parse(amenities),
      otherAmenities: JSON.parse(otherAmenities || '[]'),
      owner: req.user._id, // Now we can safely use the authenticated user's ID
      email,
      phoneNumber
    });

    await listing.save();
    res.status(201).json({ message: 'Listing created successfully', listing });
  } catch (error) {
    console.error('Error creating listing:', error);
    res.status(500).json({ message: 'Error creating listing', error: error.message });
  }
});

// Get listings by college
router.get('/college/:college', async (req, res) => {
  try {
    const { college } = req.params;
    const listings = await Listing.find({ college })
      .populate('owner', '_id')
      .select('title description monthlyPrice nightlyPrice bedrooms bathrooms address college distanceFromCampus images availableFrom availableTo allowShortTerm allowLongTerm minimumStay maximumStay amenities otherAmenities owner email phoneNumber');
    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching listings', error: error.message });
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