const mongoose = require('mongoose');

const mediaUrlSchema = new mongoose.Schema({
  url: {
    type: String,
    required: true
  },
  publicId: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['image', 'video'],
    required: true
  }
});

const draftSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: false
}, 
mediaUrls : [mediaUrlSchema],
scheduledTime: {
  type: Date,
  required: false
}
}, 
{timestamps: true });

module.exports = mongoose.model('Draft', draftSchema);