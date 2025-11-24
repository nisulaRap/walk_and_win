const mongoose = require("mongoose");

const challengeSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true 
  },
  description: {
    type: String
  },
  maxProgress: {
    type: Number,
    default: 100
  },
  miniChallenges: [{
    title: {
      type: String,
      required: true
    },
    max: {
      type: Number,
      required: true
    },
    unit: {
      type: String,
      required: true
    },
    points: {
      type: Number,
      required: true
    }
  }],
  participants: [
    {
      userId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User" 
      },
      progress: { 
        type: Number, 
        default: 0 
      },
      miniChallengeProgress: [{
        miniChallengeId: {
          type: String,
          required: true
        },
        progress: {
          type: Number,
          default: 0
        },
        completed: {
          type: Boolean,
          default: false
        }
      }]
    }
  ]
}, {
  timestamps: true
});

module.exports = mongoose.model("Challenge", challengeSchema);