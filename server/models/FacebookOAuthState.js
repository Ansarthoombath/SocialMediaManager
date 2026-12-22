
const mongoose = require("mongoose");

const facebookOAuthStateSchema = new mongoose.Schema({
  state: {
    type: String,
    required: true,
    unique: true,
  },

  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  platform: {
    type: String,
    enum: ["facebook", "instagram"],
    required: true,
  },

  expiresAt: {
    type: Date,
    required: true,
    expires: 0,
  },
});

module.exports = mongoose.model(
  "FacebookOAuthState",
  facebookOAuthStateSchema
);
