import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['Alert', 'info', 'success', 'warning'],
    default: 'info'
  },
  is_read: { type: Boolean, default: false },
  link: { type: String } // Optional deep link 
}, {
  timestamps: true
});

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
