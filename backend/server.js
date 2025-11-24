const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require("socket.io");
const path = require('path');

dotenv.config();

const connectDB = require('./config/database');
connectDB();

const app = express();

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(cors({
    origin: ['http://localhost:19006', 'http://your-frontend-domain.com', 'http://192.168.16.148:19006'],
    credentials: true
}));

// Server + socket.io
const server = http.createServer(app);
const io = new Server(server, { 
    cors: { 
        origin: ['http://localhost:19006', 'http://your-frontend-domain.com', 'http://192.168.16.148:19006'],
        credentials: true 
    } 
});

// Make io available to routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

io.on("connection", (socket) => {
  console.log("⚡ User connected");
  socket.on("disconnect", () => console.log("❌ User disconnected"));
});

// check server
app.post('/api/test', (req, res) => {
    console.log('Test body:', req.body);
    res.json({ received: req.body });
});

// Import routes
const authRoutes = require('./routes/authRoutes');
const favouriteRouteRoutes = require('./routes/favouriteRouteRoutes');
const searchRoutes = require('./routes/searchRoutes');
const leaderboardRoutes = require('./routes/leaderboardRoutes');
const challengeRoutes = require('./routes/challengeRoutes');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/favourites', favouriteRouteRoutes);
app.use('/api', searchRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/challenges', challengeRoutes);

app.get('/', (req, res) => {
    res.json({ message: 'API is running...' });
});

app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
    console.error('Error:', err);
    console.error('Stack:', err.stack);
    res.status(500).json({ 
        message: 'Something went wrong!',
        error: err.message 
    });
});

const PORT = process.env.PORT || 5000;

// Use server.listen instead of app.listen to support Socket.io
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});