const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  }
};

// module.exports = {
//   connectDB,
//   FACEBOOK_CLIENT_ID: process.env.FACEBOOK_APP_ID,
//   FACEBOOK_CLIENT_SECRET: process.env.FACEBOOK_APP_SECRET,
//   FRONTEND_REDIRECT_URI: process.env.FRONTEND_REDIRECT_URL,
//   REDIRECT_URI: process.env.REDIRECT_URI,
//   PORT: process.env.PORT || 5000
// };

module.exports = {
  connectDB,

  // New Facebook app credentials
  FACEBOOK_CLIENT_ID: process.env.FACEBOOK_APP_ID,
  FACEBOOK_CLIENT_SECRET: process.env.FACEBOOK_APP_SECRET,

  FRONTEND_REDIRECT_URI: process.env.FRONTEND_REDIRECT_URL,
  REDIRECT_URI: process.env.REDIRECT_URI,

  PORT: process.env.PORT || 5000
};