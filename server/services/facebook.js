
const axios = require("axios");
const FacebookPage = require("../models/FacebookPage");
const { decryptToken } = require("../utils/tokenEncryption");

const GRAPH_API_VERSION = "v27.0";

const FacebookAPI = {
  publishPost: async ({ ownerId, pageId, message, media = [] }) => {
    // Find the user's connected Facebook Page
    const page = await FacebookPage.findOne({
      owner: ownerId,
      pageId,
      connected: true,
    }).select("+pageAccessTokenEncrypted");

    if (!page) {
      throw new Error("Connected Facebook Page not found.");
    }

    const accessToken = decryptToken(
      page.pageAccessTokenEncrypted
    );

    const videos = media.filter((item) => item.type === "video");
    const images = media.filter((item) => item.type === "image");

    if (videos.length > 1 || (videos.length && images.length)) {
      throw new Error("Upload one video or multiple images.");
    }

    let response;

    // Publish video
    if (videos.length === 1) {
      response = await axios.post(
        `https://graph.facebook.com/${GRAPH_API_VERSION}/${pageId}/videos`,
        {
          file_url: videos[0].url,
          description: message,
          access_token: accessToken,
        }
      );
    }

    // Publish multiple images
    else if (images.length > 0) {
      const photoIds = [];

      for (const item of images) {
        const photoResponse = await axios.post(
          `https://graph.facebook.com/${GRAPH_API_VERSION}/${pageId}/photos`,
          {
            url: item.url,
            published: false,
            access_token: accessToken,
          }
        );

        photoIds.push(photoResponse.data.id);
      }

      const attachedMedia = photoIds.map((id) => ({
        media_fbid: id,
      }));

      response = await axios.post(
        `https://graph.facebook.com/${GRAPH_API_VERSION}/${pageId}/feed`,
        {
          message,
          attached_media: JSON.stringify(attachedMedia),
          access_token: accessToken,
        }
      );
    }

    // Publish text-only post
    else {
      response = await axios.post(
        `https://graph.facebook.com/${GRAPH_API_VERSION}/${pageId}/feed`,
        {
          message,
          access_token: accessToken,
        }
      );
    }

    return response.data;
  },
};

module.exports = { FacebookAPI };
