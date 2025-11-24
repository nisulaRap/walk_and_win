const FavouriteRoute = require('../models/FavouriteRoute');

// Create
exports.createFavouriteRoute = async (req, res) => {
  try {
    console.log('Request body:', req.body);
    console.log('Request headers:', req.headers);
    console.log('User:', req.user);

    if (!req.body) {
      return res.status(400).json({ message: 'Request body is missing' });
    }

    const { name, origin, destination, waypoints, description, type } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Name is required' });
    }

    if (!origin || !origin.lat || !origin.lng) {
      return res.status(400).json({ message: 'Valid origin coordinates are required' });
    }

    if (!destination || !destination.lat || !destination.lng) {
      return res.status(400).json({ message: 'Valid destination coordinates are required' });
    }

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const route = await FavouriteRoute.create({
      user: req.user._id,
      name,
      origin,
      destination,
      waypoints: waypoints || [],
      description: description || '',
      type: type || 'green_area'
    });

    console.log('Route created:', route);
    res.status(201).json(route);
  } catch (error) {
    console.error('Error creating favourite route:', error);
    res.status(500).json({ 
      message: 'Error creating favourite route',
      error: error.message 
    });
  }
};

// Read all for user
exports.getFavouriteRoutes = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const routes = await FavouriteRoute.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(routes);
  } catch (error) {
    console.error('Error fetching favourite routes:', error);
    res.status(500).json({ 
      message: 'Error fetching favourite routes',
      error: error.message 
    });
  }
};

// Read single
exports.getFavouriteRoute = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const route = await FavouriteRoute.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });

    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }

    res.json(route);
  } catch (error) {
    console.error('Error fetching route:', error);
    res.status(500).json({ 
      message: 'Error fetching route',
      error: error.message 
    });
  }
};

// Update
exports.updateFavouriteRoute = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const { name, origin, destination, waypoints, description, type } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (origin) updateData.origin = origin;
    if (destination) updateData.destination = destination;
    if (waypoints !== undefined) updateData.waypoints = waypoints;
    if (description !== undefined) updateData.description = description;
    if (type) updateData.type = type;

    const route = await FavouriteRoute.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updateData,
      { new: true, runValidators: true }
    );

    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }

    res.json(route);
  } catch (error) {
    console.error('Error updating route:', error);
    res.status(500).json({ 
      message: 'Error updating route',
      error: error.message 
    });
  }
};

// Delete
exports.deleteFavouriteRoute = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const route = await FavouriteRoute.findOneAndDelete({ 
      _id: req.params.id, 
      user: req.user._id 
    });

    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }

    res.json({ 
      message: 'Route deleted successfully',
      deletedRoute: route 
    });
  } catch (error) {
    console.error('Error deleting route:', error);
    res.status(500).json({ 
      message: 'Error deleting route',
      error: error.message 
    });
  }
};