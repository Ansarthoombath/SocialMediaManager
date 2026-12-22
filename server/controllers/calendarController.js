// const Post = require('../models/Post');
// const Draft = require('../models/Draft');
// const Queue = require('bull');
// const User = require('../models/User');
// const cloudinary = require('cloudinary').v2;
// const { CloudinaryStorage } = require('multer-storage-cloudinary');
// const multer = require('multer');
// const Redis = require('ioredis');

// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET
// });

// const storage = new CloudinaryStorage({
//   cloudinary: cloudinary,
//   params: {
//     folder: 'social-media-posts',
//     resource_type: 'auto',
//     allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'mp4', 'mov'],
//     transformation: [{quality: 'auto'}],
//   },
// });

// const upload = multer({
//   storage: storage,
//   limits: {
//     fileSize: 10 * 1024 * 1024,
//   }
// });

// const postQueue = new Queue('post-publishing', process.env.REDIS_URL, {
//   redis: { tls: {} }
// });





// // postQueue.on('error', function(error) {
//   console.error('Bull queue error:', error);
// });

// postQueue.on('failed', function(job, err) {
//   console.error('Job failed:', job.id, err);
// });

// postQueue.on('completed', function(job) {
//   console.log('Job completed:', job.id);
// });

// postQueue.isReady().then(() => {
//   console.log('Redis connection successful');
// }).catch((error) => {
//   console.error('Redis connection failed:', error);
// });

// class CalendarController {
//   constructor() {
//     this.schedulePost = this.schedulePost.bind(this);
//     this.createPost = this.createPost.bind(this);
//     this.updatePost = this.updatePost.bind(this);
//     this.deletePost = this.deletePost.bind(this);
//     this.convertDraftToPost = this.convertDraftToPost.bind(this);
//   }
  
//   // Create a scheduled post
//   async createPost(req, res) {
//     console.log("POST request received");
//     console.log("Request Headers:", req.headers);
//     console.log("Request Body:", req.body);
//     console.log('Request files:', req.files);

//     try {
      
//       const { content, scheduledTime} = req.body;
//       const userId = req.user.id;
//       const mediaFiles = req.files || [];
//       const mediaUrls = mediaFiles.map(file => ({
//         url: file.path,
//         publicId: file.filename,
//         type: file.mimetype.startsWith('image/') ? 'image' : 'video'
//       }));
      

//       // Validate scheduling time
//       if (new Date(scheduledTime) <= new Date()) {
//         await Promise.all(mediaUrls.map(media =>
//           cloudinary.uploader.destroy(media.publicId)
//         ))
//         return res.status(400).json({ error: 'Cannot schedule posts in the past' });
//       }

//       // Create post in MongoDB
//       const post = new Post({
//         userId,
//         content,
//         mediaUrls,
//         scheduledTime
//       });

//       await post.save();
//       await this.schedulePost(post);

//       res.status(201).json(post);
//     } catch (error) {
//       if (req.files && req.files.length > 0) {
//         await Promise.all(req.files.map(file =>
//           cloudinary.uploader.destroy(file.publicId)
//         ));
//       }
//       console.error("Error creating post:", error);
//       res.status(500).json({ error: error.message });
//     }
//   }

//   // Get posts for calendar view
//   async getPostsByDateRange(req, res) {
//     try {
//       const { startDate, endDate } = req.query;
//       const userId = req.user.id;

//       if (!userId) {
//         return res.status(401).json({ message: "Unauthorized: No user ID found" });
//     }

//     if (!startDate || !endDate || isNaN(new Date(startDate)) || isNaN(new Date(endDate))) {
//       return res.status(400).json({ error: "Invalid date range provided" });
//     }


//       const posts = await Post.find({
//         userId,
//         scheduledTime: {
//           $gte: new Date(startDate),
//           $lte: new Date(endDate)
//         }
//       }).sort({ scheduledTime: 1 });

//       console.log("Fetched posts:", posts);

//       res.json(posts);
//     } catch (error) {
//       res.status(500).json({ error: error.message });
//     }
//   }

//   // Update a scheduled post
//   async updatePost(req, res) {
//     try {
//       const { id } = req.params;
//       const { content, scheduledTime } = req.body;
//       const userId = req.user.id;

//       console.log('Updating post:', { id, userId });

//       const existingPost = await Post.findOne({ _id: id, userId });
//       if(!existingPost) {
//         return res.status(404).json({error: 'Post not found'});
//       }

//       let mediaUrls = existingPost.mediaUrls;
//       if(req.files && req.files.length > 0) {
//         await Promise.all(existingPost.mediaUrls.map(media =>
//           cloudinary.uploader.destroy(media.publicId)
//         ));

//         mediaUrls = req.files.map(file => ({
//           url: file.path,
//           publicId: file.filename,
//           type: file.mimetype.startsWith('image/') ? 'image' : 'video'
//         }));
//       }

//       const post = await Post.findOneAndUpdate(
//         { _id: id, userId },
//         { 
//           content, 
//           mediaUrls, 
//           scheduledTime,
//           status: 'scheduled' 
//         },
//         { new: true }
//       );

//       if (!post) {
//         return res.status(404).json({ error: 'Post not found' });
//       }

//       // Reschedule the post
//       await this.schedulePost(post);

//       res.json(post);
//     } catch (error) {

//       if (re.files && req.files.length > 0) {
//         await Promise.all(req.files.map(file =>
//           cloudinary.uploader.destroy(file.publicId)
//         ));
//       }
//       res.status(500).json({ error: error.message });
//     }
//   }

//   // Save draft
//   async saveDraft(req, res) {
//     try {
//       const { content, scheduledTime } = req.body;
//       const userId = req.user.id;

//       const mediaFiles = req.files || [];
//       const mediaUrls = mediaFiles.map(file => ({
//         url: file.path,
//         publicId: file.filename,
//         type: file.mimetype.startsWith('image/') ? 'image' : 'video'
//       }));

//       const draft = new Draft({
//         userId,
//         content,
//         scheduledTime,
//         mediaUrls
//       });

//       await draft.save();
//       res.status(201).json(draft);
//     } catch (error) {
//       if (req.files) {
//         await Promise.all(req.files.map(file => 
//           cloudinary.uploader.destroy(file.publicId)
//         ));
//       }
//       res.status(500).json({ error: error.message });
//     }
//   }

//   async convertDraftToPost(req,res) {
//     try {
//       const {draftId} = req.params;
//       const { scheduledTime } = req.body;
//       const userId = req.user.id;

//       console.log("Draft to post conversion request");
//       console.log("Draft TD: ", draftId);
//       console.log("User ID:", userId);
//       console.log("Scheduled Time: ", scheduledTime);

//       const draft = await Draft.findOne({_id: draftId, userId });
//       console.log("Draft query result:", draft);

//       if(!draft) {


//         return res.status(404).json({error: 'Draft not found'});

//       }

//       if ( new Date(scheduledTime || draft.scheduledTime) <= new Date()) {
//         return res.status(400).json({error: 'Cannot schedule posts in the past'});
//       }

//       const post = new Post({
//         userId,
//         content: draft.content,
//         mediaUrls: draft.mediaUrls,
//         scheduledTime: scheduledTime || draft.scheduledTime
//       });

//       await post.save();
//       await this.schedulePost(post);

//       await Draft.findOneAndDelete({_id: draftId, userId});

//       res.status(201).json(post);
//     } catch (error) {
//       res.status(500).json({error: error.message});
//     }
//   }

//   // Schedule post using Bull queue
//   async schedulePost(post) {
//     if(!post || !post._id) {
//       throw new Error('Invalid post object provided to schedulePost');
//     }
//     console.log("Scheduling post:", post);

//     try{
//     // Remove old job if exists
//     const existingJobs = await postQueue.getJobs(['delayed']);
//     for (const job of existingJobs) {
//       const data = job.data;
//       if (data.postId === post._id.toString()) {
//         await job.remove();
//       }
//     }

//     const delayTime = Math.max(0,new Date(post.scheduledTime) - new Date());

//     // Add new job to queue
//     await postQueue.add('publishPost', {
//       postId: post._id,
//       content: post.content,
//       mediaUrls: post.mediaUrls
//     }, {
//       delay: delayTime,
//       attempts: 3,
//       removeOnComplete: true,
//       removeOnFail: false,
//     });
//   } catch (error) {
//     console.error('Error in schedulePost:', error);
//     throw error;
//   } 
// }
  

//   //Delete a scheduled post

//   async deletePost(req, res) {
//   try {
//     const { id } = req.params;
//     const userId = req.user.id;

//     const post = await Post.findOneAndDelete({ _id: id, userId });

//     if (!post) {
//       return res.status(404).json({ error: 'Post not found' });
//     }

//     await Promise.all(post.mediaUrls.map(media =>
//       cloudinary.uploader.destroy(media.publicId)
//     ));

//     const jobs = await postQueue.getJobs(['delayed']);
//     const jobToRemove = jobs.find(job => job.data.postId === post._id.toString());
//     if (jobToRemove) await jobToRemove.remove();
     
//     res.json({message: 'Post deleted successfully'});
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
//   }
  

//   // Get all drafts
//   async getDrafts(req, res) {
//   try {
//     const userId = req.user.id;
    
//     // Find drafts for the user
//     const drafts = await Draft.find({ userId });

//     res.json(drafts);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
//   }
// }

// const calendarController = new CalendarController();
  
// module.exports = {
//   calendarController,
//   upload
// };



const Post = require('../models/Post');
const Draft = require('../models/Draft');
const User = require('../models/User');

const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Import the shared Bull queue.
// Do not create another queue in this controller.
const postQueue = require('../config/postQueue');

// Cloudinary configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Cloudinary storage
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'social-media-posts',
    resource_type: 'auto',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'mp4', 'mov'],
    transformation: [{ quality: 'auto' }]
  }
});

// Multer upload configuration
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

class CalendarController {
  constructor() {
    this.createPost = this.createPost.bind(this);
    this.getPostsByDateRange = this.getPostsByDateRange.bind(this);
    this.updatePost = this.updatePost.bind(this);
    this.deletePost = this.deletePost.bind(this);
    this.saveDraft = this.saveDraft.bind(this);
    this.getDrafts = this.getDrafts.bind(this);
    this.convertDraftToPost = this.convertDraftToPost.bind(this);
    this.schedulePost = this.schedulePost.bind(this);
  }

  // Create a scheduled post
  async createPost(req, res) {
    let uploadedFiles = req.files || [];

    try {
      const { content, scheduledTime } = req.body;
      const userId = req.user.id;

      if (!scheduledTime || isNaN(new Date(scheduledTime).getTime())) {
        return res.status(400).json({
          error: 'Invalid scheduled time'
        });
      }

      if (new Date(scheduledTime) <= new Date()) {
        return res.status(400).json({
          error: 'Cannot schedule posts in the past'
        });
      }

      const mediaUrls = uploadedFiles.map(file => ({
        url: file.path,
        publicId: file.filename,
        type: file.mimetype.startsWith('image/') ? 'image' : 'video'
      }));

      const post = new Post({
        userId,
        content,
        mediaUrls,
        scheduledTime,
        status: 'scheduled'
      });

      await post.save();
      await this.schedulePost(post);

      return res.status(201).json(post);

    } catch (error) {
      await Promise.all(
        uploadedFiles.map(file =>
          cloudinary.uploader.destroy(file.filename).catch(() => null)
        )
      );

      console.error('Error creating post:', error);

      return res.status(500).json({
        error: error.message
      });
    }
  }

  // Get posts for calendar view
  async getPostsByDateRange(req, res) {
    try {
      const { startDate, endDate } = req.query;
      const userId = req.user.id;

      if (!userId) {
        return res.status(401).json({
          message: 'Unauthorized: No user ID found'
        });
      }

      if (
        !startDate ||
        !endDate ||
        isNaN(new Date(startDate).getTime()) ||
        isNaN(new Date(endDate).getTime())
      ) {
        return res.status(400).json({
          error: 'Invalid date range provided'
        });
      }

      const posts = await Post.find({
        userId,
        scheduledTime: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      }).sort({ scheduledTime: 1 });

      return res.json(posts);

    } catch (error) {
      console.error('Error fetching posts:', error);

      return res.status(500).json({
        error: error.message
      });
    }
  }

  // Update a scheduled post
  async updatePost(req, res) {
    const uploadedFiles = req.files || [];

    try {
      const { id } = req.params;
      const { content, scheduledTime } = req.body;
      const userId = req.user.id;

      if (!scheduledTime || isNaN(new Date(scheduledTime).getTime())) {
        return res.status(400).json({
          error: 'Invalid scheduled time'
        });
      }

      if (new Date(scheduledTime) <= new Date()) {
        return res.status(400).json({
          error: 'Cannot schedule posts in the past'
        });
      }

      const existingPost = await Post.findOne({
        _id: id,
        userId
      });

      if (!existingPost) {
        return res.status(404).json({
          error: 'Post not found'
        });
      }

      let mediaUrls = existingPost.mediaUrls;

      if (uploadedFiles.length > 0) {
        mediaUrls = uploadedFiles.map(file => ({
          url: file.path,
          publicId: file.filename,
          type: file.mimetype.startsWith('image/') ? 'image' : 'video'
        }));
      }

      const post = await Post.findOneAndUpdate(
        { _id: id, userId },
        {
          content,
          mediaUrls,
          scheduledTime,
          status: 'scheduled'
        },
        { new: true, runValidators: true }
      );

      // Reschedule the post
      await this.schedulePost(post);

      // Delete old Cloudinary files only after successful update
      if (uploadedFiles.length > 0) {
        await Promise.all(
          existingPost.mediaUrls.map(media =>
            cloudinary.uploader.destroy(media.publicId).catch(() => null)
          )
        );
      }

      return res.json(post);

    } catch (error) {
      await Promise.all(
        uploadedFiles.map(file =>
          cloudinary.uploader.destroy(file.filename).catch(() => null)
        )
      );

      console.error('Error updating post:', error);

      return res.status(500).json({
        error: error.message
      });
    }
  }

  // Save draft
  async saveDraft(req, res) {
    const uploadedFiles = req.files || [];

    try {
      const { content, scheduledTime } = req.body;
      const userId = req.user.id;

      const mediaUrls = uploadedFiles.map(file => ({
        url: file.path,
        publicId: file.filename,
        type: file.mimetype.startsWith('image/') ? 'image' : 'video'
      }));

      const draft = new Draft({
        userId,
        content,
        scheduledTime,
        mediaUrls
      });

      await draft.save();

      return res.status(201).json(draft);

    } catch (error) {
      await Promise.all(
        uploadedFiles.map(file =>
          cloudinary.uploader.destroy(file.filename).catch(() => null)
        )
      );

      console.error('Error saving draft:', error);

      return res.status(500).json({
        error: error.message
      });
    }
  }

  // Convert draft into scheduled post
  async convertDraftToPost(req, res) {
    try {
      const { draftId } = req.params;
      const { scheduledTime } = req.body;
      const userId = req.user.id;

      const draft = await Draft.findOne({
        _id: draftId,
        userId
      });

      if (!draft) {
        return res.status(404).json({
          error: 'Draft not found'
        });
      }

      const finalScheduledTime = scheduledTime || draft.scheduledTime;

      if (
        !finalScheduledTime ||
        isNaN(new Date(finalScheduledTime).getTime()) ||
        new Date(finalScheduledTime) <= new Date()
      ) {
        return res.status(400).json({
          error: 'Please provide a valid future scheduled time'
        });
      }

      const post = new Post({
        userId,
        content: draft.content,
        mediaUrls: draft.mediaUrls,
        scheduledTime: finalScheduledTime,
        status: 'scheduled'
      });

      await post.save();
      await this.schedulePost(post);

      await Draft.findOneAndDelete({
        _id: draftId,
        userId
      });

      return res.status(201).json(post);

    } catch (error) {
      console.error('Error converting draft:', error);

      return res.status(500).json({
        error: error.message
      });
    }
  }

  // Schedule post using the shared Bull queue
  async schedulePost(post) {
    if (!post || !post._id) {
      throw new Error('Invalid post object provided to schedulePost');
    }

    try {
      console.log('Scheduling post:', post._id.toString());

      // Remove previous delayed jobs for this post
      const existingJobs = await postQueue.getJobs(['delayed']);

      for (const job of existingJobs) {
        if (job.data.postId.toString() === post._id.toString()) {
          await job.remove();
        }
      }

      const delayTime = Math.max(
        0,
        new Date(post.scheduledTime).getTime() - Date.now()
      );

      // Add new job
      await postQueue.add(
        'publishPost',
        {
          postId: post._id.toString(),
          content: post.content,
          mediaUrls: post.mediaUrls
        },
        {
          delay: delayTime,
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 5000
          },
          removeOnComplete: true,
          removeOnFail: false
        }
      );

      console.log('Post added to publishing queue:', post._id);

    } catch (error) {
      console.error('Error in schedulePost:', error);
      throw error;
    }
  }

  // Delete scheduled post
  async deletePost(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const post = await Post.findOneAndDelete({
        _id: id,
        userId
      });

      if (!post) {
        return res.status(404).json({
          error: 'Post not found'
        });
      }

      // Remove associated delayed jobs
      const jobs = await postQueue.getJobs(['delayed']);

      for (const job of jobs) {
        if (job.data.postId.toString() === post._id.toString()) {
          await job.remove();
        }
      }

      // Delete media from Cloudinary
      await Promise.all(
        (post.mediaUrls || []).map(media =>
          cloudinary.uploader.destroy(media.publicId).catch(() => null)
        )
      );

      return res.json({
        message: 'Post deleted successfully'
      });

    } catch (error) {
      console.error('Error deleting post:', error);

      return res.status(500).json({
        error: error.message
      });
    }
  }

  // Get all drafts
  async getDrafts(req, res) {
    try {
      const userId = req.user.id;

      const drafts = await Draft.find({ userId });

      return res.json(drafts);

    } catch (error) {
      console.error('Error fetching drafts:', error);

      return res.status(500).json({
        error: error.message
      });
    }
  }
}

const calendarController = new CalendarController();

module.exports = {
  calendarController,
  upload
};
