
const mongoose = require("mongoose");

const facebookPageSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    facebookUserId: {
      type: String,
      required: true,
    },

    pageId: {
      type: String,
      required: true,
    },

    pageName: {
      type: String,
      required: true,
    },

    pageAccessTokenEncrypted: {
      type: String,
      required: true,
      select: false,
    },

    connected: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

facebookPageSchema.index(
  { owner: 1, pageId: 1 },
  { unique: true }
);

module.exports = mongoose.model("FacebookPage", facebookPageSchema);
