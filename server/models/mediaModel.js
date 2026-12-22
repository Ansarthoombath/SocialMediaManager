// const mongoose = require("mongoose");

// const mediaSchema = new mongoose.Schema({
//     url: { type: String, required: true },
//     type: { 
//         type: String, 
//         enum: ["image", "video"], // ✅ Ensure "image" is included
//         required: true 
//     },
//     originalFilename: { type: String, required: true },
//     uploadedAt: { type: Date, default: Date.now }
// });

// const Media = mongoose.model("Media", mediaSchema);
// module.exports = Media;



const mongoose = require("mongoose");

const mediaSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    url: {
      type: String,
      required: true,
    },

    publicId: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["image", "video"],
      required: true,
    },

    originalFilename: {
      type: String,
      required: true,
    },

    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Media", mediaSchema);
