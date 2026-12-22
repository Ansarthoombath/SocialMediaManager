const express = require("express");
const upload = require("../config/multerconfig");

// ✅ Keep existing functions as they are
const { createCampaign, updateCampaign, createAdset, createAd, createAdCreative } = require("../controllers/facebookAdController");

// ✅ Store files in memory instead of local storage


const router = express.Router();

// ✅ Keep all your existing routes intact
router.post('/facebook/:adAccountId/create-campaign', createCampaign);
router.post('/update-campaign/:campaignId', updateCampaign);
router.post('/adsets/:adAccountId/:campaignId', createAdset);
router.post('/ad/create', createAd);
router.post("/create-ad/:adAccountId", upload.single("mediaFile"), createAdCreative);

module.exports = router;
