const mongoose = require("mongoose");
const Challenge = require("../models/Challenge");
const dotenv = require("dotenv");

dotenv.config();

const challengeData = {
  "Forest Trail": {
    description: "Discover hidden paths in your city 🌳",
    maxProgress: 100,
    miniChallenges: [
      { title: "Walk 2 km 🚶‍♂️", max: 2, unit: "km", points: 50 },
      { title: "Walk 3 consecutive days 📅", max: 3, unit: "days", points: 100 },
      { title: "Explore hidden paths 🌳", max: 5, unit: "paths", points: 75 },
      { title: "Collect 10 leaves 🍃", max: 10, unit: "leaves", points: 30 },
    ]
  },
  "Mountain": {
    description: "Challenge yourself to climb stairs ⛰️",
    maxProgress: 100,
    miniChallenges: [
      { title: "Climb 50 stairs 🪜", max: 50, unit: "stairs", points: 60 },
      { title: "Reach 2000 steps 👣", max: 2000, unit: "steps", points: 100 },
      { title: "Climb 3 days in a row 📅", max: 3, unit: "days", points: 120 },
      { title: "Take a photo of the view 📸", max: 1, unit: "photo", points: 40 },
    ]
  },
  "Historic District": {
    description: "Explore your city's historic charm 🏛️",
    maxProgress: 100,
    miniChallenges: [
      { title: "Visit 3 landmarks 🏛️", max: 3, unit: "landmarks", points: 80 },
      { title: "Walk 1 km 🚶‍♀️", max: 1, unit: "km", points: 50 },
      { title: "Take 2 photos 📷", max: 2, unit: "photos", points: 40 },
      { title: "Read 3 info boards 📖", max: 3, unit: "boards", points: 60 },
    ]
  },
  "Riverside": {
    description: "Pledge to walk by the riverside 🌊",
    maxProgress: 100,
    miniChallenges: [
      { title: "Walk 2 km 🚶‍♂️", max: 2, unit: "km", points: 50 },
      { title: "Spot 5 birds 🦆", max: 5, unit: "birds", points: 70 },
      { title: "Walk 3 consecutive days 📅", max: 3, unit: "days", points: 100 },
      { title: "Take a water selfie 💧", max: 1, unit: "selfie", points: 40 },
    ]
  }
};

const seedChallenges = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    // Clear existing challenges
    await Challenge.deleteMany({});
    console.log("Cleared existing challenges");

    // Create new challenges
    for (const [title, data] of Object.entries(challengeData)) {
      const challenge = new Challenge({
        title,
        description: data.description,
        maxProgress: data.maxProgress,
        miniChallenges: data.miniChallenges
      });
      
      await challenge.save();
      console.log(`Created challenge: ${title}`);
    }

    console.log("Challenges seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding challenges:", error);
    process.exit(1);
  }
};

seedChallenges();