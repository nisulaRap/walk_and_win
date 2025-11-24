const express = require('express');
const router = express.Router();
const { search, getAllGreenPoints, getAllCities, getGreenPointsInRegion } = require('../controllers/searchController');

router.get('/search', search);
router.get('/green-points', getAllGreenPoints);
router.get('/green-points/region', getGreenPointsInRegion);
router.get('/cities', getAllCities);

module.exports = router;