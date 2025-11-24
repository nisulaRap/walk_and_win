const Challenge = require("../models/Challenge");
const User = require("../models/User");

// Get all challenges
const getChallenges = async (req, res) => {
  try {
    const challenges = await Challenge.find().populate('participants.userId', 'username avatar score');
    res.json(challenges);
  } catch (err) {
    console.error("Error fetching challenges:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get single challenge by ID
const getChallengeById = async (req, res) => {
  try {
    const { id } = req.params;
    const challenge = await Challenge.findById(id).populate('participants.userId', 'username avatar score');
    
    if (!challenge) {
      return res.status(404).json({ error: "Challenge not found" });
    }
    
    res.json(challenge);
  } catch (err) {
    console.error("Error fetching challenge:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get challenge by title
const getChallengeByTitle = async (req, res) => {
  try {
    const { title } = req.params;
    const challenge = await Challenge.findOne({ title }).populate('participants.userId', 'username avatar score');
    
    if (!challenge) {
      return res.status(404).json({ error: "Challenge not found" });
    }
    
    res.json(challenge);
  } catch (err) {
    console.error("Error fetching challenge:", err);
    res.status(500).json({ error: err.message });
  }
};

// Create challenge with mini challenges
const createChallenge = async (req, res) => {
  try {
    const { title, description, maxProgress, miniChallenges } = req.body;

    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    // Check if challenge already exists
    const existingChallenge = await Challenge.findOne({ title });
    if (existingChallenge) {
      return res.status(400).json({ error: "Challenge with this title already exists" });
    }

    const challenge = new Challenge({
      title,
      description,
      maxProgress: maxProgress || 100,
      miniChallenges: miniChallenges || []
    });

    await challenge.save();
    
    // Populate the saved challenge
    const populatedChallenge = await Challenge.findById(challenge._id).populate('participants.userId', 'username avatar score');
    res.status(201).json(populatedChallenge);
  } catch (err) {
    console.error("Error creating challenge:", err);
    res.status(500).json({ error: err.message });
  }
};

// Add mini challenges to existing challenge
const addMiniChallenges = async (req, res) => {
  try {
    const { id } = req.params;
    const { miniChallenges } = req.body;

    const challenge = await Challenge.findById(id);
    if (!challenge) {
      return res.status(404).json({ error: "Challenge not found" });
    }

    challenge.miniChallenges.push(...miniChallenges);
    await challenge.save();

    const populatedChallenge = await Challenge.findById(id).populate('participants.userId', 'username avatar score');
    res.json(populatedChallenge);
  } catch (err) {
    console.error("Error adding mini challenges:", err);
    res.status(500).json({ error: err.message });
  }
};

// Join challenge
const joinChallenge = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }

    const challenge = await Challenge.findById(id);
    if (!challenge) {
      return res.status(404).json({ error: "Challenge not found" });
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Prevent duplicate joins
    if (challenge.participants.some((p) => p.userId.toString() === userId)) {
      return res.status(400).json({ error: "User already joined this challenge" });
    }

    // Initialize mini challenge progress for this user
    const miniChallengeProgress = challenge.miniChallenges.map(mc => ({
      miniChallengeId: mc._id.toString(),
      progress: 0,
      completed: false
    }));

    challenge.participants.push({ 
      userId, 
      progress: 0,
      miniChallengeProgress 
    });
    
    await challenge.save();

    const populatedChallenge = await Challenge.findById(id).populate('participants.userId', 'username avatar score');
    res.json(populatedChallenge);
  } catch (err) {
    console.error("Error joining challenge:", err);
    res.status(500).json({ error: err.message });
  }
};

// Update mini challenge progress
const updateMiniChallengeProgress = async (req, res) => {
  try {
    const { id, userId, miniChallengeId } = req.params;
    const { progress } = req.body;

    if (progress === undefined) {
      return res.status(400).json({ error: "Progress is required" });
    }

    const challenge = await Challenge.findById(id);
    if (!challenge) {
      return res.status(404).json({ error: "Challenge not found" });
    }

    const participant = challenge.participants.find(
      (p) => p.userId.toString() === userId
    );
    
    if (!participant) {
      return res.status(404).json({ error: "User not in this challenge" });
    }

    // Find the mini challenge progress
    const miniChallenge = participant.miniChallengeProgress.find(
      (mcp) => mcp.miniChallengeId === miniChallengeId
    );

    if (!miniChallenge) {
      return res.status(404).json({ error: "Mini challenge not found for this user" });
    }

    // Find the mini challenge template to get max value
    const miniChallengeTemplate = challenge.miniChallenges.find(
      (mc) => mc._id.toString() === miniChallengeId
    );

    if (!miniChallengeTemplate) {
      return res.status(404).json({ error: "Mini challenge template not found" });
    }

    const newProgress = Math.min(progress, miniChallengeTemplate.max);
    miniChallenge.progress = newProgress;
    miniChallenge.completed = newProgress >= miniChallengeTemplate.max;

    // Update overall progress (average of all mini challenges)
    const totalProgress = participant.miniChallengeProgress.reduce((sum, mcp) => {
      const mcTemplate = challenge.miniChallenges.find(mc => mc._id.toString() === mcp.miniChallengeId);
      return sum + (mcTemplate ? (mcp.progress / mcTemplate.max) * 100 : 0);
    }, 0);
    
    participant.progress = totalProgress / participant.miniChallengeProgress.length;

    await challenge.save();

    const populatedChallenge = await Challenge.findById(id).populate('participants.userId', 'username avatar score');
    res.json(populatedChallenge);
  } catch (err) {
    console.error("Error updating mini challenge progress:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get user's progress in a challenge
const getUserChallengeProgress = async (req, res) => {
  try {
    const { id, userId } = req.params;

    const challenge = await Challenge.findById(id).populate('participants.userId', 'username avatar score');
    if (!challenge) {
      return res.status(404).json({ error: "Challenge not found" });
    }

    const participant = challenge.participants.find(
      (p) => p.userId._id.toString() === userId
    );

    if (!participant) {
      return res.status(404).json({ error: "User not in this challenge" });
    }

    res.json({
      challenge: challenge.title,
      overallProgress: participant.progress,
      miniChallenges: participant.miniChallengeProgress.map(mcp => {
        const mcTemplate = challenge.miniChallenges.find(mc => mc._id.toString() === mcp.miniChallengeId);
        return {
          id: mcp.miniChallengeId,
          title: mcTemplate?.title,
          progress: mcp.progress,
          max: mcTemplate?.max,
          unit: mcTemplate?.unit,
          points: mcTemplate?.points,
          completed: mcp.completed
        };
      })
    });
  } catch (err) {
    console.error("Error getting user progress:", err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getChallenges,
  getChallengeById,
  getChallengeByTitle,
  createChallenge,
  addMiniChallenges,
  joinChallenge,
  updateMiniChallengeProgress,
  getUserChallengeProgress
};