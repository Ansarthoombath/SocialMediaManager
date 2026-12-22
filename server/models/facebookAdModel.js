const mongoose = require('mongoose');

const CampaignSchema = new mongoose.Schema({
    name: String,
    objective: String,
    status: String,
    campaignId: String, // Store the Facebook campaign ID
    createdAt: { type: Date, default: Date.now },
});

const AdsetSchema = new mongoose.Schema({
    name: String,
    campaignId: String,
    dailyBudget: Number,
    targeting: Object,
    status: String,
    adsetId: String, // Store the Facebook adset ID
    createdAt: { type: Date, default: Date.now },
});

const AdSchema = new mongoose.Schema({
    name: String,
    adsetId: String,
    creative: Object,
    status: String,
    adId: String, // Store the Facebook ad ID
    createdAt: { type: Date, default: Date.now },
});

const Campaign = mongoose.model('Campaign', CampaignSchema);
const Adset = mongoose.model('Adset', AdsetSchema);
const Ad = mongoose.model('Ad', AdSchema);

module.exports = { Campaign, Adset, Ad };
