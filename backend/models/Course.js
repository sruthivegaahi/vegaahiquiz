const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },

  summary: {
    type: String
  },


  thumbnail: {
    type: String,
    required: true
  },

  
  content: [
    {
      type: {
        type: String,
        enum: ['video', 'pdf'],
        required: true
      },
      title: {
        type: String,
        required: true
      },
      filename: {
        type: String,
        required: true 
      }
    }
  ],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  enrolledUsers: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('Course', CourseSchema);
