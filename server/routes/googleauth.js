const express = require("express");
const passport =require("passport");
const jwt = require("jsonwebtoken");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"]})
);

router.get(
  "/google/callback",
  passport.authenticate("google", { failureRedirect: "/login"}),
  (req, res) => {
    if (!req.user) {
      console.log("Authentication failed - No user found");
      return res.redirect("/login");
    }

      console.log("User authenticated:", req.user);
      const token = jwt.sign({ userId: req.user.id }, process.env.JWT_SECRET, {
        expiresIn: "1h",
      });

      res.redirect(`http://localhost:3000/?token=${token}`);
    }
);

router.get("/protected", authMiddleware, (req, res) => {
  res.json({ message: "You have access!"});
});

module.exports = router;