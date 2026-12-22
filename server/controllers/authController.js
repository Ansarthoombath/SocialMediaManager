const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const User = require("../models/User");
const generateToken = require("../utils/jwt");
const { sendResetEmail } = require("../utils/email");
const nodemailer = require("nodemailer");


// exports.signup = async (req, res) => {
//     try {
//       const {email, password}=req.body;

//       let user=await User.findOne({email});
//       if(user) return res.status(400).json({ message: "User already exists"});
//       console.log("Received password:", password);

//       const salt = await bcrypt.genSalt(10);
//       const hashedPassword = await bcrypt.hash(password, salt);

//       user = new User({ email, password: hashedPassword });
//       await user.save();

//       const token=generateToken(user);
//       res.status(201).json({message: "User registered successfully",token });
//     } catch (error) {
//       console.error(error);
//       res.status(500).json({message: "Server error"});
//     }
// };

exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    let user = await User.findOne({ email });

    if (user) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({
      name: name.trim(),
      email: email.trim(),
      password: hashedPassword,
    });

    await user.save();

    const token = generateToken(user);

    res.status(201).json({
      message: "User registered successfully",
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error",
    });
  }
};

//LOGIN

// exports.login = async (req, res) => {
//   console.log("Login request received:", req.body);

//   try {
//       const {email, password } = req.body;

//       const user=await User.findOne({email});
//       console.log("Found user:", user);
//       if(!user) return res.status(400).json({message: "Invalid email or password"});

//       const isMatch = await bcrypt.compare(password, user.password);
//       if (!isMatch) return res.status(400).json({message: "Invalid email or password"});

//       const token = generateToken(user);
//       console.log("Token payload:", { userId: user._id });
//       res.status(200).json({message: "Login successful", token});
//     } catch (error) {
//       console.error(error);
//       res.status(500).json({message: "Server error"});
//     }
//   };

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user);

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error",
    });
  }
};

exports.forgotPassword = async (req, res) => {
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


      const frontendURL = process.env.FRONTEND_URL || 'http://localhost:5173';
      const resetLink = `${frontendURL}/reset-password?token=${resetToken}`;
      await transporter.sendMail({
        to: user.email,
        subject: "Password Reset",
        text: `Click here to reset your password: ${resetLink}`,
      });

      res.json({message: "Password reset email sent!"});
    } catch (error) {
      console.error("Error in forgot-password:", error)
      res.status(500).json({message: "Server error", error: error.message});
    }
};

exports.resetPassword = async (req, res) => {
  const token = req.params.token;
    
    try {
      const user= await User.findOne({
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: Date.now() },
      })
      if (!user) {
        return res.status(400).json({message: "Invalid or expired token" });
      }
      const { password } = req.body;

      if (!password) {
        return res.status(400).json({message: "Password is required"});
      }

      //Hash the new password

      const salt = await bcrypt.genSalt(10);
      const hashedPassword= await bcrypt.hash(password, salt);

      //update user's password and clear reset token fields
      user.password = hashedPassword;
      user.resetPasswordToken = undefined;
      await user.save();

      res.json({message: 'Password has been reset successfully'});
    } catch (error) {
      res.status(500).json({message: "Server error"});
    }
};

exports.validateResetToken = async (req, res) => {
  const token = req.params.token;
  
  try {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });
    
    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }
    
    res.json({ message: 'Token is valid' });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};