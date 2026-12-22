// const mongoose = require('mongoose');

// const mediaSchema = new mongoose.Schema({
//   url: String,
//   publicId: String,
//   type: String,
// });


// const postSchema = new mongoose.Schema({
//   userId: { 
//     type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true
//   },
//   content: {
//     type: String, required: true
//   },
//   mediaUrls: [mediaSchema],
//   scheduledTime: {
//     type: Date, required: true
//   },
//   status: {
//     type: String, enum: ['scheduled', 'published', 'failed'], default: 'scheduled'
//   }
// }, { timestamps: true });

// module.exports = mongoose.model('Post', postSchema);
  

// const mongoose = require("mongoose");

// const mediaSchema = new mongoose.Schema({
//   url: {
//     type: String,
//   },
//   publicId: {
//     type: String,
//   },
//   type: {
//     type: String,
//     enum: ["image", "video"],
//   },
// });

// const postSchema = new mongoose.Schema(
//   {
//     userId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//     },

//     platform: {
//       type: String,
//       enum: ["facebook", "instagram", "twitter", "linkedin", "youtube"],
//       default: "facebook",
//     },

//     pageId: {
//       type: String,
//     },

//     facebookPostId: {
//       type: String,
//     },

//     content: {
//       type: String,
//       required: true,
//     },

//     mediaUrls: [mediaSchema],

//     scheduledTime: {
//       type: Date,
//       default: null,
//     },

//     publishedAt: {
//       type: Date,
//       default: null,
//     },

//     status: {
//       type: String,
//       enum: ["scheduled", "published", "failed"],
//       default: "scheduled",
//     },
//   },
//   { timestamps: true }
// );

// module.exports = mongoose.model("Post", postSchema);



const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    platform: {
      type: String,
      enum: ["facebook", "instagram", "twitter", "linkedin", "youtube"],
      default: "facebook",
    },

    pageId: String,

    facebookPostId: String,

    content: {
      type: String,
      required: true,
    },

    mediaUrls: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Media",
      },
    ],

    scheduledTime: {
      type: Date,
      default: null,
    },

    publishedAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["scheduled", "published", "failed", "cancelled"],
      default: "scheduled",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Post", postSchema);
