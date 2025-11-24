const mongoose = require('mongoose');

const favouriteRouteSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  name: { 
    type: String, 
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    enum: ['park', 'shaded_street', 'sports_ground', 'green_area'],
    default: 'green_area'
  },
  origin: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  destination: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  waypoints: [
    {
      lat: Number,
      lng: Number
    }
  ],
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

favouriteRouteSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('FavouriteRoute', favouriteRouteSchema);