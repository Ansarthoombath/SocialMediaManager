


const express = require("express");
const router = express.Router();

const protect = require("../middleware/auth");
const upload = require("../middleware/upload");

const {
  connectFacebook,
  facebookCallback,
  getFacebookPages,
  publishFacebookPost,
  scheduleFacebookPost
} = require("../controllers/facebook.controller");

// Start Facebook connection
router.post("/connect", protect, connectFacebook);

// Facebook OAuth callback
router.get("/callback", facebookCallback);

// Get connected Facebook Pages
router.get("/pages", protect, getFacebookPages);

// Text, image and video publishing
router.post(
  "/pages/:pageId/posts",
  protect,
  upload.array("media", 10),
  publishFacebookPost
);

router.post(
  "/pages/:pageId/schedule",
  protect,
  upload.array("media", 10),
  scheduleFacebookPost
);

module.exports = router;