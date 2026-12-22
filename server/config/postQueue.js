// const Queue = require('bull');

// const postQueue = new Queue(
//   'post-publishing',
//   process.env.REDIS_URL
// );

// postQueue.on('error', (err) => {
//   console.error('Bull error:', err.message);
// });

// module.exports = postQueue;

// const Queue = require('bull');

// const postQueue = new Queue('post-publishing', {
//   redis: {
//     host: '127.0.0.1',
//     port: 6379,
    
//   }
// });

// postQueue.on('error', (err) => {
//   console.error('Bull queue error:', err.message);
// });

// module.exports = postQueue;


const Queue = require("bull");
console.log("POST QUEUE FILE LOADED");
const postQueue = new Queue("post-publishing", {
  redis: {
    host: "127.0.0.1",
    port: 6379,
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  },
});

postQueue.on("ready", () => {
  console.log("Post publishing queue is ready");
});

postQueue.on("error", (err) => {
  console.error("Bull queue error:", err.message);
});

module.exports = postQueue;
