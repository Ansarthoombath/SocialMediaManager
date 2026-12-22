const mongoose = require("mongoose");

const adAccountSchema = new mongoose.Schema(
  {
    platform: { type: String, required: true },
    userId: { type: String, required: true },
    name: { type: String, default: "Unknown" },
    email: { type: String, default: "N/A" },
    accessToken: { type: String, required: true },
    adAccountId: { type: String, required: true },
    adAccountName: { type: String },
    adAccountStatus: { type: String },
    currency: { type: String },
    amountSpent: { type: String },
    balance: { type: String },
    businessName: { type: String },
    timezone: { type: String },
    fundingSource: { type: mongoose.Schema.Types.Mixed }
  },
  { 
    collection: "AdAccount",
    timestamps: true // Adds createdAt and updatedAt fields automatically
  }
);

// Removed compound index for (userId + adAccountId) uniqueness

module.exports = mongoose.model("AdAccount", adAccountSchema);
