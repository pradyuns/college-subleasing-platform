const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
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
    min: [0, 'Distance cannot be negative']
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