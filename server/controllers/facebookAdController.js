const axios = require('axios');
const { Campaign, Adset, Ad } = require('../models/facebookAdModel');
const cloudinary = require('../config/cloudinary');
const Media = require("../models/mediaModel");

// Helper function to extract token
const getToken = (req) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
    }
    return authHeader.split(' ')[1]; // Extract token after "Bearer "
};

const createCampaign = async (req, res) => {
    const token = getToken(req);
    if (!token) return res.status(401).send('Unauthorized');

    const { adAccountId } = req.params; // ✅ Get adAccountId from URL
    let { campaignName, objective, specialAdCategories } = req.body;

    if (!adAccountId) return res.status(400).send('Ad Account ID is required in the URL');
    if (!campaignName) return res.status(400).send('Campaign name is required');
    if (!objective) return res.status(400).send('Campaign objective is required');

    const validObjectives = [
        'APP_INSTALLS', 'BRAND_AWARENESS', 'EVENT_RESPONSES', 'LEAD_GENERATION',
        'LINK_CLICKS', 'LOCAL_AWARENESS', 'MESSAGES', 'OFFER_CLAIMS', 'PAGE_LIKES',
        'POST_ENGAGEMENT', 'PRODUCT_CATALOG_SALES', 'REACH', 'STORE_VISITS',
        'VIDEO_VIEWS', 'OUTCOME_AWARENESS', 'OUTCOME_ENGAGEMENT', 'OUTCOME_LEADS',
        'OUTCOME_SALES', 'OUTCOME_TRAFFIC', 'OUTCOME_APP_PROMOTION', 'CONVERSIONS'
    ];

    if (!validObjectives.includes(objective)) {
        return res.status(400).send({
            error: `Invalid objective. Allowed values: ${validObjectives.join(', ')}`,
        });
    }

    // ✅ Ensure `specialAdCategories` is always an array
    if (!Array.isArray(specialAdCategories)) {
        specialAdCategories = specialAdCategories ? [specialAdCategories] : [];
    }

    try {
        const response = await axios.post(
            `https://graph.facebook.com/v18.0/${adAccountId}/campaigns`, // ✅ Use adAccountId from URL
            {
                name: campaignName,
                objective,
                status: 'PAUSED',
                special_ad_categories: specialAdCategories,
            },
            { headers: { Authorization: `Bearer ${token}` } }
        );

        const campaign = new Campaign({
            name: campaignName,
            objective,
            status: 'PAUSED',
            specialAdCategories,
            campaignId: response.data.id,
        });
        await campaign.save();

        res.send(response.data);
    } catch (error) {
        console.error('Error creating campaign:', error.response?.data || error.message);
        res.status(500).send(error.response?.data || 'Error creating campaign');
    }
};


const updateCampaign = async (req, res) => {
    const token = getToken(req);
    if (!token) return res.status(401).send('Unauthorized');

    const { status } = req.body;
    const { campaignId } = req.params; // Get campaignId from URL parameters

    try {
        // Verify the campaign ID first
        const campaignResponse = await axios.get(`https://graph.facebook.com/v22.0/${campaignId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('Campaign exists:', campaignResponse.data);

        // If campaign exists, update its status using POST
        const response = await axios.post(
            `https://graph.facebook.com/v22.0/${campaignId}`,
            { status },
            { headers: { 'Authorization': `Bearer ${token}` } }
        );

        console.log('API Response:', response.status, response.data);

        await Campaign.findOneAndUpdate({ campaignId }, { status });

        res.send(response.data);
    } catch (error) {
        console.error('Error updating campaign:', error.response ? error.response.data : error);
        res.status(500).send('Error updating campaign');
    }
};

const getInterestIds = async (interestNames, token) => {
    const interestIds = [];

    for (const name of interestNames) {
        try {
            const response = await axios.get(
                `https://graph.facebook.com/v16.0/search`,
                {
                    params: {
                        type: "adinterest",
                        q: name,
                        access_token: token
                    }
                }
            );

            if (response.data && response.data.data.length > 0) {
                interestIds.push({ id: response.data.data[0].id });
            }
        } catch (error) {
            console.error(`Error fetching interest ID for ${name}:`, error?.response?.data || error);
        }
    }

    return interestIds;
};

const createAdset = async (req, res) => {
    const token = getToken(req);
    if (!token) return res.status(401).send('Unauthorized');

    const { campaignId, adAccountId } = req.params; // ✅ Get adAccountId from URL
    if (!campaignId) return res.status(400).send("Campaign ID is required in the URL");
    if (!adAccountId) return res.status(400).send("Ad Account ID is required in the URL");

    try {
        const interestIds = await getInterestIds(req.body.interests, token);

        // ✅ Ensure bid_amount is included if required
        const bidSettings = ["LOWEST_COST_WITH_BID_CAP", "TARGET_COST"].includes(req.body.bidStrategy) && req.body.bidAmount
            ? { bid_amount: req.body.bidAmount }
            : {};

        const adsetPayload = {
            name: req.body.adsetName,
            campaign_id: campaignId,
            daily_budget: req.body.dailyBudget,
            billing_event: "IMPRESSIONS",
            optimization_goal: "REACH",
            bid_strategy: req.body.bidStrategy,
            ...bidSettings, // ✅ Add bid amount if needed
            targeting: {
                age_min: req.body.ageMin,
                age_max: req.body.ageMax,
                geo_locations: { countries: req.body.countries },
                interests: interestIds
            },
            publisher_platforms: ["facebook", "instagram"],
            facebook_positions: ["feed"],
            instagram_positions: ["stream"],
            status: "PAUSED"
        };

        const response = await axios.post(
            `https://graph.facebook.com/v16.0/${adAccountId}/adsets`, // ✅ Fix: Use dynamic adAccountId
            adsetPayload,
            { headers: { "Authorization": `Bearer ${token}` } }
        );

        const adset = new Adset({
            name: req.body.adsetName,
            campaignId,
            dailyBudget: req.body.dailyBudget,
            targeting: adsetPayload.targeting, // ✅ Fix: Save correct targeting field
            bidStrategy: req.body.bidStrategy,
            bidAmount: req.body.bidAmount || null, // ✅ Store bid amount if provided
            status: "PAUSED",
            adsetId: response.data.id,
        });

        await adset.save();
        res.send(response.data);
    } catch (error) {
        console.error("Error creating adset:", error?.response?.data || error);

        // ✅ Return a detailed error message
        res.status(500).json({
            message: "Error creating adset",
            error: error?.response?.data || error.message
        });
    }
};
const uploadToCloudinary = (buffer, folder, mimetype) => {
    return new Promise((resolve, reject) => {
        console.log("Uploading to Cloudinary...");
        console.log("Folder:", folder);
        console.log("MIME Type:", mimetype);
        console.log("Buffer size:", buffer.length);

        const resourceType = mimetype.startsWith("video") ? "video" : "image";
        console.log("Resource Type:", resourceType); // ✅ Log detected resource type

        const uploadStream = cloudinary.uploader.upload_stream(
            { folder, resource_type: resourceType },
            (error, result) => {
                if (error) {
                    console.error("❌ Cloudinary Upload Error:", error);
                    reject(error);
                } else {
                    console.log("✅ Cloudinary Upload Successful! URL:", result.secure_url);
                    resolve(result.secure_url);
                }
            }
        );

        uploadStream.end(buffer); // ✅ Send the buffer to Cloudinary
    });
};
const createAdCreative = async (req, res) => {
    try {
        console.log("📌 [START] Creating Ad Creative...");

        // ✅ Extract Bearer Token
        console.log("🔍 Extracting token...");
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            console.error("❌ Unauthorized: No token provided");
            return res.status(401).json({ error: "Unauthorized: No token provided" });
        }
        console.log("✅ Token Extracted");

        // ✅ Extract Ad Account ID
        console.log("🔍 Extracting Ad Account ID...");
        const { adAccountId } = req.params;
        if (!adAccountId) {
            console.error("❌ Bad Request: Ad Account ID is missing");
            return res.status(400).json({ error: "Bad Request: Ad Account ID is required" });
        }
        console.log("✅ Ad Account ID:", adAccountId);

        // ✅ Validate File Upload
        console.log("🔍 Checking uploaded media file...");
        if (!req.file) {
            console.error("❌ Bad Request: No media file uploaded");
            return res.status(400).json({ error: "Bad Request: Media file is required" });
        }
        console.log("✅ Received file:", req.file.originalname, "| Size:", req.file.size, "bytes");

        // ✅ Validate & Fix Media Type
        console.log("🔍 Validating media type...");
        const allowedTypes = ["image", "video"];
        let mediaType = req.body.mediaType?.trim().toLowerCase();
        if (!allowedTypes.includes(mediaType)) {
            console.warn("⚠️ Invalid media type provided. Defaulting to 'image'.");
            mediaType = "image";
        }
        console.log("✅ Media Type:", mediaType);

        // ✅ Upload File to Cloudinary
        console.log("📤 Uploading media to Cloudinary...");
        let uploadedMediaUrl;
        try {
            uploadedMediaUrl = await uploadToCloudinary(req.file.buffer, "facebook_ads", mediaType);
            if (!uploadedMediaUrl) throw new Error("Cloudinary upload failed");
            console.log("✅ Cloudinary Upload Successful! URL:", uploadedMediaUrl);
        } catch (cloudinaryError) {
            console.error("❌ Cloudinary Upload Error:", cloudinaryError);
            return res.status(500).json({ error: "Internal Server Error: Failed to upload media" });
        }

        // ✅ Store Media in MongoDB
        console.log("📝 Saving media to database...");
        try {
            const mediaData = new Media({
                url: uploadedMediaUrl,
                type: mediaType,
                originalFilename: req.file.originalname,
                uploadedAt: new Date(),
            });

            await mediaData.save();
            console.log("✅ Media saved successfully in DB:", mediaData);
        } catch (dbError) {
            console.error("❌ MongoDB Save Error:", dbError);
            return res.status(500).json({ error: "Internal Server Error: Failed to save media to DB" });
        }

        // ✅ Fetch Facebook Page ID
        console.log("🔍 Fetching Facebook Page ID...");
        let pageId;
        try {
            const pagesResponse = await axios.get(`https://graph.facebook.com/v16.0/me/accounts`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!pagesResponse.data?.data?.length) {
                console.error("❌ No Facebook pages found for this user.");
                return res.status(400).json({ error: "No Facebook pages found for this user" });
            }
            pageId = pagesResponse.data.data[0].id;
            console.log("✅ Facebook Page ID:", pageId);
        } catch (fbError) {
            console.error("❌ Facebook API Error (Fetching Pages):", fbError.response?.data || fbError.message);
            return res.status(500).json({ error: "Failed to fetch Facebook Page ID" });
        }

        // ✅ Validate Required Body Parameters
        console.log("🔍 Validating request body parameters...");
        let { creativeName, description, link } = req.body;

        if (!creativeName || !description || !link) {
            console.error("❌ Missing required fields: creativeName, description, or link.");
            return res.status(400).json({ error: "Bad Request: creativeName, description, and link are required" });
        }

        // ✅ Fix and Validate URL
        link = link.trim();  // Remove leading/trailing spaces
        link = link.replace(/^["']|["']$/g, "");  // Remove unnecessary quotes
        if (!/^https?:\/\//.test(link)) {
            console.warn("⚠️ Invalid URL format detected. Adding 'https://'.");
            link = "https://" + link;
        }
        console.log("✅ Validated Link:", link);

        console.log("✅ Required fields present");

        // ✅ Create Ad Creative in Facebook API
        console.log("📤 Creating Ad Creative on Facebook...");
        let adCreativeResponse;
        try {
            adCreativeResponse = await axios.post(
                `https://graph.facebook.com/v16.0/${adAccountId}/adcreatives`,
                {
                    name: creativeName,
                    object_story_spec: {
                        page_id: pageId,
                        link_data: {
                            picture: uploadedMediaUrl,
                            message: description,
                            link: link,  // Using fixed and validated link
                        },
                    },
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            console.log("✅ Ad Creative Created:", adCreativeResponse.data);
        } catch (fbAdError) {
            console.error("❌ Facebook API Error (Creating Ad Creative):", fbAdError.response?.data || fbAdError.message);
            return res.status(500).json({ error: "Failed to create Facebook Ad Creative" });
        }

        // ✅ Return Success Response
        console.log("✅ [SUCCESS] Ad Creative Created!");
        res.status(200).json({
            message: "Ad creative created successfully",
            adCreativeData: adCreativeResponse.data,
            uploadedMediaUrl,
        });

    } catch (error) {
        console.error("❌ Unexpected Error Creating Ad Creative:", error);
        res.status(500).json({
            message: "Internal Server Error: Unable to create ad creative",
            error: error.message,
        });
    }
};


const createAd = async (req, res) => {
    const token = getToken(req);
    if (!token) return res.status(401).send('Unauthorized');

    try {
        const response = await axios.post(
            `https://graph.facebook.com/v16.0/${ACCOUNT_ID}/ads`,
            {
                name: req.body.adName,
                adset_id: req.body.adsetId,
                creative: {
                    storyAttachment: {
                        media_library_images: [req.body.imageHash],
                        title: req.body.title,
                        description: req.body.description,
                    },
                },
                status: 'PAUSED',
            },
            { headers: { 'Authorization': `Bearer ${token}` } }
        );

        const ad = new Ad({
            name: req.body.adName,
            adsetId: req.body.adsetId,
            creative: req.body.creative,
            status: 'PAUSED',
            adId: response.data.id,
        });
        await ad.save();

        res.send(response.data);
    } catch (error) {
        console.error('Error creating ad:', error);
        res.status(500).send('Error creating ad');
    }
};

module.exports = {
    createCampaign,
    updateCampaign,
    createAdset,
    createAd,
    createAdCreative 

};
