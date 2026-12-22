// const express = require("express");
// const router = express.Router();
// const authController = require("../controllers/authController");

// router.post("/signup", authController.signup);
// router.post("/login", authController.login);
// router.post("/forgot-password", authController.forgotPassword);
// router.post("/reset-password/:token", authController.resetPassword);
// router.get("/reset-password/:token", authController.validateResetToken);

// module.exports = router;

const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const protect = require("../middleware/auth");

router.post("/signup", authController.signup);
router.post("/login", authController.login);
router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password/:token", authController.resetPassword);
router.get("/reset-password/:token", authController.validateResetToken);

// Get logged-in user details
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    },
  });
});

module.exports = router;