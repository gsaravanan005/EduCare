import mongoose from 'mongoose';

const gatePassSchema = new mongoose.Schema({
  student_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  passId: { 
    type: String, 
    unique: true 
  },
  type: {
    type: String,
    enum: ['Weekend Event', 'Home Town Visit', 'Medical Emergency', 'Local Outing', 'Day Out', 'Emergency'],
    default: 'Local Outing'
  },
  reason: { type: String, required: true },
  request_time: { type: Date, required: true },
  expiry_time: { type: Date, required: true },
  parent_approval_status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Rejected'],
    default: 'Pending'
  },
  warden_approval_status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  approval_status: { 
    type: String, 
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  approved_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  qr_code: { type: String } // String to hold QR payload or data URL
}, {
  timestamps: true
});

const GatePass = mongoose.model('GatePass', gatePassSchema);
export default GatePass;
