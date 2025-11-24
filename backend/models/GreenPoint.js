const mongoose = require('mongoose');

const greenPointSchema = new mongoose.Schema({
  pointId: {
    type: Number,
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
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['park', 'green_area', 'shaded_street', 'sports_ground'],
    required: true
  },
  color: {
    type: String,
    required: true
  },
  city: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

greenPointSchema.index({ 'coordinate.latitude': 1, 'coordinate.longitude': 1 });
greenPointSchema.index({ city: 1 });
greenPointSchema.index({ type: 1 });
greenPointSchema.index({ title: 'text', description: 'text', city: 'text' });

module.exports = mongoose.model('GreenPoint', greenPointSchema);