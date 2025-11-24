const mongoose = require('mongoose');

const popularCitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  coordinate: {
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    }
  },
  country: {
    type: String,
    required: true
  },
  region: {
    type: String
  }
}, {
  timestamps: true
});

popularCitySchema.index({ name: 'text' });
popularCitySchema.index({ country: 1 });

module.exports = mongoose.model('PopularCity', popularCitySchema);