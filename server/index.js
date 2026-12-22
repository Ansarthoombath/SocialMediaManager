// require("dotenv").config();
// const express = require("express");
// const mongoose = require('mongoose');
// const cors = require("cors");

// const cookieParser = require("cookie-parser");
// const authRoutes = require("./routes/authRoutes");
// const userRoutes = require("./routes/userRoutes");
// const calendar = require("./routes/calendar");
// const autheRoutes = require("./routes/auth.routes");
// const facebookAdsRoutes = require('./routes/facebookAdroutes');
// require('./workers/postPublisher');
// const { connectDB } = require("./config/db");
// // const campaignRoutes = require('./routes/campaignroute');

// require('./workers/postPublisher');

// const app = express();
// const PORT = process.env.PORT || 5000;
// const adAccountRoutes = require("./routes/AdAccount.routes");

// // Middleware
// app.use(express.json());
// app.use(cookieParser());
// app.use(cors({ 
//   origin: ["http://localhost:3000","https://integrated-platform.vercel.app"], 
//   credentials: true 
// }));

// // Database connection
// mongoose.connect(process.env.MONGO_URI)
//   .then(() => console.log('✅ Connected to MongoDB'))
//   .catch(err => console.error('❌ MongoDB connection error:', err));

// // Routes
// app.use("/api/auth", authRoutes);
// app.use("/api/users", userRoutes);
// app.use("/api/calendar", calendar);
// app.use("/auth", autheRoutes);
// app.use('/ad-accounts', adAccountRoutes);
// app.use('/api/facebook-ads', facebookAdsRoutes);
// // app.use('/api/campaigns', campaignRoutes);

// // Error handling middleware
// app.use((err, req, res, next) => {
//   console.error(err.stack);
//   res.status(500).json({ error: 'Something went wrong!' });
// });

// app.listen(PORT, () => {
//   console.log(`🚀 Server is running on http://localhost:${PORT}`);
// });



require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");

// Routes
const redis = require("./config/redis");


const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const calendar = require("./routes/calendar");
const autheRoutes = require("./routes/auth.routes");
const facebookAdsRoutes = require("./routes/facebookAdroutes");
const adAccountRoutes = require("./routes/AdAccount.routes");
const facebookRoutes = require("./routes/facebook.routes");
const postRoutes = require("./routes/post.route");

// Start background worker ONCE


const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cookieParser());

app.use(cors({
  origin: [
    "http://localhost:3000",
    "http://localhost:5173",
    "https://integrated-platform.vercel.app"
  ],
  credentials: true
}));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/calendar", calendar);
app.use("/auth", autheRoutes);
app.use("/ad-accounts", adAccountRoutes);
app.use("/api/facebook-ads", facebookAdsRoutes);
app.use("/api/facebook", facebookRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/posts", require("./routes/post.route"));

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: "Something went wrong!"
  });
});

// Connect database before starting server
// mongoose.connect(process.env.MONGO_URI)
//   .then(() => {
//     console.log("✅ Connected to MongoDB");

//     app.listen(PORT, () => {
//       console.log(`🚀 Server is running on http://localhost:${PORT}`);
//     });
//   })
//   .catch(err => {
//     console.error("❌ MongoDB connection error:", err);
//     process.exit(1);
//   });


mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB");

    require("./workers/postPublisher");

    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });