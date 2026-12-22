require("dotenv").config();
const express=require("express");
const bcrypt=require("bcryptjs");
const cors=require("cors");
const cookieParser=require("cookie-parser");
const mongoose = require("mongoose");
const jwt=require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const campaignRoutes = require('./routes/campaign');

const app=express();
const PORT=process.env.PORT || 5000;

//Middleware

app.use(express.json());

app.use(cookieParser());

app.use(cors({ 
  origin: "http://localhost:5173", 
  credentials: true 
}));

mongoose.connect(process.env.MONGO_URI)
  .then (()=>console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err));

  //User Schema
  const userSchema = new mongoose.Schema({
    email: { type: String, unique: true },
    password: String,
    resetPasswordToken: String,
    resetPasswordExpires: Date,
  });
  const User = mongoose.model("User", userSchema);

  //Generate JWT TOken
  const generateToken = (user) => {
    return jwt.sign({ id: user._id}, process.env.JWT_SECRET,{
      expiresIn: process.env.JWT_EXPIRES_IN
    
    });
  };

  //signup route
  app.post("/signup", async (req, res) =>{
    try {
      const {email, password}=req.body;

      let user=await User.findOne({email});
      if(user) return res.status(400).json({ message: "User already exists"});
      console.log("Received password:", password);


      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      user = new User({ email, password: hashedPassword });
      await user.save();

      const token=generateToken(user);
      res.status(201).json({message: "User registered successfully",token });
    } catch (error) {
      console.error(error);
      res.status(500).json({message: "Server error"});
    }
  });

  //login route
  app.post("/login", async (req, res) => {
    try {
      const {email, password } = req.body;

      const user=await User.findOne({email});
      if(!user) return res.status(400).json({message: "Invalid email or password"});

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(400).json({message: "Invalid email or password"});

      const token = generateToken(user);
      res.status(200).json({message: "Login successful", token});
    } catch (error) {
      console.error(error);
      res.status(500).json({message: "Server error"});
    }
  });

  //forgot-password route
  app.post("/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      const user = await User.findOne({ email });

      if (!user) return res.status(400).json({message: "User not found"});

      const resetToken = crypto.randomBytes(32).toString("hex");
      user.resetPasswordToken=resetToken;
      user.resetPasswordExpires = Date.now() + 3600000;

      await user.save();

   //send Email
      const transporter = nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE,
        auth: { user : process.env.EMAIL, pass: process.env.EMAIL_PASSWORD },
      });

      const resetLink = `http://localhost:5000/reset-password/${resetToken}`;
      await transporter.sendMail({
        to: user.email,
        subject: "Password Reset",
        text: `Click here to reset your password: ${resetLink}`,
      });

      res.json({message: "Password reset email sent!"});
    } catch (error) {
      res.status(500).json({message: "Server error"});
    }
  });

  app.get("/reset-password/:token", async (req, res) => {
    const token = req.params.token;
    
    try {
      const user= await User.findOne({
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: Date.now() },
      })
      if (!user) {
        return res.status(400).json({message: "Invalid or expired token" });
      }
      res.json({message: 'Token is valid, show reset password page here'});
    } catch (error) {
      res.status(500).json({message: "Server error"});
    }
  });

  app.post("/reset-password/:token", async (req, res) => {
    const token = req.params.token;

    try {
      const user = await User.findOne({
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: Date.now() },
      });

      if (!user) return res.status(400).json({message: "Invalid or expired token"});

      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(req.body.password, salt);

      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;

      await user.save();

      res.json({message: "Password has been reset successfully!"});
    } catch (error) {
      res.status(500).json({message: "Server error"});
    }
  });

  // Middleware to Protect Routes
const protect = (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token, authorization denied" });

  try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({message: "Tokn expired"});
    }
      res.status(401).json({ message: "Invalid token" });
  }
};
app.get("/profile", protect, (req, res) => {
  res.json({message: "Welcome to your profile", user: req.user});
});

// Campaign routes
app.use('/api/campaigns', campaignRoutes);

app.listen(PORT,() =>{
  console.log(`Server is running on http://localhost:${PORT}`);
});


