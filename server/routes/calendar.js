const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { upload, calendarController } = require('../controllers/calendarController');

router.post('/posts', protect, upload.array('media', 5), calendarController.createPost);
router.get('/posts/range', protect, calendarController.getPostsByDateRange);
router.put('/posts/:id', protect, calendarController.updatePost);
router.delete('/posts/:id', protect, calendarController.deletePost);
router.post('/drafts', protect, upload.array('media', 5),calendarController.saveDraft);
router.get('/drafts', protect, calendarController.getDrafts);

module.exports = router;