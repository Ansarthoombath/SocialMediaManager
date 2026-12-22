
// const express = require("express");
// const router = express.Router();

// const protect = require("../middleware/auth");
// const { getUserPosts } = require("../controllers/post.controller");

// // Get all posts belonging to logged-in user
// router.get("/", protect, getUserPosts);

// module.exports = router;



// const express = require("express");
// const router = express.Router();

// const protect = require("../middleware/auth");

// const {
//   getUserPosts,
//   cancelScheduledPost,
//   deletePost,
// } = require("../controllers/post.controller");

// // Get all posts belonging to logged-in user
// router.get("/", protect, getUserPosts);

// // Cancel a scheduled post
// router.patch("/:postId/cancel", protect, cancelScheduledPost);
// //Delete a Post
// router.delete("/:postId", protect, deletePost);

// module.exports = router;



const express = require("express");
const router = express.Router();

const protect = require("../middleware/auth");
const upload = require("../middleware/upload");

const {
  getUserPosts,
  updateScheduledPost,
  cancelScheduledPost,
  deletePost,
} = require("../controllers/post.controller");

router.get("/", protect, getUserPosts);

// Edit scheduled post
router.patch(
  "/:postId",
  protect,
  upload.array("media", 10),
  updateScheduledPost
);

// Cancel scheduled post
router.patch("/:postId/cancel", protect, cancelScheduledPost);

// Delete post
router.delete("/:postId", protect, deletePost);

module.exports = router;
