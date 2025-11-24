const express = require("express");
const { getLeaderboard, updateUserScore } = require("../controllers/leaderboardController");

const router = express.Router();

// GET leaderboard
router.get("/", getLeaderboard);

// POST when a user finishes a challenge
router.post("/update", updateUserScore);

module.exports = router;