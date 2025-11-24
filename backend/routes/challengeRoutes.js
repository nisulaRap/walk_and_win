const express = require("express");
const {
  getChallenges,
  getChallengeById,
  getChallengeByTitle,
  createChallenge,
  addMiniChallenges,
  joinChallenge,
  updateMiniChallengeProgress,
  getUserChallengeProgress
} = require("../controllers/challengeController");

const router = express.Router();

router.get("/", getChallenges);
router.get("/:id", getChallengeById);
router.get("/title/:title", getChallengeByTitle);
router.post("/", createChallenge);
router.post("/:id/mini-challenges", addMiniChallenges);
router.post("/:id/join", joinChallenge);
router.put("/:id/progress/:userId/:miniChallengeId", updateMiniChallengeProgress);
router.get("/:id/progress/:userId", getUserChallengeProgress);

module.exports = router;