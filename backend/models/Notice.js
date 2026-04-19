import mongoose from 'mongoose';

const noticeSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a notice title'],
    },
    content: {
      type: String,
      required: [true, 'Please add notice content'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

const Notice = mongoose.model('Notice', noticeSchema);

export default Notice;
