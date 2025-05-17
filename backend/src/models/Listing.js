const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        const wordCount = v.trim().split(/\s+/).length;
        return wordCount <= 15 && v.length <= 100;
      },
      message: 'Title must not exceed 15 words or 100 characters'
    }
  },
  description: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        const wordCount = v.trim().split(/\s+/).length;
        return wordCount <= 100 && v.length <= 600;
      },
      message: 'Description must not exceed 100 words or 600 characters'
    }
  },
  monthlyPrice: {
    type: Number,
    required: function() { return this.allowLongTerm; }
  },
  nightlyPrice: {
    type: Number,
    required: function() { return this.allowShortTerm; }
  },
  bedrooms: {
    type: Number,
    required: true
  },
  bathrooms: {
    type: Number,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  college: {
    type: String,
    required: true
  },
  distanceFromCampus: {
    type: Number,
    required: true,
    min: [0, 'Distance cannot be negative'],
    validate: {
      validator: function(v) {
        // Check if the number has at most one decimal place
        // Allows integers and numbers like 1.5, 2.0, but not 1.55
        return /^-?\d+(\.\d{0,1})?$/.test(String(v));
      },
      message: props => `${props.value} is not a valid distance. Distance can have at most one decimal place.`
    }
  },
  images: {
    type: [String],
    default: []
  },
  availableFrom: {
    type: Date,
    required: true
  },
  availableTo: {
    type: Date,
    required: true
  },
  allowShortTerm: {
    type: Boolean,
    default: true
  },
  allowLongTerm: {
    type: Boolean,
    default: true
  },
  minimumStay: {
    type: Number,
    required: true,
    default: 1
  },
  maximumStay: {
    type: Number
  },
  amenities: {
    type: Map,
    of: Boolean,
    default: {}
  },
  otherAmenities: [{
    type: String
  }],
  genderPreference: {
    type: String,
    enum: ['male', 'female', 'any'],
    default: 'any',
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phoneNumber: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

const Listing = mongoose.model('Listing', listingSchema);
module.exports = Listing; 