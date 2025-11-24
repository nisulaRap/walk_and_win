const express = require('express');
const { 
    registerUser, 
    loginUser, 
    getMe, 
    updateDetails, 
    getUsers, 
    updateUserPoints,
    updateProfileImage,
    removeProfileImage
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { registerValidation, loginValidation, handleValidationErrors } = require('../middleware/validation');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/register', registerValidation, handleValidationErrors, registerUser);
router.post('/login', loginValidation, handleValidationErrors, loginUser);
router.get('/me', protect, getMe);
router.put('/updatedetails', protect, updateDetails);

// Image upload routes
router.put('/profile-image', protect, upload.single('image'), updateProfileImage);
router.delete('/profile-image', protect, removeProfileImage);

// Leaderboard routes
router.get("/users", getUsers);
router.post("/:id/points", updateUserPoints);

module.exports = router;