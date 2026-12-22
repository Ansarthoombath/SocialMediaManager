// const jwt = require("jsonwebtoken");

// const protect = (req, res, next) => {
//   const token = req.header("Authorization")?.split(" ")[1];
//   if (!token) return res.status(401).json({ message: "No token, authorization denied" });

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
//     console.log("Decoded Token:", decoded);
//     req.user = decoded;

//     if (!decoded.id) {
//       return res.status(401).json({ message: "Invalid token: Missing user ID" });
//     }

//     next();

//   } catch (error) {
//     if (error.name === "TokenExpiredError") {
//       return res.status(401).json({ message: "Token expired" });
//     }
//     res.status(401).json({ message: "Invalid token" });
//   }
// };

// module.exports = protect;


const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "No token, authorization denied",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    req.user = user;

    next();
  } catch (error) {
    return res.status(401).json({
      message: error.name === "TokenExpiredError"
        ? "Token expired"
        : "Invalid token",
    });
  }
};

module.exports = protect;
