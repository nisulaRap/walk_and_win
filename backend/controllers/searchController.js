const GreenPoint = require('../models/GreenPoint');
const PopularCity = require('../models/PopularCity');

exports.search = async (req, res) => {
  try {
    const { query, limit = 20 } = req.query;

    if (!query || query.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const searchQuery = query.trim().toLowerCase();

    const greenPoints = await GreenPoint.find({
      $or: [
        { title: { $regex: searchQuery, $options: 'i' } },
        { city: { $regex: searchQuery, $options: 'i' } },
        { type: { $regex: searchQuery, $options: 'i' } },
        { description: { $regex: searchQuery, $options: 'i' } }
      ]
    }).limit(parseInt(limit));

    const greenPointResults = greenPoints.map(point => ({
      id: point.pointId,
      coordinate: point.coordinate,
      title: point.title,
      description: point.description,
      type: point.type,
      color: point.color,
      city: point.city,
      isLocation: false
    }));

    const citiesInGreenPoints = greenPointResults.map(gp => gp.city.toLowerCase());
    const cities = await PopularCity.find({
      name: { $regex: searchQuery, $options: 'i' },
      name: { $nin: citiesInGreenPoints.map(c => new RegExp(`^${c}$`, 'i')) }
    }).limit(parseInt(limit) - greenPointResults.length);

    const cityResults = cities.map(city => ({
      id: `city_${city.name}`,
      title: city.name,
      coordinate: city.coordinate,
      type: 'city',
      country: city.country,
      isLocation: true
    }));

    const allResults = [...greenPointResults, ...cityResults].slice(0, parseInt(limit));

    res.status(200).json({
      success: true,
      count: allResults.length,
      data: allResults
    });

  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      success: false,
      message: 'Error performing search',
      error: error.message
    });
  }
};

exports.getAllGreenPoints = async (req, res) => {
  try {
    const { city, type } = req.query;
    
    let filter = {};
    if (city) filter.city = { $regex: city, $options: 'i' };
    if (type) filter.type = type;

    const greenPoints = await GreenPoint.find(filter).sort({ city: 1, title: 1 });

    const formattedPoints = greenPoints.map(point => ({
      id: point.pointId,
      coordinate: point.coordinate,
      title: point.title,
      description: point.description,
      type: point.type,
      color: point.color,
      city: point.city
    }));

    res.status(200).json({
      success: true,
      count: formattedPoints.length,
      data: formattedPoints
    });

  } catch (error) {
    console.error('Error fetching green points:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching green points',
      error: error.message
    });
  }
};

exports.getAllCities = async (req, res) => {
  try {
    const cities = await PopularCity.find().sort({ name: 1 });

    const formattedCities = cities.map(city => ({
      name: city.name,
      coordinate: city.coordinate,
      country: city.country,
      region: city.region
    }));

    res.status(200).json({
      success: true,
      count: formattedCities.length,
      data: formattedCities
    });

  } catch (error) {
    console.error('Error fetching cities:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching cities',
      error: error.message
    });
  }
};

exports.getGreenPointsInRegion = async (req, res) => {
  try {
    const { latitude, longitude, latitudeDelta, longitudeDelta } = req.query;

    if (!latitude || !longitude || !latitudeDelta || !longitudeDelta) {
      return res.status(400).json({
        success: false,
        message: 'Missing required parameters: latitude, longitude, latitudeDelta, longitudeDelta'
      });
    }

    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);
    const latDelta = parseFloat(latitudeDelta);
    const lonDelta = parseFloat(longitudeDelta);

    const greenPoints = await GreenPoint.find({
      'coordinate.latitude': {
        $gte: lat - latDelta,
        $lte: lat + latDelta
      },
      'coordinate.longitude': {
        $gte: lon - lonDelta,
        $lte: lon + lonDelta
      }
    });

    const formattedPoints = greenPoints.map(point => ({
      id: point.pointId,
      coordinate: point.coordinate,
      title: point.title,
      description: point.description,
      type: point.type,
      color: point.color,
      city: point.city
    }));

    res.status(200).json({
      success: true,
      count: formattedPoints.length,
      data: formattedPoints
    });

  } catch (error) {
    console.error('Error fetching green points in region:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching green points in region',
      error: error.message
    });
  }
};