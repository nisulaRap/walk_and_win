const express = require('express');
const { protect } = require('../middleware/auth');
const { createFavouriteRoute, getFavouriteRoutes, getFavouriteRoute, updateFavouriteRoute, deleteFavouriteRoute, } = require('../controllers/favouriteRouteController');
const router = express.Router();

router.post('/', protect, createFavouriteRoute);
router.get('/', protect, getFavouriteRoutes);
router.get('/:id', protect, getFavouriteRoute);
router.put('/:id', protect, updateFavouriteRoute);
router.delete('/:id', protect, deleteFavouriteRoute);

module.exports = router;