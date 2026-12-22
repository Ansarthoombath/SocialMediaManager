


// const Post = require("../models/Post");
// const postQueue = require("../config/postQueue");
// const Media = require("../models/mediaModel");
// // GET ALL POSTS OF LOGGED-IN USER
// const getUserPosts = async (req, res) => {
//   try {
//     const posts = await Post.find({
//       userId: req.user._id,
//     })
//       .populate("mediaUrls")
//       .sort({ createdAt: -1 });

//     return res.status(200).json({
//       success: true,
//       count: posts.length,
//       posts,
//     });
//   } catch (error) {
//     console.error("Get posts error:", error.message);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to fetch post history.",
//     });
//   }
// };

// // CANCEL SCHEDULED POST
// const cancelScheduledPost = async (req, res) => {
//   try {
//     const { postId } = req.params;

//     const post = await Post.findOne({
//       _id: postId,
//       userId: req.user._id,
//       status: "scheduled",
//     });

//     if (!post) {
//       return res.status(404).json({
//         success: false,
//         message: "Scheduled post not found.",
//       });
//     }

//     const jobId = `post-${post._id}`;
//     const job = await postQueue.getJob(jobId);

//     if (job) {
//       const state = await job.getState();

//       if (state === "active") {
//         return res.status(409).json({
//           success: false,
//           message: "This post is already being published and cannot be cancelled.",
//         });
//       }

//       await job.remove();
//     }

//     const updatedPost = await Post.findOneAndUpdate(
//       {
//         _id: postId,
//         userId: req.user._id,
//         status: "scheduled",
//       },
//       {
//         $set: { status: "cancelled" },
//       },
//       { new: true }
//     );

//     if (!updatedPost) {
//       return res.status(409).json({
//         success: false,
//         message: "Post status changed. Please refresh and try again.",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Scheduled post cancelled successfully.",
//       post: updatedPost,
//     });
//   } catch (error) {
//     console.error("Cancel scheduled post error:", error.message);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to cancel scheduled post.",
//     });
//   }
// };

// // DELETE A POST
// const deletePost = async (req, res) => {
//   try {
//     const { postId } = req.params;

//     const post = await Post.findOne({
//       _id: postId,
//       userId: req.user._id,
//     });

//     if (!post) {
//       return res.status(404).json({
//         success: false,
//         message: "Post not found.",
//       });
//     }

//     // Remove pending scheduled job before deleting the post
//     if (post.status === "scheduled") {
//       const job = await postQueue.getJob(`post-${post._id}`);

//       if (job) {
//         if (await job.isActive()) {
//           return res.status(409).json({
//             success: false,
//             message: "This post is currently being published and cannot be deleted.",
//           });
//         }

//         await job.remove();
//       }
//     }

//     // Find associated media records
//     const mediaRecords = await Media.find({
//       _id: { $in: post.mediaUrls || [] },
//       userId: req.user._id,
//     });

//     // Delete media from Cloudinary (best effort)
//     for (const media of mediaRecords) {
//       if (!media.publicId) continue;

//       try {
//         await cloudinary.uploader.destroy(media.publicId, {
//           resource_type: media.type === "video" ? "video" : "image",
//         });
//       } catch (cloudinaryError) {
//         console.error(
//           `Cloudinary cleanup failed for ${media.publicId}:`,
//           cloudinaryError.message
//         );
//       }
//     }

//     // Delete media records from MongoDB
//     await Media.deleteMany({
//       _id: { $in: mediaRecords.map((media) => media._id) },
//       userId: req.user._id,
//     });

//     // Delete the post
//     await Post.deleteOne({
//       _id: post._id,
//       userId: req.user._id,
//     });

//     return res.status(200).json({
//       success: true,
//       message: "Post deleted successfully.",
//     });
//   } catch (error) {
//     console.error("Delete post error:", error.message);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to delete post.",
//     });
//   }
// };

// module.exports = {
//   getUserPosts,
//   cancelScheduledPost,
//   deletePost
// };



// const Post = require("../models/Post");
// const postQueue = require("../config/postQueue");
// const Media = require("../models/mediaModel");
// const cloudinary = require("../config/cloudinary");

// // GET ALL POSTS OF LOGGED-IN USER
// const getUserPosts = async (req, res) => {
//   try {
//     const posts = await Post.find({
//       userId: req.user._id,
//     })
//       .populate("mediaUrls")
//       .sort({ createdAt: -1 });

//     return res.status(200).json({
//       success: true,
//       count: posts.length,
//       posts,
//     });
//   } catch (error) {
//     console.error("Get posts error:", error.message);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to fetch post history.",
//     });
//   }
// };

// // UPDATE SCHEDULED POST
// const updateScheduledPost = async (req, res) => {
//   try {
//     const { postId } = req.params;
//     const { content, scheduledTime } = req.body;

//     // Validate content
//     if (typeof content !== "string" || !content.trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "Post content is required.",
//       });
//     }

//     // Validate scheduled time
//     if (!scheduledTime) {
//       return res.status(400).json({
//         success: false,
//         message: "Scheduled date and time are required.",
//       });
//     }

//     const newScheduledTime = new Date(scheduledTime);

//     if (
//       Number.isNaN(newScheduledTime.getTime()) ||
//       newScheduledTime <= new Date()
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Please select a valid future date and time.",
//       });
//     }

//     // Find post belonging to logged-in user
//     const post = await Post.findOne({
//       _id: postId,
//       userId: req.user._id,
//       status: "scheduled",
//     });

//     if (!post) {
//       return res.status(404).json({
//         success: false,
//         message: "Scheduled post not found or can no longer be edited.",
//       });
//     }

//     // Find existing Bull job
//     const jobId = `post-${post._id}`;
//     const job = await postQueue.getJob(jobId);

//     if (!job) {
//       return res.status(409).json({
//         success: false,
//         message: "Scheduled publishing job not found. Please refresh and try again.",
//       });
//     }

//     const jobState = await job.getState();

//     if (jobState === "active") {
//       return res.status(409).json({
//         success: false,
//         message: "This post is currently being published and cannot be edited.",
//       });
//     }

//     if (jobState !== "delayed") {
//       return res.status(409).json({
//         success: false,
//         message: "This post is not waiting in the scheduled queue. Please refresh and try again.",
//       });
//     }

//     // Calculate new queue delay
//     const newDelay = Math.max(
//       0,
//       newScheduledTime.getTime() - Date.now()
//     );

//     // Store old time in case database update fails
//     const oldScheduledTime = new Date(post.scheduledTime);

//     // Update Bull delayed job first
//     await job.changeDelay(newDelay);

//     try {
//       // Update MongoDB
//       const updatedPost = await Post.findOneAndUpdate(
//         {
//           _id: postId,
//           userId: req.user._id,
//           status: "scheduled",
//           scheduledTime: post.scheduledTime,
//         },
//         {
//           $set: {
//             content: content.trim(),
//             scheduledTime: newScheduledTime,
//           },
//         },
//         {
//           new: true,
//           runValidators: true,
//         }
//       );

//       if (!updatedPost) {
//         throw new Error(
//           "Post changed while updating. Please refresh and try again."
//         );
//       }

//       return res.status(200).json({
//         success: true,
//         message: "Scheduled post updated successfully.",
//         post: updatedPost,
//       });
//     } catch (databaseError) {
//       // Restore previous queue delay if database update fails
//       try {
//         const oldDelay = Math.max(
//           0,
//           oldScheduledTime.getTime() - Date.now()
//         );

//         await job.changeDelay(oldDelay);
//       } catch (rollbackError) {
//         console.error(
//           "Queue rollback error:",
//           rollbackError.message
//         );
//       }

//       throw databaseError;
//     }
//   } catch (error) {
//     console.error("Update scheduled post error:", error.message);

//     return res.status(500).json({
//       success: false,
//       message: error.message || "Unable to update scheduled post.",
//     });
//   }
// };

// // CANCEL SCHEDULED POST
// const cancelScheduledPost = async (req, res) => {
//   try {
//     const { postId } = req.params;

//     const post = await Post.findOne({
//       _id: postId,
//       userId: req.user._id,
//       status: "scheduled",
//     });

//     if (!post) {
//       return res.status(404).json({
//         success: false,
//         message: "Scheduled post not found.",
//       });
//     }

//     const jobId = `post-${post._id}`;
//     const job = await postQueue.getJob(jobId);

//     if (job) {
//       const state = await job.getState();

//       if (state === "active") {
//         return res.status(409).json({
//           success: false,
//           message:
//             "This post is already being published and cannot be cancelled.",
//         });
//       }

//       await job.remove();
//     }

//     const updatedPost = await Post.findOneAndUpdate(
//       {
//         _id: postId,
//         userId: req.user._id,
//         status: "scheduled",
//       },
//       {
//         $set: { status: "cancelled" },
//       },
//       { new: true }
//     );

//     if (!updatedPost) {
//       return res.status(409).json({
//         success: false,
//         message: "Post status changed. Please refresh and try again.",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Scheduled post cancelled successfully.",
//       post: updatedPost,
//     });
//   } catch (error) {
//     console.error("Cancel scheduled post error:", error.message);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to cancel scheduled post.",
//     });
//   }
// };

// // DELETE A POST
// const deletePost = async (req, res) => {
//   try {
//     const { postId } = req.params;

//     const post = await Post.findOne({
//       _id: postId,
//       userId: req.user._id,
//     });

//     if (!post) {
//       return res.status(404).json({
//         success: false,
//         message: "Post not found.",
//       });
//     }

//     // Remove pending scheduled job before deleting the post
//     if (post.status === "scheduled") {
//       const job = await postQueue.getJob(`post-${post._id}`);

//       if (job) {
//         if (await job.isActive()) {
//           return res.status(409).json({
//             success: false,
//             message:
//               "This post is currently being published and cannot be deleted.",
//           });
//         }

//         await job.remove();
//       }
//     }

//     // Find associated media records
//     const mediaRecords = await Media.find({
//       _id: { $in: post.mediaUrls || [] },
//       userId: req.user._id,
//     });

//     // Delete media from Cloudinary (best effort)
//     for (const media of mediaRecords) {
//       if (!media.publicId) continue;

//       try {
//         await cloudinary.uploader.destroy(media.publicId, {
//           resource_type: media.type === "video" ? "video" : "image",
//         });
//       } catch (cloudinaryError) {
//         console.error(
//           `Cloudinary cleanup failed for ${media.publicId}:`,
//           cloudinaryError.message
//         );
//       }
//     }

//     // Delete media records from MongoDB
//     await Media.deleteMany({
//       _id: { $in: mediaRecords.map((media) => media._id) },
//       userId: req.user._id,
//     });

//     // Delete the post
//     await Post.deleteOne({
//       _id: post._id,
//       userId: req.user._id,
//     });

//     return res.status(200).json({
//       success: true,
//       message: "Post deleted successfully.",
//     });
//   } catch (error) {
//     console.error("Delete post error:", error.message);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to delete post.",
//     });
//   }
// };

// module.exports = {
//   getUserPosts,
//   updateScheduledPost,
//   cancelScheduledPost,
//   deletePost,
// };



const Post = require("../models/Post");
const postQueue = require("../config/postQueue");
const Media = require("../models/mediaModel");
const cloudinary = require("../config/cloudinary");

// ========================================
// CLOUDINARY UPLOAD HELPER
// ========================================
const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const resourceType = file.mimetype.startsWith("video/")
      ? "video"
      : "image";

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "social-media-posts",
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          type: resourceType,
          originalFilename: file.originalname,
        });
      }
    );

    uploadStream.end(file.buffer);
  });
};

// ========================================
// GET ALL POSTS OF LOGGED-IN USER
// ========================================
const getUserPosts = async (req, res) => {
  try {
    const posts = await Post.find({
      userId: req.user._id,
    })
      .populate("mediaUrls")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: posts.length,
      posts,
    });
  } catch (error) {
    console.error("Get posts error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch post history.",
    });
  }
};

// ========================================
// UPDATE SCHEDULED POST WITH MEDIA
// ========================================
const updateScheduledPost = async (req, res) => {
  const uploadedAssets = [];
  let newMediaRecords = [];
  let postUpdated = false;

  try {
    const { postId } = req.params;
    const { content, scheduledTime } = req.body;

    // Validate content
    if (typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Post content is required.",
      });
    }

    // Validate scheduled time
    const newScheduledTime = new Date(scheduledTime);

    if (
      !scheduledTime ||
      Number.isNaN(newScheduledTime.getTime()) ||
      newScheduledTime <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid future date and time.",
      });
    }

    // Find scheduled post belonging to logged-in user
    const post = await Post.findOne({
      _id: postId,
      userId: req.user._id,
      status: "scheduled",
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Scheduled post not found or can no longer be edited.",
      });
    }

    // Find existing Bull job
    const job = await postQueue.getJob(`post-${post._id}`);

    if (!job) {
      return res.status(409).json({
        success: false,
        message: "Scheduled publishing job not found. Please refresh.",
      });
    }

    const jobState = await job.getState();

    if (jobState === "active") {
      return res.status(409).json({
        success: false,
        message: "This post is currently being published and cannot be edited.",
      });
    }

    if (jobState !== "delayed") {
      return res.status(409).json({
        success: false,
        message: "This post is not waiting in the scheduled queue.",
      });
    }

    // ========================================
    // EXISTING MEDIA TO KEEP
    // ========================================
    let keepMediaIds = req.body.keepMediaIds;

    if (typeof keepMediaIds === "string") {
      try {
        keepMediaIds = JSON.parse(keepMediaIds);
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid existing media selection.",
        });
      }
    }

    // If frontend does not send this field,
    // preserve all existing media.
    if (keepMediaIds === undefined) {
      keepMediaIds = post.mediaUrls.map((id) => id.toString());
    }

    if (!Array.isArray(keepMediaIds)) {
      return res.status(400).json({
        success: false,
        message: "Existing media selection must be an array.",
      });
    }

    // Find existing media records
    const existingMedia = await Media.find({
      _id: { $in: post.mediaUrls },
      userId: req.user._id,
    });

    const existingMediaMap = new Map(
      existingMedia.map((item) => [
        item._id.toString(),
        item,
      ])
    );

    // Validate requested media IDs
    const invalidId = keepMediaIds.some(
      (id) => !existingMediaMap.has(String(id))
    );

    if (invalidId) {
      return res.status(400).json({
        success: false,
        message: "Invalid media selection.",
      });
    }

    const retainedMedia = keepMediaIds.map((id) =>
      existingMediaMap.get(String(id))
    );

    // ========================================
    // VALIDATE NEW FILES
    // ========================================
    const files = req.files || [];

    const invalidFile = files.find(
      (file) =>
        !file.mimetype.startsWith("image/") &&
        !file.mimetype.startsWith("video/")
    );

    if (invalidFile) {
      return res.status(400).json({
        success: false,
        message: "Only image and video files are allowed.",
      });
    }

    const combinedTypes = [
      ...retainedMedia.map((item) => item.type),
      ...files.map((file) =>
        file.mimetype.startsWith("video/")
          ? "video"
          : "image"
      ),
    ];

    const videoCount = combinedTypes.filter(
      (type) => type === "video"
    ).length;

    const imageCount = combinedTypes.filter(
      (type) => type === "image"
    ).length;

    if (videoCount > 1 || (videoCount > 0 && imageCount > 0)) {
      return res.status(400).json({
        success: false,
        message: "Upload one video or up to 10 images. Videos and images cannot be mixed.",
      });
    }

    if (imageCount > 10) {
      return res.status(400).json({
        success: false,
        message: "You can upload a maximum of 10 images.",
      });
    }

    // ========================================
    // UPLOAD NEW FILES TO CLOUDINARY
    // ========================================
    for (const file of files) {
      const asset = await uploadToCloudinary(file);
      uploadedAssets.push(asset);
    }

    // ========================================
    // CREATE MEDIA RECORDS
    // ========================================
    if (uploadedAssets.length > 0) {
      newMediaRecords = await Media.insertMany(
        uploadedAssets.map((asset) => ({
          userId: req.user._id,
          url: asset.url,
          publicId: asset.publicId,
          type: asset.type,
          originalFilename: asset.originalFilename,
        }))
      );
    }

    const finalMediaIds = [
      ...retainedMedia.map((item) => item._id),
      ...newMediaRecords.map((item) => item._id),
    ];

    // ========================================
    // UPDATE QUEUE AND DATABASE
    // ========================================
   // ========================================
// UPDATE QUEUE AND DATABASE (BULL 4)
// ========================================

const oldScheduledTime = new Date(post.scheduledTime);

const oldDelay = Math.max(
  0,
  oldScheduledTime.getTime() - Date.now()
);

const newDelay = Math.max(
  0,
  newScheduledTime.getTime() - Date.now()
);

// Preserve the original job options
const originalJobOptions = {
  ...job.opts,
  jobId: `post-${post._id}`,
};

// Remove the old delayed job
await job.remove();

let updatedPost;
let newJobCreated = false;

try {
  // Update MongoDB
  updatedPost = await Post.findOneAndUpdate(
    {
      _id: postId,
      userId: req.user._id,
      status: "scheduled",
      scheduledTime: post.scheduledTime,
    },
    {
      $set: {
        content: content.trim(),
        scheduledTime: newScheduledTime,
        mediaUrls: finalMediaIds,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!updatedPost) {
    throw new Error(
      "Post changed while updating. Please refresh and try again."
    );
  }

  // Create a replacement Bull job with the new delay
  await postQueue.add(
    "publishPost",
    { postId: post._id.toString() },
    {
      ...originalJobOptions,
      jobId: `post-${post._id}`,
      delay: newDelay,
    }
  );

  newJobCreated = true;
  postUpdated = true;

} catch (updateError) {

  console.error(
    "Post update or queue replacement failed:",
    updateError.message
  );

  // Remove replacement job if it was created
  if (newJobCreated) {
    try {
      const replacementJob = await postQueue.getJob(
        `post-${post._id}`
      );

      if (replacementJob) {
        await replacementJob.remove();
      }
    } catch (removeError) {
      console.error(
        "Replacement job cleanup error:",
        removeError.message
      );
    }
  }

  // Restore previous MongoDB schedule if it was changed
  if (updatedPost) {
    try {
      await Post.findOneAndUpdate(
        {
          _id: post._id,
          userId: req.user._id,
          status: "scheduled",
        },
        {
          $set: {
            content: post.content,
            scheduledTime: oldScheduledTime,
            mediaUrls: post.mediaUrls,
          },
        }
      );
    } catch (rollbackError) {
      console.error(
        "Database rollback error:",
        rollbackError.message
      );
    }
  }

  // Restore the original Bull job
  try {
    await postQueue.add(
      "publishPost",
      job.data,
      {
        ...originalJobOptions,
        jobId: `post-${post._id}`,
        delay: oldDelay,
      }
    );
  } catch (queueRollbackError) {
    console.error(
      "Queue rollback error:",
      queueRollbackError.message
    );
  }

  throw updateError;
}

    // ========================================
    // DELETE REMOVED MEDIA
    // ========================================
    const removedMedia = existingMedia.filter(
      (item) =>
        !keepMediaIds.includes(item._id.toString())
    );

    for (const media of removedMedia) {
      if (!media.publicId) continue;

      try {
        await cloudinary.uploader.destroy(
          media.publicId,
          {
            resource_type:
              media.type === "video" ? "video" : "image",
          }
        );
      } catch (error) {
        console.error(
          "Cloudinary cleanup error:",
          error.message
        );
      }
    }

    if (removedMedia.length > 0) {
      await Media.deleteMany({
        _id: {
          $in: removedMedia.map((item) => item._id),
        },
        userId: req.user._id,
      });
    }

    // Return updated post with populated media
    const populatedPost = await Post.findById(
      updatedPost._id
    ).populate("mediaUrls");

    return res.status(200).json({
      success: true,
      message: "Scheduled post updated successfully.",
      post: populatedPost,
    });
  } catch (error) {
    console.error(
      "Update scheduled post error:",
      error.message
    );

    // Clean up new uploads only if database update failed
    if (!postUpdated) {
      for (const asset of uploadedAssets) {
        try {
          await cloudinary.uploader.destroy(
            asset.publicId,
            {
              resource_type:
                asset.type === "video" ? "video" : "image",
            }
          );
        } catch (cleanupError) {
          console.error(
            "Upload cleanup error:",
            cleanupError.message
          );
        }
      }

      if (newMediaRecords.length > 0) {
        await Media.deleteMany({
          _id: {
            $in: newMediaRecords.map((item) => item._id),
          },
          userId: req.user._id,
        }).catch((cleanupError) =>
          console.error(
            "Media record cleanup error:",
            cleanupError.message
          )
        );
      }
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to update scheduled post.",
    });
  }
};

// ========================================
// CANCEL SCHEDULED POST
// ========================================
const cancelScheduledPost = async (req, res) => {
  try {
    const { postId } = req.params;

    const post = await Post.findOne({
      _id: postId,
      userId: req.user._id,
      status: "scheduled",
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Scheduled post not found.",
      });
    }

    const jobId = `post-${post._id}`;
    const job = await postQueue.getJob(jobId);

    if (job) {
      const state = await job.getState();

      if (state === "active") {
        return res.status(409).json({
          success: false,
          message:
            "This post is already being published and cannot be cancelled.",
        });
      }

      await job.remove();
    }

    const updatedPost = await Post.findOneAndUpdate(
      {
        _id: postId,
        userId: req.user._id,
        status: "scheduled",
      },
      {
        $set: { status: "cancelled" },
      },
      { new: true }
    );

    if (!updatedPost) {
      return res.status(409).json({
        success: false,
        message: "Post status changed. Please refresh and try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Scheduled post cancelled successfully.",
      post: updatedPost,
    });
  } catch (error) {
    console.error(
      "Cancel scheduled post error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to cancel scheduled post.",
    });
  }
};

// ========================================
// DELETE A POST
// ========================================
const deletePost = async (req, res) => {
  try {
    const { postId } = req.params;

    const post = await Post.findOne({
      _id: postId,
      userId: req.user._id,
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    // Remove pending scheduled job
    if (post.status === "scheduled") {
      const job = await postQueue.getJob(
        `post-${post._id}`
      );

      if (job) {
        if (await job.isActive()) {
          return res.status(409).json({
            success: false,
            message:
              "This post is currently being published and cannot be deleted.",
          });
        }

        await job.remove();
      }
    }

    // Find associated media
    const mediaRecords = await Media.find({
      _id: { $in: post.mediaUrls || [] },
      userId: req.user._id,
    });

    // Delete files from Cloudinary
    for (const media of mediaRecords) {
      if (!media.publicId) continue;

      try {
        await cloudinary.uploader.destroy(
          media.publicId,
          {
            resource_type:
              media.type === "video" ? "video" : "image",
          }
        );
      } catch (cloudinaryError) {
        console.error(
          `Cloudinary cleanup failed for ${media.publicId}:`,
          cloudinaryError.message
        );
      }
    }

    // Delete Media records
    await Media.deleteMany({
      _id: {
        $in: mediaRecords.map((media) => media._id),
      },
      userId: req.user._id,
    });

    // Delete Post
    await Post.deleteOne({
      _id: post._id,
      userId: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Post deleted successfully.",
    });
  } catch (error) {
    console.error("Delete post error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete post.",
    });
  }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================
module.exports = {
  getUserPosts,
  updateScheduledPost,
  cancelScheduledPost,
  deletePost,
};


