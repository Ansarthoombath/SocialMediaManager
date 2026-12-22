// const Queue = require('bull');
// const Post = require('../models/Post');
// const { FacebookAPI } = require('../services/facebook');

// const postQueue = new Queue('post-publishing');

// postQueue.process('publishPost', async (job) => {
//   const { postId, facebookPageId, content, mediaUrls } = job.data;
  
//   try {
//     // Publish to Facebook using Graph API
//     await FacebookAPI.publishPost(facebookPageId, {
//       message: content,
//       media: mediaUrls
//     });

//     // Update post status in MongoDB
//     await Post.findByIdAndUpdate(postId, {
//       status: 'published'
//     });
//   } catch (error) {
//     // Update post status to failed
//     await Post.findByIdAndUpdate(postId, {
//       status: 'failed'
//     });
//     throw error;
//   }
// });

// // Handle failed jobs
// postQueue.on('failed', async (job, err) => {
//   console.error(`Job ${job.id} failed with error: ${err.message}`);
//   await job.retry();
  
// });


// const postQueue = require('../config/postQueue');
// const Post = require('../models/Post');
// const { FacebookAPI } = require('../services/facebook');

// console.log("POST PUBLISHER FILE LOADED");
// postQueue.process('publishPost', async (job) => {
//   const { postId, facebookPageId, content, mediaUrls } = job.data;

//   try {
//     await FacebookAPI.publishPost(facebookPageId, {
//       message: content,
//       media: mediaUrls
//     });

//     await Post.findByIdAndUpdate(postId, {
//       status: 'published'
//     });

//     console.log(`Post ${postId} published successfully`);

//   } catch (error) {
//     await Post.findByIdAndUpdate(postId, {
//       status: 'failed'
//     });

//     console.error('Post publishing failed:', error.message);
//     throw error;
//   }
// });

// postQueue.on('failed', (job, err) => {
//   console.error(`Job ${job.id} failed: ${err.message}`);
// });

// console.log("Facebook post publisher worker initialized");

// module.exports = postQueue;



// const postQueue = require("../config/postQueue");
// const Post = require("../models/Post");
// const { FacebookAPI } = require("../services/facebook");

// console.log("Facebook post publisher worker initialized");

// postQueue.process("publishPost", async (job) => {
//   const { postId, facebookPageId, content, mediaUrls } = job.data;

//   try {
//     const result = await FacebookAPI.publishPost(facebookPageId, {
//       message: content,
//       media: mediaUrls,
//     });

//     await Post.findByIdAndUpdate(postId, {
//       status: "published",
//       publishedAt: new Date(),
//       ...(result?.id && { facebookPostId: result.id }),
//     });

//     console.log(`Post ${postId} published successfully`);

//     return result;

//   } catch (error) {
//     console.error("Post publishing failed:", error.message);

//     const totalAttempts = job.opts.attempts || 1;
//     const finalAttempt = job.attemptsMade + 1 >= totalAttempts;

//     if (finalAttempt) {
//       await Post.findByIdAndUpdate(postId, {
//         status: "failed",
//       });
//     }

//     throw error;
//   }
// });

// postQueue.on("failed", (job, err) => {
//   console.error(`Job ${job.id} failed: ${err.message}`);
// });

// module.exports = postQueue;




const postQueue = require("../config/postQueue");
const Post = require("../models/Post");
const { FacebookAPI } = require("../services/facebook");

console.log("Facebook post publisher worker initialized");

postQueue.process("publishPost", async (job) => {
  const { postId } = job.data;

  const post = await Post.findById(postId).populate("mediaUrls");

  if (!post) {
    throw new Error("Post not found.");
  }

  if (post.status !== "scheduled") {
    console.log(`Post ${postId} is not scheduled. Skipping.`);
    return;
  }

  try {
    const result = await FacebookAPI.publishPost({
      ownerId: post.userId,
      pageId: post.pageId,
      message: post.content,
      media: post.mediaUrls || [],
    });

    post.status = "published";
    post.publishedAt = new Date();
    post.facebookPostId = result.id;

    await post.save();

    console.log(`Post ${postId} published successfully`);

    return result;

  } catch (error) {
    console.error("Scheduled publishing error:", error.message);

    const totalAttempts = job.opts.attempts || 1;
    const finalAttempt =
      job.attemptsMade + 1 >= totalAttempts;

    if (finalAttempt) {
      post.status = "failed";
      await post.save();
    }

    throw error;
  }
});

postQueue.on("failed", (job, error) => {
  console.error(`Job ${job.id} failed: ${error.message}`);
});

module.exports = postQueue;
