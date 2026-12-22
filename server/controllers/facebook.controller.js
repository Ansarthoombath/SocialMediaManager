




const crypto = require("crypto");
const axios = require("axios");

const FacebookOAuthState = require("../models/FacebookOAuthState");
const FacebookPage = require("../models/FacebookPage");
const Post = require("../models/Post");
const cloudinary = require("../config/cloudinary");
const { encryptToken } = require("../utils/tokenEncryption");

const postQueue = require("../config/postQueue");

const Media = require("../models/mediaModel");



const {
  FACEBOOK_CLIENT_ID,
  FACEBOOK_CLIENT_SECRET,
  REDIRECT_URI,
  FRONTEND_REDIRECT_URI,
} = require("../config/db");

// Keep the same Graph API version throughout this integration
const GRAPH_API_VERSION = "v27.0";


// ========================================
// 1. START FACEBOOK CONNECTION
// ========================================

const connectFacebook = async (req, res) => {
  try {
    const platform = req.body.platform || "facebook";

    if (!["facebook", "instagram"].includes(platform)) {
      return res.status(400).json({
        success: false,
        message: "Invalid platform",
      });
    }

    if (!FACEBOOK_CLIENT_ID || !REDIRECT_URI) {
      return res.status(500).json({
        success: false,
        message: "Facebook OAuth configuration is missing",
      });
    }

    // Generate a secure OAuth state
    const state = crypto.randomBytes(32).toString("hex");

    // Store the logged-in PostPilot user
    await FacebookOAuthState.create({
      state,
      owner: req.user._id,
      platform,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    // Create Facebook authorization URL
    const authUrl = new URL(
      `https://www.facebook.com/${GRAPH_API_VERSION}/dialog/oauth`
    );

    authUrl.searchParams.set("client_id", FACEBOOK_CLIENT_ID);
    authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
    authUrl.searchParams.set("response_type", "code");
    // authUrl.searchParams.set("scope", "public_profile");
    authUrl.searchParams.set(
  "scope",
  "public_profile,pages_show_list,pages_read_engagement,pages_manage_posts"
);
    authUrl.searchParams.set("state", state);

    return res.status(200).json({
      success: true,
      authUrl: authUrl.toString(),
    });

  } catch (error) {
    console.error("Facebook connect error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to start Facebook connection",
    });
  }
};


// ========================================
// 2. FACEBOOK OAUTH CALLBACK
// ========================================

const facebookCallback = async (req, res) => {
  try {
    const { code, state, error } = req.query;

    // Check whether Facebook authorization was denied
    if (error) {
      console.error("Facebook authorization error:", error);

      return res.redirect(
        `${FRONTEND_REDIRECT_URI}?facebookError=authorization_denied`
      );
    }

    // Check required parameters
    if (!code || !state) {
      return res.redirect(
        `${FRONTEND_REDIRECT_URI}?facebookError=missing_parameters`
      );
    }

    // Validate state and retrieve the PostPilot user
    // The state can only be used once
    const oauthState = await FacebookOAuthState.findOneAndDelete({
      state,
      platform: "facebook",
      expiresAt: { $gt: new Date() },
    });

    if (!oauthState) {
      return res.redirect(
        `${FRONTEND_REDIRECT_URI}?facebookError=invalid_or_expired_state`
      );
    }

    // Check Facebook configuration
    if (!FACEBOOK_CLIENT_ID || !FACEBOOK_CLIENT_SECRET || !REDIRECT_URI) {
      throw new Error("Facebook OAuth configuration is incomplete");
    }

    // Exchange authorization code for Facebook access token
    const tokenResponse = await axios.get(
      `https://graph.facebook.com/${GRAPH_API_VERSION}/oauth/access_token`,
      {
        params: {
          client_id: FACEBOOK_CLIENT_ID,
          client_secret: FACEBOOK_CLIENT_SECRET,
          redirect_uri: REDIRECT_URI,
          code,
        },
      }
    );

    const userAccessToken = tokenResponse.data.access_token;

    if (!userAccessToken) {
      throw new Error("Facebook access token was not received");
    }

    // Retrieve Facebook user information
    const userResponse = await axios.get(
      `https://graph.facebook.com/${GRAPH_API_VERSION}/me`,
      {
        params: {
          fields: "id,name",
          access_token: userAccessToken,
        },
      }
    );

    const facebookUserId = userResponse.data.id;

    // Retrieve Pages managed by the Facebook user
    const pagesResponse = await axios.get(
      `https://graph.facebook.com/${GRAPH_API_VERSION}/me/accounts`,
      {
        params: {
          fields: "id,name,access_token",
          access_token: userAccessToken,
        },
      }
    );

    const pages = pagesResponse.data.data || [];

    if (pages.length === 0) {
      console.log("No Facebook Pages were returned.");

      return res.redirect(
        `${FRONTEND_REDIRECT_URI}?facebookError=no_pages_found`
      );
    }

    // Save each Facebook Page against the PostPilot user
    // for (const page of pages) {
    //   if (!page.id || !page.name || !page.access_token) {
    //     console.warn("Skipping incomplete Facebook Page record.");
    //     continue;
    //   }

    //   await FacebookPage.findOneAndUpdate(
    //     {
    //       owner: oauthState.owner,
    //       pageId: page.id,
    //     },
    //     {
    //       $set: {
    //         facebookUserId,
    //         pageName: page.name,
    //         pageAccessTokenEncrypted: encryptToken(page.access_token),
    //         connected: true,
    //       },
    //     },
    //     {
    //       upsert: true,
    //       new: true,
    //       runValidators: true,
    //     }
    //   );
    // }

    let savedCount = 0;

for (const page of pages) {
  if (!page.id || !page.name || !page.access_token) {
    console.warn("Skipping incomplete Facebook Page:", page.id);
    continue;
  }

  await FacebookPage.findOneAndUpdate(
    {
      owner: oauthState.owner,
      pageId: page.id,
    },
    {
      $set: {
        facebookUserId,
        pageName: page.name,
        pageAccessTokenEncrypted: encryptToken(page.access_token),
        connected: true,
      },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
    }
  );

  savedCount++;
}

console.log(
  `Successfully saved ${savedCount} Facebook Pages for PostPilot user: ${oauthState.owner}`
);

if (savedCount === 0) {
  return res.redirect(
    `${FRONTEND_REDIRECT_URI}?facebookError=no_pages_saved`
  );
}

    console.log(
      `Connected Facebook Pages for PostPilot user: ${oauthState.owner}`
    );

    // Return user to frontend
    return res.redirect(
      `${FRONTEND_REDIRECT_URI}?facebookConnected=true`
    );

  } catch (error) {
    console.error(
      "Facebook callback error:",
      error.response?.data || error.message
    );

    return res.redirect(
      `${FRONTEND_REDIRECT_URI}?facebookError=connection_failed`
    );
  }
};

// ========================================
// 3. GET CONNECTED FACEBOOK PAGES
// ========================================

const getFacebookPages = async (req, res) => {
  try {
    const pages = await FacebookPage.find({
      owner: req.user._id,
      connected: true,
    }).select(
      "_id pageId pageName facebookUserId connected createdAt"
    );

    return res.status(200).json({
      success: true,
      count: pages.length,
      pages,
    });

  } catch (error) {
    console.error("Get Facebook Pages error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve Facebook Pages",
    });
  }
};

// ========================================
// 4. PUBLISH FACEBOOK PAGE POST
// ========================================

const decryptToken = require("../utils/tokenEncryption").decryptToken;


const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const resourceType = file.mimetype.startsWith("video/")
      ? "video"
      : "image";

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "social-media-posts",
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(file.buffer);
  });
};


// const publishFacebookPost = async (req, res) => {
//   let uploadedMedia = [];

//   try {
//     const { pageId } = req.params;
//     const message = (req.body.message || "").trim();
//     const files = req.files || [];

//     if (!message && files.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Please enter a caption or select media.",
//       });
//     }

//     if (files.length > 10) {
//       return res.status(400).json({
//         success: false,
//         message: "You can upload a maximum of 10 images.",
//       });
//     }

//     const videoFiles = files.filter((file) =>
//       file.mimetype.startsWith("video/")
//     );

//     const imageFiles = files.filter((file) =>
//       file.mimetype.startsWith("image/")
//     );

//     if (videoFiles.length > 1 || (videoFiles.length && imageFiles.length)) {
//       return res.status(400).json({
//         success: false,
//         message: "Upload either one video or up to 10 images per post.",
//       });
//     }

//     const page = await FacebookPage.findOne({
//       owner: req.user._id,
//       pageId,
//       connected: true,
//     }).select("+pageAccessTokenEncrypted");

//     if (!page) {
//       return res.status(404).json({
//         success: false,
//         message: "Connected Facebook Page not found.",
//       });
//     }

//     const pageAccessToken = decryptToken(
//       page.pageAccessTokenEncrypted
//     );

//     // 1. Upload selected files to Cloudinary
//     for (const file of files) {
//       const result = await uploadToCloudinary(file);

//       uploadedMedia.push({
//         url: result.secure_url,
//         publicId: result.public_id,
//         type: file.mimetype.startsWith("video/") ? "video" : "image",
//       });
//     }

//     let facebookPostId;

//     // 2. Publish a video
//     if (videoFiles.length === 1) {
//       const video = uploadedMedia[0];

//       const response = await axios.post(
//         `https://graph.facebook.com/${GRAPH_API_VERSION}/${page.pageId}/videos`,
//         {
//           file_url: video.url,
//           description: message,
//           access_token: pageAccessToken,
//         }
//       );

//       facebookPostId = response.data.id;
//     }

//     // 3. Publish multiple images
//     else if (imageFiles.length > 0) {
//       const photoIds = [];

//       for (const media of uploadedMedia) {
//         const photoResponse = await axios.post(
//           `https://graph.facebook.com/${GRAPH_API_VERSION}/${page.pageId}/photos`,
//           {
//             url: media.url,
//             published: false,
//             access_token: pageAccessToken,
//           }
//         );

//         photoIds.push(photoResponse.data.id);
//       }

//       const attachedMedia = photoIds.map((id) => ({
//         media_fbid: id,
//       }));

//       const response = await axios.post(
//         `https://graph.facebook.com/${GRAPH_API_VERSION}/${page.pageId}/feed`,
//         {
//           message,
//           attached_media: JSON.stringify(attachedMedia),
//           access_token: pageAccessToken,
//         }
//       );

//       facebookPostId = response.data.id;
//     }

//     // 4. Publish text-only post
//     else {
//       const response = await axios.post(
//         `https://graph.facebook.com/${GRAPH_API_VERSION}/${page.pageId}/feed`,
//         {
//           message,
//           access_token: pageAccessToken,
//         }
//       );

//       facebookPostId = response.data.id;
//     }

//     // 5. Save post in MongoDB
//     const savedPost = await Post.create({
//       userId: req.user._id,
//       platform: "facebook",
//       pageId: page.pageId,
//       facebookPostId,
//       content: message || "Media post",
//       mediaUrls: uploadedMedia,
//       scheduledTime: null,
//       publishedAt: new Date(),
//       status: "published",
//     });

//     return res.status(200).json({
//       success: true,
//       saved: true,
//       message: "Post published and saved successfully!",
//       postId: facebookPostId,
//       databasePostId: savedPost._id,
//       media: uploadedMedia,
//     });
//   } catch (error) {
//     console.error(
//       "Facebook publishing error:",
//       error.response?.data || error.message
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         error.response?.data?.error?.message ||
//         error.message ||
//         "Unable to publish Facebook post.",
//     });
//   }
// };


const publishFacebookPost = async (req, res) => {
  let uploadedMedia = [];
  let savedMedia = [];

  try {
    const { pageId } = req.params;
    const message = (req.body.message || "").trim();
    const files = req.files || [];

    // Validate post content
    if (!message && files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a caption or select media.",
      });
    }

    // Maximum 10 files
    if (files.length > 10) {
      return res.status(400).json({
        success: false,
        message: "You can upload a maximum of 10 images.",
      });
    }

    const videoFiles = files.filter((file) =>
      file.mimetype.startsWith("video/")
    );

    const imageFiles = files.filter((file) =>
      file.mimetype.startsWith("image/")
    );

    // Validate media combination
    if (
      videoFiles.length > 1 ||
      (videoFiles.length > 0 && imageFiles.length > 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Upload either one video or up to 10 images per post.",
      });
    }

    // Find connected Facebook Page
    const page = await FacebookPage.findOne({
      owner: req.user._id,
      pageId,
      connected: true,
    }).select("+pageAccessTokenEncrypted");

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Connected Facebook Page not found.",
      });
    }

    const pageAccessToken = decryptToken(
      page.pageAccessTokenEncrypted
    );

    // 1. Upload files to Cloudinary
    for (const file of files) {
      const result = await uploadToCloudinary(file);

      uploadedMedia.push({
        url: result.secure_url,
        publicId: result.public_id,
        type: file.mimetype.startsWith("video/")
          ? "video"
          : "image",
        originalFilename: file.originalname,
      });
    }

    let facebookPostId;

    // 2. Publish video
    if (videoFiles.length === 1) {
      const video = uploadedMedia[0];

      const response = await axios.post(
        `https://graph.facebook.com/${GRAPH_API_VERSION}/${page.pageId}/videos`,
        {
          file_url: video.url,
          description: message,
          access_token: pageAccessToken,
        }
      );

      facebookPostId = response.data.id;
    }

    // 3. Publish images
    else if (imageFiles.length > 0) {
      const photoIds = [];

      for (const media of uploadedMedia) {
        const photoResponse = await axios.post(
          `https://graph.facebook.com/${GRAPH_API_VERSION}/${page.pageId}/photos`,
          {
            url: media.url,
            published: false,
            access_token: pageAccessToken,
          }
        );

        photoIds.push(photoResponse.data.id);
      }

      const attachedMedia = photoIds.map((id) => ({
        media_fbid: id,
      }));

      const response = await axios.post(
        `https://graph.facebook.com/${GRAPH_API_VERSION}/${page.pageId}/feed`,
        {
          message,
          attached_media: JSON.stringify(attachedMedia),
          access_token: pageAccessToken,
        }
      );

      facebookPostId = response.data.id;
    }

    // 4. Publish text-only post
    else {
      const response = await axios.post(
        `https://graph.facebook.com/${GRAPH_API_VERSION}/${page.pageId}/feed`,
        {
          message,
          access_token: pageAccessToken,
        }
      );

      facebookPostId = response.data.id;
    }

    // 5. Save media details in Media collection
    if (uploadedMedia.length > 0) {
      savedMedia = await Media.insertMany(
        uploadedMedia.map((media) => ({
          userId: req.user._id,
          url: media.url,
          publicId: media.publicId,
          type: media.type,
          originalFilename: media.originalFilename,
        }))
      );
    }

    // 6. Get Media ObjectIds
    const mediaIds = savedMedia.map((media) => media._id);

    // 7. Save post in Post collection
    let savedPost;

    try {
      savedPost = await Post.create({
        userId: req.user._id,
        platform: "facebook",
        pageId: page.pageId,
        facebookPostId,
        content: message || "Media post",
        mediaUrls: mediaIds,
        scheduledTime: null,
        publishedAt: new Date(),
        status: "published",
      });
    } catch (dbError) {
      console.error("Post database saving error:", dbError.message);

      return res.status(200).json({
        success: true,
        saved: false,
        message: "Facebook post published, but saving the post failed.",
        postId: facebookPostId,
      });
    }

    // 8. Success response
    return res.status(200).json({
      success: true,
      saved: true,
      message: "Facebook post published and saved successfully!",
      postId: facebookPostId,
      databasePostId: savedPost._id,
      media: uploadedMedia,
    });

  } catch (error) {
    console.error(
      "Facebook publishing error:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      success: false,
      message:
        error.response?.data?.error?.message ||
        error.message ||
        "Unable to publish Facebook post.",
    });
  }
};

// ========================================
// 5. SCHEDULE FACEBOOK PAGE POST
// ========================================

const scheduleFacebookPost = async (req, res) => {
  let savedMedia = [];
  let savedPost = null;

  try {
    const { pageId } = req.params;
    const message = (req.body.message || "").trim();
    const files = req.files || [];

    // Validate content
    if (!message && files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a caption or select media.",
      });
    }

    // Validate scheduled time
    const scheduledTime = new Date(req.body.scheduledTime);

    if (
      !req.body.scheduledTime ||
      Number.isNaN(scheduledTime.getTime()) ||
      scheduledTime.getTime() <= Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid future date and time.",
      });
    }

    // Validate media
    const videoFiles = files.filter((file) =>
      file.mimetype.startsWith("video/")
    );

    const imageFiles = files.filter((file) =>
      file.mimetype.startsWith("image/")
    );

    const unsupportedFiles = files.filter(
      (file) =>
        !file.mimetype.startsWith("image/") &&
        !file.mimetype.startsWith("video/")
    );

    if (unsupportedFiles.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Only image and video files are supported.",
      });
    }

    if (
      files.length > 10 ||
      videoFiles.length > 1 ||
      (videoFiles.length > 0 && imageFiles.length > 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Upload one video or up to 10 images per post.",
      });
    }

    // Verify that this Facebook Page belongs to the logged-in user
    const page = await FacebookPage.findOne({
      owner: req.user._id,
      pageId,
      connected: true,
    });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Connected Facebook Page not found.",
      });
    }

    // Upload files to Cloudinary
    const uploadedMedia = [];

    for (const file of files) {
      const result = await uploadToCloudinary(file);

      uploadedMedia.push({
        userId: req.user._id,
        url: result.secure_url,
        publicId: result.public_id,
        type: file.mimetype.startsWith("video/") ? "video" : "image",
        originalFilename: file.originalname,
      });
    }

    // Save media records in MongoDB
    if (uploadedMedia.length > 0) {
      savedMedia = await Media.insertMany(uploadedMedia);
    }

    // Save scheduled post
    savedPost = await Post.create({
      userId: req.user._id,
      platform: "facebook",
      pageId: page.pageId,
      content: message || "Media post",
      mediaUrls: savedMedia.map((media) => media._id),
      scheduledTime,
      publishedAt: null,
      status: "scheduled",
    });

    // Add delayed job to Bull queue
    const delay = scheduledTime.getTime() - Date.now();

    await postQueue.add(
      "publishPost",
      { postId: savedPost._id.toString() },
      {
        delay,
        jobId: `post-${savedPost._id}`,
      }
    );

    return res.status(201).json({
      success: true,
      message: "Facebook post scheduled successfully!",
      post: {
        id: savedPost._id,
        pageId: savedPost.pageId,
        content: savedPost.content,
        scheduledTime: savedPost.scheduledTime,
        status: savedPost.status,
      },
    });
  } catch (error) {
    console.error(
      "Schedule Facebook post error:",
      error.response?.data || error.message
    );

    // Remove database records if scheduling failed
    if (savedPost) {
      await Post.findByIdAndDelete(savedPost._id).catch(() => {});
    }

    if (savedMedia.length > 0) {
      await Media.deleteMany({
        _id: { $in: savedMedia.map((media) => media._id) },
      }).catch(() => {});
    }

    return res.status(500).json({
      success: false,
      message:
        error.response?.data?.error?.message ||
        error.message ||
        "Unable to schedule Facebook post.",
    });
  }
};

// ========================================
// EXPORT FUNCTIONS
// ========================================

module.exports = {
  connectFacebook,
  facebookCallback,
  getFacebookPages,
  publishFacebookPost,
  scheduleFacebookPost
};
