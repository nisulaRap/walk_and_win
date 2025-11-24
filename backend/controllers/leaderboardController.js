const User = require("../models/User");

// 📊 Get leaderboard (top 10)
const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find().sort({ score: -1 }).limit(10);
    res.json(users);
  } catch (err) {
    console.error("Error fetching leaderboard:", err);
    res.status(500).json({ error: err.message });
  }
};

// 🟢 Add or update user score (when completing a challenge)
const updateUserScore = async (req, res) => {
  try {
    const { name, avatar, score } = req.body;

    if (!name || score === undefined) {
      return res.status(400).json({ error: "Name and score are required" });
    }

    // Find existing user or create a new one
    let user = await User.findOne({ username: name });
    
    if (!user) {
      // If creating new user for leaderboard, you might want to handle this differently
      return res.status(404).json({ error: "User not found" });
    } else {
      user.score += score;
      if (avatar) {
        user.avatar = avatar;
      }
    }

    await user.save();

    // Emit update event via socket
    const leaderboard = await User.find().sort({ score: -1 }).limit(10);
    req.io.emit("leaderboardUpdated", leaderboard);

    res.json({ message: "Score updated successfully", user });
  } catch (err) {
    console.error("Error updating user score:", err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getLeaderboard, updateUserScore };