
// const Queue = require("bull");

// const postQueue = new Queue(
//   "post-publishing",
//   process.env.REDIS_URL || "redis://127.0.0.1:6379"
// );

// console.log("Bull queue initialization started");

// postQueue.isReady()
//   .then(() => {
//     console.log("Bull post-publishing queue is ready");
//   })
//   .catch((error) => {
//     console.error("Bull initialization error:", error.message);
//   });

// postQueue.on("error", (error) => {
//   console.error("Bull queue error:", error.message);
// });

// module.exports = postQueue;
