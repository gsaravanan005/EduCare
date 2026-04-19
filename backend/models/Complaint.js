import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema({
  student_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  student_type: { 
    type: String, 
    enum: ['hostel', 'day_scholar'],
    required: true 
  },
  category: { type: String, required: true },
  location: { type: String },
  description: { type: String, required: true },
  attachment: { type: String, default: null },
  priority: { 
    type: String, 
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  status: { 
    type: String, 
    enum: ['Pending', 'Assigned', 'In Progress', 'Resolved', 'Closed'],
    default: 'Pending'
  },
  assigned_to: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    default: null
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

const Complaint = mongoose.model('Complaint', complaintSchema);
export default Complaint;
