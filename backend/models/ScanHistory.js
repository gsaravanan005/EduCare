import mongoose from 'mongoose';

const scanHistorySchema = new mongoose.Schema({
  gatepass_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'GatePass',
    required: true
  },
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  security_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  scan_type: {
    type: String,
    enum: ['QR', 'Manual'],
    default: 'QR'
  },
  status: {
    type: String,
    enum: ['Valid', 'Expired', 'Invalid'],
    required: true
  }
}, {
  timestamps: true
});

const ScanHistory = mongoose.model('ScanHistory', scanHistorySchema);
export default ScanHistory;
