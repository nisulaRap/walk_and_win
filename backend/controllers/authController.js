const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const fs = require('fs');
const path = require('path');

const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({ username, email, password });

        if (user) {
            res.status(201).json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                token: generateToken(user._id)
            });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select('+password');

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                image: user.image,
                token: generateToken(user._id)
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during login' });
    }
};

const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        res.json({
            _id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            image: user.image
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const updateDetails = async (req, res) => {
    try {
        const fieldsToUpdate = {
            username: req.body.username,
            email: req.body.email
        };

        const user = await User.findByIdAndUpdate(req.user._id, fieldsToUpdate, {
            new: true,
            runValidators: true
        });

        res.json({
            _id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            image: user.image
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during update' });
    }
};

const getUsers = async (req, res) => {
    try {
        const users = await User.find().sort({ score: -1 });
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateUserPoints = async (req, res) => {
    try {
        const { id } = req.params;
        const { points } = req.body;

        const user = await User.findById(id);
        if (!user) return res.status(404).json({ error: "User not found" });

        user.score += points;
        await user.save();

        // Emit real-time update
        req.io.emit("leaderboardUpdate", { userId: user._id, newScore: user.score });

        res.json({ success: true, user });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateProfileImage = async (req, res) => {
    try {
        console.log('=== UPDATE PROFILE IMAGE ===');
        console.log('File received:', req.file);
        console.log('User:', req.user._id);

        if (!req.file) {
            return res.status(400).json({ message: 'No image file provided' });
        }

        // Construct the image URL - make sure this matches your server setup
        const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
        console.log('Image URL:', imageUrl);

        // Update user with new image URL
        const user = await User.findByIdAndUpdate(
            req.user._id, 
            { image: imageUrl }, 
            { new: true, runValidators: true }
        );

        console.log('User updated:', user);

        res.json({
            _id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            image: user.image,
            message: 'Profile image updated successfully'
        });
    } catch (error) {
        console.error('Error updating profile image:', error);
        
        // Clean up uploaded file if error occurs
        if (req.file && req.file.path) {
            try {
                fs.unlinkSync(req.file.path);
            } catch (unlinkError) {
                console.error('Error deleting file:', unlinkError);
            }
        }
        
        res.status(500).json({ message: 'Server error during profile image update', error: error.message });
    }
};

const removeProfileImage = async (req, res) => {
    try {
        console.log('=== REMOVE PROFILE IMAGE ===');
        console.log('User:', req.user._id);

        const user = await User.findById(req.user._id);
        
        if (user.image) {
            // Extract filename from URL
            const filename = user.image.split('/').pop();
            const filePath = path.join(__dirname, '../uploads', filename);
            
            // Delete the file if it exists
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                console.log('File deleted:', filePath);
            }
        }

        // Update user to remove image URL
        user.image = '';
        await user.save();

        res.json({
            _id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            image: user.image,
            message: 'Profile image removed successfully'
        });
    } catch (error) {
        console.error('Error removing profile image:', error);
        res.status(500).json({ message: 'Server error during profile image removal', error: error.message });
    }
};

module.exports = { 
    registerUser, 
    loginUser, 
    getMe, 
    updateDetails, 
    getUsers, 
    updateUserPoints, 
    updateProfileImage,
    removeProfileImage
};